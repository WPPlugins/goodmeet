<?php //phpcs:ignore
/**
 * Routes for meetings
 *
 * @package SOVLIX\GOODMEET
 */

namespace SOVLIX\GOODMEET\API;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

//phpcs:ignore
use WP_REST_Controller;
//phpcs:ignore
use WP_REST_Server;
//phpcs:ignore
use WP_Error;

if ( ! class_exists( 'Goodmeet_Meetings' ) ) {
	/**
	 * Goodmeet_Meetings Class
	 */
	class Goodmeet_Meetings extends \WP_REST_Controller {
		/**
		 * Google meet Api class.
		 *
		 * @var Goodmeet_Events
		 */
		private $google_meet_api;

		/**
		 * Goodmeet_Meetings constructor
		 */
		public function __construct() {
			$this->namespace       = 'goodmeet/v1';
			$this->rest_base       = 'meetings';
			$this->google_meet_api = new \SOVLIX\GOODMEET\Googlemeet\Goodmeet_Events();
		}

		/**
		 * Register REST API routes
		 *
		 * @since 1.0.0
		 */
		public function register_routes() {

			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base,
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_items' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
					array(
						'methods'             => WP_REST_Server::CREATABLE,
						'callback'            => array( $this, 'create_item' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),

				)
			);

			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/(?P<id>[\d]+)',
				array(
					'args' => array(
						'id' => array(
							'description' => __( 'Unique identifier for the object.', 'goodmeet' ),
							'type'        => 'integer',
						),
					),
				//phpcs:ignore
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_item' ),
					'permission_callback' => array( $this, 'check_permissions' ),
					'args'                => array(
						'context' => $this->get_context_param( array( 'default' => 'view' ) ),
					),
				),
				//phpcs:ignore
				array(
					'methods'             => WP_REST_Server::EDITABLE,
					'callback'            => array( $this, 'update_item' ),
					'permission_callback' => array( $this, 'check_permissions' ),
				),
				//phpcs:ignore
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( $this, 'delete_item' ),
					'permission_callback' => array( $this, 'check_permissions' ),
				),
				)
			);

			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/delete-multiple',
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( $this, 'delete_multiple_items' ),
					'permission_callback' => array( $this, 'check_permissions' ),
				)
			);
		}

		/**
		 * Whether the current user may use the meeting routes at all.
		 *
		 * See goodmeet_can_create_meetings(): publish_posts or the
		 * goodmeet_create_meetings capability, through its filter.
		 *
		 * @return bool
		 */
		public function check_permissions() {
			return goodmeet_can_create_meetings();
		}

		/**
		 * Verify the caller is allowed to act on a specific meeting post.
		 *
		 * Returns true for the meeting's owner and for users who manage
		 * others' meetings (administrators and editors). Returns WP_Error 403
		 * for everyone else, including the post being the wrong type, which
		 * prevents IDOR against arbitrary post IDs.
		 *
		 * @param int $post_id Post ID supplied by the request.
		 * @return true|\WP_Error
		 */
		protected function check_meeting_ownership( $post_id ) {
			if ( goodmeet_can_manage_meeting( (int) $post_id ) ) {
				return true;
			}

			return new WP_Error(
				'rest_forbidden',
				__( 'Sorry, you are not allowed to access this meeting.', 'goodmeet' ),
				array( 'status' => 403 )
			);
		}

		/**
		 * Retrieves all meetings.
		 *
		 * @param mixed $request Post request.
		 *
		 * @return mixed
		 */
		public function get_items( $request ) {

			$data     = array();
			$meetings = goodmeet_meetings();

			foreach ( $meetings as $meeting ) {
				$response = $this->prepare_item_for_response( $meeting, $request );
				$data[]   = $this->prepare_response_for_collection( $response );
			}

			$response = rest_ensure_response( $data );
			return $response;
		}

		/**
		 * Get the address, if the ID is valid.
		 *
		 * @param int $id Supplied ID.
		 *
		 * @return Object|\WP_Error
		 */
		protected function get_meeting( $id ) {
			$meeting = goodmeet_meeting( $id );

			if ( ! $meeting ) {
				return new WP_Error(
					'rest_contact_invalid_id',
					__( 'Invalid contact ID.', 'goodmeet' ),
					array( 'status' => 404 )
				);
			}

			return $meeting;
		}

		/**
		 * Retrieves one item from the collection.
		 *
		 * @param \WP_REST_Request $request Post request.
		 *
		 * @return \WP_Error|\WP_REST_Response
		 */
		public function get_item( $request ) {
			$allowed = $this->check_meeting_ownership( $request['id'] );
			if ( is_wp_error( $allowed ) ) {
				return $allowed;
			}

			$meeting  = goodmeet_meeting( $request['id'] );
			$response = $this->prepare_item_for_response( $meeting, $request );
			$response = rest_ensure_response( $response );

			return $response;
		}

		/**
		 * Creates one item from the collection.
		 *
		 * @param \WP_REST_Request $request Post request.
		 *
		 * @return \WP_Error|WP_REST_Response
		 */
		public function create_item( $request ) {
			$meeting = $this->prepare_item_for_database( $request );

			if ( is_wp_error( $meeting ) ) {
				return $meeting;
			}

			$meeting_settings              = maybe_unserialize( $meeting['settings'] );
			$serialized_with_zoom_password = null;

			$duration = ! empty( $meeting_settings['duration_hours'] ) || ! empty( $meeting_settings['duration_minutes'] ) ? goodmeet_convert_to_minutes( $meeting_settings['duration_hours'], $meeting_settings['duration_minutes'] ) : 40;

			/**
			 * Filters the Google Meet event payload before it's sent to the API.
			 *
			 * GoodMeet Pro uses it to add the event options it runs: reminder,
			 * notifications, visibility, status, show as and the repeat rule.
			 *
			 * @param array  $google_meet_data Default event payload.
			 * @param string $title            Meeting title.
			 * @param array  $meeting_settings Unserialized meeting settings.
			 * @param int    $duration         Meeting duration in minutes.
			 */
			$google_meet_data = apply_filters(
				'goodmeet_google_meet_data',
				goodmeet_prepare_google_meet_data( $meeting['title'], $meeting_settings, $duration ),
				$meeting['title'],
				$meeting_settings,
				$duration
			);

			$google_meet_response = $this->google_meet_api->create_meeting( $google_meet_data );

			//phpcs:ignore
			if ( ! empty( $google_meet_response ) && isset( $google_meet_response->id, $google_meet_response->hangoutLink ) ) {
				$meeting_id = goodmeet_insert_meeting( $meeting['title'], $meeting['settings'], $meeting['meeting_description'] );
				update_post_meta( $meeting_id, 'goodmeet_google_meeting_id', $google_meet_response->id );
				//phpcs:ignore
				update_post_meta( $meeting_id, 'goodmeet_google_join_link', $google_meet_response->hangoutLink );
				update_post_meta( $meeting_id, 'goodmeet_google_meeting_duration', $duration );

				/**
				 * Fires after a meeting and its Google Calendar event are successfully created.
				 *
				 * Used by goodmeet-pro to reconcile co-hosts via Meet REST API.
				 *
				 * @param int    $meeting_id           WP post ID.
				 * @param object $google_meet_response Google API event response.
				 * @param array  $meeting_settings     Unserialized settings array.
				 */
				do_action( 'goodmeet_after_meeting_created', $meeting_id, $google_meet_response, $meeting_settings );
			}

			return $google_meet_response;
		}

		/**
		 * Updates one item from the collection.
		 *
		 * @param \WP_REST_Request $request Post request.
		 *
		 * @return \WP_Error|\WP_REST_Response
		 */
		public function update_item( $request ) {
			$meeting = $this->prepare_item_for_database( $request );

			// A body without an ID used to skip this check.
			$allowed = $this->check_meeting_ownership( isset( $meeting['id'] ) ? $meeting['id'] : 0 );
			if ( is_wp_error( $allowed ) ) {
				return $allowed;
			}

			$meeting_settings              = maybe_unserialize( $meeting['settings'] );
			$serialized_with_zoom_password = null;

			$duration = ! empty( $meeting_settings['duration_hours'] ) || ! empty( $meeting_settings['duration_minutes'] ) ? goodmeet_convert_to_minutes( $meeting_settings['duration_hours'], $meeting_settings['duration_minutes'] ) : 40;

			$google_meeting_id = get_post_meta( $meeting['id'], 'goodmeet_google_meeting_id', true );

			$google_meet_response = $this->google_meet_api->update_meeting( $google_meeting_id, $meeting['title'], $meeting_settings );

			//phpcs:ignore
			if ( ! empty( $google_meet_response ) && isset( $google_meet_response->id, $google_meet_response->hangoutLink ) ) {
				$meeting_id = goodmeet_update_meeting( $meeting['title'], $meeting['settings'], $meeting['id'], $meeting['meeting_description'] );

				update_post_meta( $meeting['id'], 'goodmeet_google_meeting_id', $google_meet_response->id );
				//phpcs:ignore
				update_post_meta( $meeting['id'], 'goodmeet_google_join_link', $google_meet_response->hangoutLink );
				update_post_meta( $meeting['id'], 'goodmeet_google_meeting_duration', $duration );

				/**
				 * Fires after a meeting and its Google Calendar event are successfully updated.
				 *
				 * @param int    $meeting_id           WP post ID.
				 * @param object $google_meet_response Google API event response.
				 * @param array  $meeting_settings     Unserialized settings array.
				 */
				do_action( 'goodmeet_after_meeting_updated', (int) $meeting['id'], $google_meet_response, $meeting_settings );
			}

			return $google_meet_response;
		}

		/**
		 * Prepares one item for create or update operation.
		 *
		 * @param \WP_REST_Request $request Post request.
		 *
		 * @return \WP_Error|object
		 */
		protected function prepare_item_for_database( $request ) {
			$posted = json_decode( $request->get_body() );

			$prepared = array();
			$settings = array();

			$url_params = $request->get_url_params();

			// On /meetings/{id} the route names the meeting, not an ID in the body.
			if ( is_object( $posted ) && ! empty( $url_params['id'] ) ) {
				$posted->id = absint( $url_params['id'] );
			}

			if ( isset( $posted ) ) {
				foreach ( $posted as $key => $post ) {
					$settings[ $key ] = $post;
				}

				unset( $settings['title'] );
				unset( $settings['meeting_description'] );

				$settings['host'] = $this->resolve_host( $posted, $settings );

				// Not checked against the registered designs: a choice from an inactive add-on is kept for when it returns.
				// A client that does not send the field keeps the meeting's current choice.
				if ( isset( $settings['meeting_theme'] ) && is_string( $settings['meeting_theme'] ) ) {
					$settings['meeting_theme'] = sanitize_key( $settings['meeting_theme'] );
				} else {
					$settings['meeting_theme'] = isset( $posted->id ) ? \SOVLIX\GOODMEET\Goodmeet_Meeting_Themes::meeting_slug( absint( $posted->id ) ) : '';
				}

				$settings = $this->sanitize_access_control_meta( $settings );
				$settings = \SOVLIX\GOODMEET\Classroom\Goodmeet_Classroom::sanitize_meeting_settings( $settings );

				if ( isset( $posted->id ) ) {
					$prepared['id'] = $posted->id;
				}

				$stored                          = isset( $posted->id ) ? goodmeet_get_meeting_settings_array( absint( $posted->id ) ) : array();
				$prepared['title']               = sanitize_text_field( $posted->title );
				$prepared['settings']            = maybe_serialize( goodmeet_filter_meeting_settings( $settings, $stored ) );
				$prepared['meeting_description'] = $posted->meeting_description;
			}

			return $prepared;
		}

		/**
		 * Who hosts the meeting being saved.
		 *
		 * A new meeting is hosted by whoever creates it. An edit keeps the stored
		 * host, so editing someone else's meeting never makes the editor its host.
		 * Only a user who manages others' meetings may name a different host, and
		 * only an existing user who may create meetings.
		 *
		 * @param object $posted   Decoded request body.
		 * @param array  $settings Settings being prepared.
		 * @return int
		 */
		protected function resolve_host( $posted, $settings ) {
			$stored_host = 0;

			if ( isset( $posted->id ) ) {
				$stored      = goodmeet_get_meeting_settings_array( absint( $posted->id ) );
				$stored_host = isset( $stored['host'] ) ? absint( $stored['host'] ) : 0;

				if ( ! $stored_host ) {
					$stored_host = (int) get_post_field( 'post_author', absint( $posted->id ) );
				}
			}

			$host = $stored_host ? $stored_host : get_current_user_id();

			$requested = isset( $settings['host'] ) && is_scalar( $settings['host'] ) ? absint( $settings['host'] ) : 0;

			if ( $requested && $requested !== $host && goodmeet_can_manage_others_meetings() ) {
				$user = get_userdata( $requested );

				if ( $user && ( user_can( $user, 'publish_posts' ) || user_can( $user, 'goodmeet_create_meetings' ) ) ) { // phpcs:ignore WordPress.WP.Capabilities.Unknown -- see goodmeet_can_create_meetings().
					$host = $requested;
				}
			}

			return $host;
		}

		/**
		 * Sanitize per-meeting access control keys.
		 *
		 * Visibility keys are validated and saved for real. Co-host keys are a
		 * separate feature not shipped in this codebase: they are stripped
		 * here, and goodmeet_filter_meeting_settings() keeps the stored ones
		 * unless an extension handles them.
		 *
		 * @param array $settings Meeting settings array (mutable).
		 * @return array
		 */
		protected function sanitize_access_control_meta( $settings ) {
			// Drop rollback keys.
			unset( $settings['moderator_access'], $settings['moderator_roles_custom'] );

			$raw = $settings;

			unset(
				$settings['cohost_mode'],
				$settings['cohost_users_custom'],
				$settings['cohost_emails_custom']
			);

			$valid_roles = array_keys( wp_roles()->get_names() );

			$allowed_visibility = array( 'inherit', 'public', 'logged_in', 'role_based' );
			if ( isset( $raw['meeting_visibility'] ) ) {
				$settings['meeting_visibility'] = sanitize_text_field( $raw['meeting_visibility'] );
				if ( ! in_array( $settings['meeting_visibility'], $allowed_visibility, true ) ) {
					$settings['meeting_visibility'] = 'inherit';
				}
			} else {
				$settings['meeting_visibility'] = 'inherit';
			}

			if ( isset( $raw['visibility_roles_custom'] ) && is_array( $raw['visibility_roles_custom'] ) ) {
				$settings['visibility_roles_custom'] = array_values(
					array_intersect(
						array_map( 'sanitize_text_field', $raw['visibility_roles_custom'] ),
						$valid_roles
					)
				);
			} else {
				$settings['visibility_roles_custom'] = array();
			}

			/**
			 * Filters the sanitized per-meeting access-control meta.
			 *
			 * GoodMeet saves visibility and strips co-host keys. An extension
			 * that runs co-hosts restores them from `$raw` here.
			 *
			 * @param array $settings Sanitized settings.
			 * @param array $raw      Raw posted settings.
			 * @param self  $controller REST controller instance.
			 */
			return apply_filters( 'goodmeet_access_control_meeting_meta', $settings, $raw, $this );
		}

		/**
		 * Prepares the item for the REST response.
		 *
		 * @param mixed            $item    WordPress representation of the item.
		 * @param \WP_REST_Request $request Request object.
		 *
		 * @return \WP_Error|WP_REST_Response
		 */
		public function prepare_item_for_response( $item, $request ) {
			$data   = array();
			$fields = $this->get_fields_for_response( $request );

			if ( isset( $item['id'] ) && in_array( 'id', $fields, true ) ) {
				$data['id'] = (int) $item['id'];
			}

			if ( isset( $item['title'] ) && in_array( 'title', $fields, true ) ) {
				$data['title'] = $item['title'];
			}

			if ( isset( $item['settings'] ) && in_array( 'settings', $fields, true ) ) {
				$data['settings'] = $item['settings'];
			}

			if ( isset( $item['meeting_description'] ) && in_array( 'meeting_description', $fields, true ) ) {
				$data['meeting_description'] = $item['meeting_description'];
			}

			if ( isset( $item['date'] ) && in_array( 'date', $fields, true ) ) {
				$data['date'] = mysql_to_rfc3339( $item['date'] );
			}

			if ( isset( $item['id'] ) && in_array( 'next_start', $fields, true ) ) {
				/**
				 * Filters when a repeating meeting next starts.
				 *
				 * `settings.startDateTime` is the first session, so a series
				 * that is still running would be listed as past. A recurrence
				 * provider returns the session on now or coming next as an
				 * ISO 8601 string; empty keeps the stored start.
				 *
				 * @param string $next_start Default ''.
				 * @param int    $post_id    Meeting post ID.
				 * @param array  $settings   Meeting settings.
				 */
				$next_start         = apply_filters( 'goodmeet_meeting_next_start', '', (int) $item['id'], isset( $item['settings'] ) && is_array( $item['settings'] ) ? $item['settings'] : array() );
				$data['next_start'] = is_string( $next_start ) ? $next_start : '';
			}

			$context = ! empty( $request['context'] ) ? $request['context'] : 'view';
			$data    = $this->filter_response_by_context( $data, $context );

			$response = rest_ensure_response( $data );
			$response->add_links( $this->prepare_links( $item ) );

			return $response;
		}


		/**
		 * Deletes one item from the collection.
		 *
		 * @param \WP_REST_Request $request Request object.
		 *
		 * @return \WP_Error|WP_REST_Response
		 */
		public function delete_item( $request ) {
			$allowed = $this->check_meeting_ownership( $request['id'] );
			if ( is_wp_error( $allowed ) ) {
				return $allowed;
			}

			$serialized_settings = get_post_meta( $request['id'], 'goodmeet__meeting_settings', true );
			$settings            = maybe_unserialize( $serialized_settings );

			$google_meeting_id = get_post_meta( $request['id'], 'goodmeet_google_meeting_id', true );

			/**
			 * Fires before a meeting and its Google Calendar event are deleted.
			 *
			 * @param int $meeting_id WP post ID.
			 */
			do_action( 'goodmeet_before_meeting_deleted', (int) $request['id'] );

			$google_meeting_deleted = $this->google_meet_api->delete_meeting( $google_meeting_id );

			$deleted = goodmeet_delete_meeting( $request['id'] );

			if ( ! $deleted ) {
				return new WP_Error(
					'rest_not_deleted',
					__( 'Sorry, the address could not be deleted.', 'goodmeet' ),
					array( 'status' => 400 )
				);
			}

			$data = array(
				'deleted' => true,
			);

			$response = rest_ensure_response( $data );

			return $data;
		}

		/**
		 * Deletes multiple items from the collection.
		 *
		 * @param \WP_REST_Request $request Request object.
		 *
		 * @return \WP_Error|WP_REST_Response
		 */
		public function delete_multiple_items( $request ) {
			$ids = $request->get_param( 'ids' );

			if ( empty( $ids ) || ! is_array( $ids ) ) {
				return new \WP_Error(
					'rest_invalid_param',
					__( 'Invalid or missing parameter: ids.', 'goodmeet' ),
					array( 'status' => 400 )
				);
			}

			$response_data = array();

			foreach ( $ids as $id ) {
				$allowed = $this->check_meeting_ownership( $id );
				if ( is_wp_error( $allowed ) ) {
					$response_data[] = array(
						'id'     => $id,
						'status' => 'error',
					);
					continue;
				}

				$serialized_settings = get_post_meta( $id, 'goodmeet__meeting_settings', true );
				$settings            = maybe_unserialize( $serialized_settings );

				$google_meeting_id = get_post_meta( $id, 'goodmeet_google_meeting_id', true );

				/** This action is documented in includes/API/Goodmeet_Meetings.php */
				do_action( 'goodmeet_before_meeting_deleted', (int) $id );

				$google_meeting_deleted = $this->google_meet_api->delete_meeting( $google_meeting_id );

				$deleted = goodmeet_delete_meeting( $id );

				if ( is_wp_error( $deleted ) ) {
					$response_data[] = array(
						'id'     => $id,
						'status' => 'error',
					);
				} else {
					$response_data[] = array(
						'id'     => $id,
						'status' => 'deleted',
					);
				}
			}

			return rest_ensure_response( $response_data );
		}


		/**
		 * Prepares links for the request.
		 *
		 * @param mixed $item Get Post.
		 *
		 * @return array Links for the given post.
		 */
		protected function prepare_links( $item ) {
			$base = sprintf( '%s/%s', $this->namespace, $this->rest_base );

			$links = array();

			if ( isset( $item['id'] ) ) {
				$links['self'] = array(
					'href' => rest_url( trailingslashit( $base ) . $item['id'] ),
				);
			}

			$links['collection'] = array(
				'href' => rest_url( $base ),
			);

			return $links;
		}


		/**
		 * Retrieves the contact schema, conforming to JSON Schema.
		 *
		 * @return array
		 */
		public function get_item_schema() {
			if ( $this->schema ) {
				return $this->add_additional_fields_schema( $this->schema );
			}

			$schema = array(
				'$schema'    => 'http://json-schema.org/draft-04/schema#',
				'title'      => 'contact',
				'type'       => 'object',
				'properties' => array(
					'id'                  => array(
						'description' => __( 'Unique identifier for the object.', 'goodmeet' ),
						'type'        => 'integer',
						'context'     => array( 'view', 'edit' ),
						'readonly'    => true,
					),
					'title'               => array(
						'description' => __( 'Name of the meeting.', 'goodmeet' ),
						'type'        => 'string',
						'context'     => array( 'view', 'edit' ),
						'required'    => true,
						'arg_options' => array(
							'sanitize_callback' => 'sanitize_text_field',
						),
					),
					'settings'            => array(
						'description' => __( 'Meeting setting', 'goodmeet' ),
						'type'        => 'string',
						'context'     => array( 'view', 'edit' ),
						'required'    => true,
					),
					'meeting_description' => array(
						'description' => __( 'Meeting setting', 'goodmeet' ),
						'type'        => 'string',
						'context'     => array( 'view', 'edit' ),
						'required'    => true,
					),
					'date'                => array(
						'description' => __( "The date the object was published, in the site's timezone.", 'goodmeet' ),
						'type'        => 'string',
						'format'      => 'date-time',
						'context'     => array( 'view' ),
						'readonly'    => true,
					),
					'next_start'          => array(
						'description' => __( 'When a repeating meeting next starts, as ISO 8601. Empty when the stored start applies.', 'goodmeet' ),
						'type'        => 'string',
						'context'     => array( 'view', 'edit' ),
						'readonly'    => true,
					),
				),
			);

			$this->schema = $schema;

			return $this->add_additional_fields_schema( $this->schema );
		}
	}
}
