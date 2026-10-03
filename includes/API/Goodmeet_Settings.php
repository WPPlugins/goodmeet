<?php
/**
 * Goodmeet_Settings API Class
 *
 * This class manages the API functionality for the goodmeet plugin settings.
 *
 * @package SOVLIX\GOODMEET\API
 */

namespace SOVLIX\GOODMEET\API;

use WP_REST_Controller;
use WP_REST_Server;
use WP_Error;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Goodmeet_Settings' ) ) {
	/**
	 * Goodmeet_Settings Class
	 */
	class Goodmeet_Settings extends WP_REST_Controller {
		/**
		 * Option holding the Frontend Meetings and Multivendor switches.
		 *
		 * @var string
		 */
		const OPTION_ADDONS = 'goodmeet_addons_settings';

		/**
		 * Keys of the addons option stored as 1 or 0.
		 *
		 * @var string[]
		 */
		const ADDON_BOOLEAN_KEYS = array( 'frontend_addon', 'multivendor_addon' );

		/**
		 * Keys of the addons option stored as a non-negative integer.
		 *
		 * @var string[]
		 */
		const ADDON_INT_KEYS = array( 'host_page_id' );

		/**
		 * The shortcode GoodMeet Pro registers for the frontend create form.
		 *
		 * @var string
		 */
		const FRONTEND_SHORTCODE = 'goodmeet_frontend-meeting';

		/**
		 * The whole content of a page this API creates to host the form.
		 *
		 * @var string
		 */
		const PAGE_CONTENT = '[goodmeet_frontend-meeting]';

		/**
		 * Marketplaces with a switch each in goodmeet_integration_settings.
		 *
		 * They replaced the single `multivendor_addon` switch. A key that has
		 * never been saved inherits that switch, here and in GoodMeet Pro's
		 * loader, so no site changes behaviour on update.
		 *
		 * @var string[]
		 */
		const MARKETPLACE_KEYS = array( 'dokan', 'wcfm', 'multivendorx' );

		/**
		 * Goodmeet_Settings constructor
		 */
		public function __construct() {
			$this->namespace = 'goodmeet/v2';
			$this->rest_base = 'settings';
		}

		/**
		 * Register REST API routes for settings
		 *
		 * @since 1.0.0
		 */
		public function register_routes() {
			// New route for google meet settings.
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/google_meet',
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_google_meet_settings' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
					array(
						'methods'             => WP_REST_Server::EDITABLE,
						'callback'            => array( $this, 'save_google_meet_settings' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
				)
			);

			// Set addon routes.
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/addon',
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_addon_settings' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
					array(
						'methods'             => WP_REST_Server::EDITABLE,
						'callback'            => array( $this, 'save_addon_settings' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
				)
			);

			// Build the page that hosts the frontend create form.
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/frontend-meetings/page',
				array(
					array(
						'methods'             => WP_REST_Server::CREATABLE,
						'callback'            => array( $this, 'create_frontend_meetings_page' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
				)
			);

			// Report the chosen host page, every candidate page and the menus.
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/frontend-meetings/page-status',
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_frontend_meetings_page_status' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
				)
			);

			// Append the shortcode to a chosen page that lacks it.
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/frontend-meetings/page-shortcode',
				array(
					array(
						'methods'             => WP_REST_Server::CREATABLE,
						'callback'            => array( $this, 'add_shortcode_to_page' ),
						'permission_callback' => array( $this, 'check_permissions' ),
						'args'                => array(
							'page_id' => array(
								'required'          => true,
								'type'              => 'integer',
								'sanitize_callback' => 'absint',
							),
						),
					),
				)
			);

			// Link the host page from a navigation menu.
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/frontend-meetings/page-menu',
				array(
					array(
						'methods'             => WP_REST_Server::CREATABLE,
						'callback'            => array( $this, 'add_page_to_menu' ),
						'permission_callback' => array( $this, 'check_permissions' ),
						'args'                => array(
							'page_id' => array(
								'required'          => true,
								'type'              => 'integer',
								'sanitize_callback' => 'absint',
							),
							'menu_id' => array(
								'required'          => true,
								'type'              => 'integer',
								'sanitize_callback' => 'absint',
							),
						),
					),
				)
			);

			// Set integration routes.
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/integration',
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_integration_settings' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
					array(
						'methods'             => WP_REST_Server::EDITABLE,
						'callback'            => array( $this, 'save_integration_settings' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
				)
			);

			// Meeting page design and style settings.
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/appearance',
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_appearance_settings' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
					array(
						'methods'             => WP_REST_Server::EDITABLE,
						'callback'            => array( $this, 'save_appearance_settings' ),
						'permission_callback' => array( $this, 'check_permissions' ),
					),
				)
			);

			// Access control routes.
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/access_control',
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_access_control_settings' ),
						'permission_callback' => array( $this, 'check_access_control_permissions' ),
					),
					array(
						'methods'             => WP_REST_Server::EDITABLE,
						'callback'            => array( $this, 'save_access_control_settings' ),
						'permission_callback' => array( $this, 'check_access_control_permissions' ),
					),
				)
			);

			// Roles list (used by Access Control + meeting form Select2 fields).
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/roles',
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_roles' ),
						'permission_callback' => array( $this, 'check_roles_permissions' ),
					),
				)
			);

			// WP users list (used by co-host picker on Host Settings tab + meeting form).
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/users',
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_users' ),
						'permission_callback' => array( $this, 'check_users_permissions' ),
					),
				)
			);

			// Global co-host defaults: returns raw user IDs + emails for Select2 prefill.
			// Admin-only, same rationale as check_users_permissions() below: prevents
			// email enumeration by non-admin edit_posts users.
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/global_cohost_defaults',
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_global_cohost_defaults' ),
						'permission_callback' => array( $this, 'check_users_permissions' ),
					),
				)
			);
		}

		/**
		 * Return global co-host defaults as raw user IDs + emails.
		 *
		 * @return \WP_REST_Response
		 */
		public function get_global_cohost_defaults() {
			$global = goodmeet_get_access_control_settings();

			$user_ids = array();
			if ( ! empty( $global['default_cohost_users'] ) && is_array( $global['default_cohost_users'] ) ) {
				foreach ( $global['default_cohost_users'] as $uid ) {
					$uid = (int) $uid;
					if ( $uid > 0 && get_userdata( $uid ) ) {
						$user_ids[] = $uid;
					}
				}
			}

			$emails = array();
			if ( ! empty( $global['default_cohost_emails'] ) && is_array( $global['default_cohost_emails'] ) ) {
				foreach ( $global['default_cohost_emails'] as $email ) {
					$email = sanitize_email( $email );
					if ( $email && is_email( $email ) ) {
						$emails[] = strtolower( $email );
					}
				}
			}

			return rest_ensure_response(
				array(
					'user_ids' => array_values( array_unique( $user_ids ) ),
					'emails'   => array_values( array_unique( $emails ) ),
				)
			);
		}

		/**
		 * Permission gate for access control settings (admin only).
		 *
		 * @return bool
		 */
		public function check_access_control_permissions() {
			return current_user_can( 'manage_options' );
		}

		/**
		 * Permission gate for roles list (any user who can create/edit meetings).
		 *
		 * @return bool
		 */
		public function check_roles_permissions() {
			return current_user_can( 'edit_posts' );
		}

		/**
		 * Permission gate for user list (admin only — prevents email enumeration).
		 *
		 * @return bool
		 */
		public function check_users_permissions() {
			return current_user_can( 'manage_options' );
		}

		/**
		 * Check if the current user has permission to manage goodmeet settings.
		 *
		 * These routes read/write site-wide plugin configuration, so this
		 * requires manage_options rather than the broader edit_posts capability.
		 *
		 * @return bool True if the current user can manage options, false otherwise.
		 */
		public function check_permissions() {
			return current_user_can( 'manage_options' );
		}

		/**
		 * Retrieves google meet settings api.
		 *
		 * @param WP_REST_Request $request Request object.
		 *
		 * @return WP_Error|WP_REST_Response
		 */
		public function get_google_meet_settings( $request ) {
			$settings = get_option( 'goodmeet_google_meet_settings', array() );
			// Cast string '1'/'0' booleans to real booleans so JS !! checks work correctly.
			$bool_keys = array( 'hide_sidebar', 'hide_header_footer', 'enable_should_register', 'enable_recurring_meeting', 'allow_vendor_own_calendar' );
			foreach ( $bool_keys as $key ) {
				if ( isset( $settings[ $key ] ) ) {
					$settings[ $key ] = (bool) $settings[ $key ];
				}
			}
			return rest_ensure_response( $settings );
		}

		/**
		 * Save Google meet settings Api
		 *
		 * @param WP_REST_Request $request Request object.
		 *
		 * @return WP_Error|WP_REST_Response
		 */
		public function save_google_meet_settings( $request ) {
			$data = json_decode( $request->get_body() );

			// Validate and sanitize the data.
			$validated_data = $this->validate_and_sanitize_google_meet_settings( $data );

			if ( is_wp_error( $validated_data ) ) {
				return $validated_data;
			}

			// Update settings in the options.
			update_option( 'goodmeet_google_meet_settings', $validated_data );

			$response = array(
				'google_meet_settings_saved' => true,
				'google_meet_settings'       => $validated_data,
			);

			return rest_ensure_response( $response );
		}

		/**
		 * Validate and sanitize google meet settings api.
		 *
		 * @param object $data Mhub Settings API data.
		 *
		 * @return WP_Error|array Validated and sanitized settings data.
		 */
		private function validate_and_sanitize_google_meet_settings( $data ) {
			// Sanitize data before saving.
			$sanitized_data = array(
				'meeting_timezone'          => isset( $data->meeting_timezone ) ? sanitize_text_field( $data->meeting_timezone ) : '',
				'hide_sidebar'              => isset( $data->hide_sidebar ) ? sanitize_text_field( $data->hide_sidebar ) : '',
				'hide_header_footer'        => isset( $data->hide_header_footer ) ? sanitize_text_field( $data->hide_header_footer ) : '',
				'reminder_time'             => isset( $data->reminder_time ) ? sanitize_text_field( $data->reminder_time ) : '',
				'event_status'              => isset( $data->event_status ) ? sanitize_text_field( $data->event_status ) : '',
				'send_updates'              => isset( $data->send_updates ) ? sanitize_text_field( $data->send_updates ) : '',
				'transparency'              => isset( $data->transparency ) ? sanitize_text_field( $data->transparency ) : '',
				'event_visibility'          => isset( $data->event_visibility ) ? sanitize_text_field( $data->event_visibility ) : '',
				/**
				 * Filters the saved value of the attendee-registration-gate toggle.
				 *
				 * Defaults to off; this codebase has no registration-gate
				 * implementation to run it. An extension may supply a real value.
				 *
				 * @param string $value Sanitized value, empty by default.
				 * @param object $data  Raw posted data.
				 */
				'enable_should_register'    => apply_filters( 'goodmeet_should_register_setting_save', '', $data ),
				/**
				 * Filters the saved value of the recurring-meeting toggle.
				 *
				 * Defaults to off; this codebase has no recurrence engine to run
				 * it. An extension may supply a real value.
				 *
				 * @param string $value Sanitized value, empty by default.
				 * @param object $data  Raw posted data.
				 */
				'enable_recurring_meeting'  => apply_filters( 'goodmeet_recurring_meeting_setting_save', '', $data ),
				'allow_vendor_own_calendar' => isset( $data->allow_vendor_own_calendar ) ? ( $data->allow_vendor_own_calendar ? '1' : '0' ) : '0',
			);

			return $sanitized_data;
		}

		/**
		 * Get addon settings
		 *
		 * @return WP_REST_Response|WP_Error
		 */
		public function get_addon_settings() {
			$settings = get_option( 'goodmeet_addons_settings', array() );
			return rest_ensure_response( $settings );
		}

		/**
		 * Get integration settings
		 *
		 * @return WP_REST_Response|WP_Error
		 */
		public function get_integration_settings() {
			$settings = get_option( 'goodmeet_integration_settings', array() );

			if ( ! is_array( $settings ) ) {
				$settings = array();
			}

			$addons = get_option( self::OPTION_ADDONS, array() );
			$legacy = is_array( $addons ) && ! empty( $addons['multivendor_addon'] ) ? 1 : 0;

			foreach ( self::MARKETPLACE_KEYS as $key ) {
				if ( ! array_key_exists( $key, $settings ) ) {
					$settings[ $key ] = $legacy;
				}
			}

			return rest_ensure_response( $settings );
		}

		/**
		 * Save addon settings
		 *
		 * @param WP_REST_Request $request Request object.
		 * @return WP_REST_Response|WP_Error
		 */
		public function save_addon_settings( $request ) {
			$settings = $request->get_param( self::OPTION_ADDONS );

			if ( ! is_array( $settings ) ) {
				return new WP_Error(
					'invalid_settings',
					__( 'Settings must be an array.', 'goodmeet' ),
					array( 'status' => 400 )
				);
			}

			/*
			 * Merged into the stored option, not written over it. Frontend
			 * Meetings and Integrations each post only the keys they own, so a
			 * replace would have one screen wipe the other's switch.
			 */
			update_option( self::OPTION_ADDONS, $this->merge_addon_settings( $settings ) );

			$response = array(
				'addon_settings_saved' => true,
			);

			return rest_ensure_response( $response );
		}

		/**
		 * Merge posted addon keys into the stored option.
		 *
		 * Keys outside the allowlist are ignored rather than stored, so the
		 * option cannot collect arbitrary data from a malformed request.
		 *
		 * @param array $posted Raw posted settings.
		 * @return array The merged settings, ready to store.
		 */
		private function merge_addon_settings( $posted ) {
			$stored = get_option( self::OPTION_ADDONS, array() );

			if ( ! is_array( $stored ) ) {
				$stored = array();
			}

			foreach ( self::ADDON_BOOLEAN_KEYS as $key ) {
				if ( array_key_exists( $key, $posted ) ) {
					$stored[ $key ] = empty( $posted[ $key ] ) ? 0 : 1;
				}
			}

			foreach ( self::ADDON_INT_KEYS as $key ) {
				if ( array_key_exists( $key, $posted ) ) {
					$stored[ $key ] = absint( $posted[ $key ] );
				}
			}

			return $stored;
		}

		/**
		 * Whether a page's content already carries the frontend form shortcode.
		 *
		 * GoodMeet Pro registers the shortcode only while the feature is on, and
		 * has_shortcode() only sees registered tags, so a plain text match backs
		 * it up.
		 *
		 * @param string $content Post content.
		 * @return bool
		 */
		private function has_frontend_shortcode( $content ) {
			return has_shortcode( $content, self::FRONTEND_SHORTCODE )
				|| false !== strpos( $content, '[' . self::FRONTEND_SHORTCODE );
		}

		/**
		 * Create the page that hosts the frontend create form.
		 *
		 * A published page whose whole content is the shortcode is the
		 * fingerprint of a page this endpoint made, so that page is handed back
		 * rather than publishing a duplicate on every call. Pages an
		 * administrator wrote themselves are never claimed or edited here.
		 *
		 * @return \WP_REST_Response|WP_Error
		 */
		public function create_frontend_meetings_page() {
			$ours = get_posts(
				array(
					'post_type'        => 'page',
					'post_status'      => 'publish',
					'numberposts'      => -1,
					'suppress_filters' => false,
				)
			);

			$page_id = 0;
			$reused  = false;

			foreach ( $ours as $candidate ) {
				if ( self::PAGE_CONTENT === trim( $candidate->post_content ) ) {
					$page_id = $candidate->ID;
					$reused  = true;
					break;
				}
			}

			if ( ! $page_id ) {
				$page_id = wp_insert_post(
					array(
						'post_title'   => __( 'Create a Meeting', 'goodmeet' ),
						'post_content' => self::PAGE_CONTENT,
						'post_status'  => 'publish',
						'post_type'    => 'page',
					),
					true
				);

				if ( is_wp_error( $page_id ) ) {
					return new WP_Error(
						'goodmeet_page_not_created',
						__( 'The page could not be created. Create a page yourself and paste the shortcode into it.', 'goodmeet' ),
						array( 'status' => 500 )
					);
				}
			}

			update_option( self::OPTION_ADDONS, $this->merge_addon_settings( array( 'host_page_id' => $page_id ) ) );

			return rest_ensure_response(
				array(
					'page_created' => true,
					'reused'       => $reused,
					'page_id'      => $page_id,
					'title'        => get_the_title( $page_id ),
					'view_url'     => get_permalink( $page_id ),
					'edit_url'     => get_edit_post_link( $page_id, 'raw' ),
				)
			);
		}

		/**
		 * Report the chosen host page, every candidate page and the site's menus.
		 *
		 * A stored id whose page was deleted is reported as missing rather than
		 * treated as unset, so the screen can say what happened.
		 *
		 * @return \WP_REST_Response|WP_Error
		 */
		public function get_frontend_meetings_page_status() {
			$settings = get_option( self::OPTION_ADDONS, array() );

			if ( ! is_array( $settings ) ) {
				$settings = array();
			}

			$selected_id = isset( $settings['host_page_id'] ) ? absint( $settings['host_page_id'] ) : 0;

			$pages = get_pages(
				array(
					'post_status' => array( 'publish', 'draft', 'private' ),
					'number'      => 200,
				)
			);

			$choices         = array();
			$selected_exists = false;
			$menu_ids        = $this->nav_menu_ids_by_page();

			foreach ( $pages as $page ) {
				$choices[] = array(
					'id'            => $page->ID,
					'title'         => $page->post_title,
					'url'           => get_permalink( $page->ID ),
					'has_shortcode' => $this->has_frontend_shortcode( $page->post_content ),
					'status'        => $page->post_status,
					// So the wizard does not offer to add a page to a menu it is already in.
					'menu_ids'      => isset( $menu_ids[ $page->ID ] ) ? $menu_ids[ $page->ID ] : array(),
				);

				if ( $page->ID === $selected_id ) {
					$selected_exists = true;
				}
			}

			$menus_with_page = $this->nav_menus_containing_page( $selected_id );

			return rest_ensure_response(
				array(
					'selected_id'      => $selected_id,
					'selected_missing' => $selected_id > 0 && ! $selected_exists,
					'pages'            => $choices,
					'menus'            => $this->nav_menu_choices(),
					'page_in_menu'     => ! empty( $menus_with_page ),
					'page_menus'       => $menus_with_page,
				)
			);
		}

		/**
		 * Append the shortcode to a page that does not already contain it.
		 *
		 * Appends rather than replaces, so whatever else the page holds survives.
		 *
		 * @param \WP_REST_Request $request Request object.
		 * @return \WP_REST_Response|WP_Error
		 */
		public function add_shortcode_to_page( $request ) {
			$page_id = absint( $request->get_param( 'page_id' ) );
			$page    = $page_id ? get_post( $page_id ) : null;

			// The route checks a site-wide capability; this write is to one page.
			if ( $page && ! current_user_can( 'edit_post', $page_id ) ) {
				return new WP_Error(
					'goodmeet_page_not_editable',
					__( 'You are not allowed to edit that page.', 'goodmeet' ),
					array( 'status' => 403 )
				);
			}

			if ( ! $page || 'page' !== $page->post_type ) {
				return new WP_Error(
					'goodmeet_page_not_found',
					__( 'That page no longer exists. Pick another page, or create one.', 'goodmeet' ),
					array( 'status' => 404 )
				);
			}

			if ( $this->has_frontend_shortcode( $page->post_content ) ) {
				return rest_ensure_response(
					array(
						'shortcode_added' => true,
						'already_present' => true,
					)
				);
			}

			$updated = wp_update_post(
				array(
					'ID'           => $page_id,
					'post_content' => $page->post_content . "\n\n" . self::PAGE_CONTENT,
				),
				true
			);

			if ( is_wp_error( $updated ) ) {
				return new WP_Error(
					'goodmeet_page_not_updated',
					__( 'The page could not be updated. Paste the shortcode into it yourself.', 'goodmeet' ),
					array( 'status' => 500 )
				);
			}

			return rest_ensure_response(
				array(
					'shortcode_added' => true,
					'already_present' => false,
				)
			);
		}

		/**
		 * Every classic navigation menu on the site.
		 *
		 * @return array
		 */
		private function nav_menu_choices() {
			$menus   = wp_get_nav_menus();
			$choices = array();

			if ( is_wp_error( $menus ) || empty( $menus ) ) {
				return $choices;
			}

			foreach ( $menus as $menu ) {
				$choices[] = array(
					'id'   => (int) $menu->term_id,
					'name' => $menu->name,
				);
			}

			return $choices;
		}

		/**
		 * Every page linked from a classic menu, with the ids of those menus.
		 *
		 * @return array<int, int[]> Menu ids keyed by page ID.
		 */
		private function nav_menu_ids_by_page() {
			$found = array();
			$menus = wp_get_nav_menus();

			if ( is_wp_error( $menus ) || empty( $menus ) ) {
				return $found;
			}

			foreach ( $menus as $menu ) {
				$items = wp_get_nav_menu_items( $menu->term_id );

				foreach ( (array) $items as $item ) {
					if ( 'page' === $item->object ) {
						$found[ absint( $item->object_id ) ][] = (int) $menu->term_id;
					}
				}
			}

			return array_map( 'array_values', array_map( 'array_unique', $found ) );
		}

		/**
		 * The menus that already link to a page.
		 *
		 * @param int $page_id Page ID.
		 * @return array
		 */
		private function nav_menus_containing_page( $page_id ) {
			$found = array();

			if ( $page_id < 1 ) {
				return $found;
			}

			$menus = wp_get_nav_menus();

			if ( is_wp_error( $menus ) || empty( $menus ) ) {
				return $found;
			}

			foreach ( $menus as $menu ) {
				$items = wp_get_nav_menu_items( $menu->term_id );

				if ( empty( $items ) ) {
					continue;
				}

				foreach ( $items as $item ) {
					if ( 'page' === $item->object && absint( $item->object_id ) === $page_id ) {
						$found[] = array(
							'id'   => (int) $menu->term_id,
							'name' => $menu->name,
						);
						break;
					}
				}
			}

			return $found;
		}

		/**
		 * Link the host page from a navigation menu.
		 *
		 * @param \WP_REST_Request $request Request object.
		 * @return \WP_REST_Response|WP_Error
		 */
		public function add_page_to_menu( $request ) {
			if ( ! current_user_can( 'edit_theme_options' ) ) {
				return new WP_Error(
					'goodmeet_menu_not_editable',
					__( 'You are not allowed to edit menus on this site.', 'goodmeet' ),
					array( 'status' => 403 )
				);
			}

			$page_id = absint( $request->get_param( 'page_id' ) );
			$menu_id = absint( $request->get_param( 'menu_id' ) );
			$page    = $page_id ? get_post( $page_id ) : null;

			if ( ! $page || 'page' !== $page->post_type ) {
				return new WP_Error(
					'goodmeet_page_not_found',
					__( 'That page no longer exists. Pick another page, or create one.', 'goodmeet' ),
					array( 'status' => 404 )
				);
			}

			$menu = $menu_id ? wp_get_nav_menu_object( $menu_id ) : false;

			if ( ! $menu ) {
				return new WP_Error(
					'goodmeet_menu_not_found',
					__( 'That menu no longer exists. Add the link yourself under Appearance.', 'goodmeet' ),
					array( 'status' => 404 )
				);
			}

			if ( in_array( $menu_id, wp_list_pluck( $this->nav_menus_containing_page( $page_id ), 'id' ), true ) ) {
				return rest_ensure_response(
					array(
						'menu_updated'    => true,
						'already_present' => true,
						'menu_id'         => $menu_id,
						'menu_name'       => $menu->name,
					)
				);
			}

			$item_id = wp_update_nav_menu_item(
				$menu_id,
				0,
				array(
					'menu-item-title'     => $page->post_title,
					'menu-item-object'    => 'page',
					'menu-item-object-id' => $page_id,
					'menu-item-type'      => 'post_type',
					'menu-item-status'    => 'publish',
				)
			);

			if ( is_wp_error( $item_id ) || ! $item_id ) {
				return new WP_Error(
					'goodmeet_menu_not_updated',
					__( 'The menu could not be updated. Add the link yourself under Appearance.', 'goodmeet' ),
					array( 'status' => 500 )
				);
			}

			return rest_ensure_response(
				array(
					'menu_updated'    => true,
					'already_present' => false,
					'menu_id'         => $menu_id,
					'menu_name'       => $menu->name,
				)
			);
		}

		/**
		 * Save integration settings
		 *
		 * @param WP_REST_Request $request Request object.
		 * @return WP_REST_Response|WP_Error
		 */
		public function save_integration_settings( $request ) {
			$settings = $request->get_param( 'goodmeet_integration_settings' );

			if ( ! is_array( $settings ) ) {
				return new WP_Error(
					'invalid_settings',
					__( 'Settings must be an array.', 'goodmeet' ),
					array( 'status' => 400 )
				);
			}

			$updated = update_option( 'goodmeet_integration_settings', $settings );

			$response = array(
				'integration_settings_saved' => true,
			);

			return rest_ensure_response( $response );
		}

		/**
		 * Meeting page designs, style controls and saved settings.
		 *
		 * @return \WP_REST_Response
		 */
		public function get_appearance_settings() {
			return rest_ensure_response( $this->appearance_payload() );
		}

		/**
		 * Save the meeting page design and style settings.
		 *
		 * @param \WP_REST_Request $request Request object.
		 * @return \WP_REST_Response|WP_Error
		 */
		public function save_appearance_settings( $request ) {
			$settings = $request->get_param( 'settings' );

			if ( ! is_array( $settings ) ) {
				return new WP_Error(
					'invalid_settings',
					__( 'Settings must be an array.', 'goodmeet' ),
					array( 'status' => 400 )
				);
			}

			update_option( \SOVLIX\GOODMEET\Goodmeet_Meeting_Themes::OPTION, \SOVLIX\GOODMEET\Goodmeet_Meeting_Themes::sanitize( $settings ) );

			return rest_ensure_response( $this->appearance_payload() );
		}

		/**
		 * Shape the appearance data the settings screen reads.
		 *
		 * @return array
		 */
		private function appearance_payload() {
			$themes = array();

			foreach ( \SOVLIX\GOODMEET\Goodmeet_Meeting_Themes::get_themes() as $slug => $theme ) {
				$themes[] = array(
					'slug'        => $slug,
					'label'       => $theme['label'],
					'description' => $theme['description'],
					'preview'     => $theme['preview'] ? esc_url_raw( $theme['preview'] ) : '',
					'accent'      => $theme['accent'],
					'supports'    => (object) $theme['supports'],
				);
			}

			$latest = get_posts(
				array(
					'post_type'      => 'goodmeet_meeting',
					'post_status'    => 'publish',
					'posts_per_page' => 1,
					'fields'         => 'ids',
				)
			);

			return array(
				'settings'    => \SOVLIX\GOODMEET\Goodmeet_Meeting_Themes::get_settings(),
				'themes'      => $themes,
				'controls'    => \SOVLIX\GOODMEET\Goodmeet_Meeting_Themes::get_controls(),
				'preview_url' => $latest ? get_permalink( $latest[0] ) : '',
			);
		}

		/**
		 * Get access control settings.
		 *
		 * @return \WP_REST_Response|\WP_Error
		 */
		public function get_access_control_settings() {
			$settings = goodmeet_get_access_control_settings();
			return rest_ensure_response( $settings );
		}

		/**
		 * Save access control settings.
		 *
		 * @param \WP_REST_Request $request Request object.
		 * @return \WP_REST_Response|\WP_Error
		 */
		public function save_access_control_settings( $request ) {
			$data = json_decode( $request->get_body() );

			$sanitized = $this->sanitize_access_control_settings( $data );

			/**
			 * Filters the sanitized access-control settings before save.
			 *
			 * Free always produces a fully sanitized/validated settings array by
			 * default (see sanitize_access_control_settings()). This filter exists
			 * only as an extension point for additional validation tiers.
			 *
			 * @param array             $sanitized Sanitized settings.
			 * @param object            $data      Raw posted data.
			 * @param Goodmeet_Settings $controller REST controller instance.
			 */
			$sanitized = apply_filters( 'goodmeet_access_control_settings_save', $sanitized, $data, $this );

			if ( is_wp_error( $sanitized ) ) {
				return $sanitized;
			}

			update_option( 'goodmeet_access_control_settings', $sanitized );

			return rest_ensure_response(
				array(
					'access_control_settings_saved' => true,
					'access_control_settings'       => $sanitized,
				)
			);
		}

		/**
		 * Validate and sanitize global access-control settings before save.
		 *
		 * @param object $data Raw posted data.
		 * @return array Sanitized settings.
		 */
		private function sanitize_access_control_settings( $data ) {
			$valid_roles = array_keys( wp_roles()->get_names() );

			$visibility_allowed = array( 'public', 'logged_in', 'role_based' );
			$meeting_visibility = isset( $data->meeting_visibility ) ? sanitize_text_field( $data->meeting_visibility ) : 'public';
			if ( ! in_array( $meeting_visibility, $visibility_allowed, true ) ) {
				$meeting_visibility = 'public';
			}

			$visibility_roles_raw = isset( $data->visibility_roles ) && is_array( $data->visibility_roles ) ? $data->visibility_roles : array();
			$visibility_roles     = array_values(
				array_intersect(
					array_map( 'sanitize_text_field', $visibility_roles_raw ),
					$valid_roles
				)
			);

			$default_cohost_users_raw = isset( $data->default_cohost_users ) && is_array( $data->default_cohost_users ) ? $data->default_cohost_users : array();
			$default_cohost_users     = array();
			foreach ( $default_cohost_users_raw as $uid ) {
				$uid = (int) $uid;
				if ( $uid > 0 && get_userdata( $uid ) ) {
					$default_cohost_users[] = $uid;
				}
			}

			$default_cohost_emails_raw = isset( $data->default_cohost_emails ) && is_array( $data->default_cohost_emails ) ? $data->default_cohost_emails : array();
			$default_cohost_emails     = array();
			foreach ( $default_cohost_emails_raw as $email ) {
				$email = sanitize_email( $email );
				if ( $email && is_email( $email ) ) {
					$default_cohost_emails[] = strtolower( $email );
				}
			}
			$default_cohost_emails = array_values( array_unique( $default_cohost_emails ) );

			return array(
				'meeting_visibility'    => $meeting_visibility,
				'visibility_roles'      => $visibility_roles,
				'default_cohost_users'  => array_values( array_unique( $default_cohost_users ) ),
				'default_cohost_emails' => $default_cohost_emails,
			);
		}

		/**
		 * Return WP user list for co-host picker. Capped to 500.
		 *
		 * @return \WP_REST_Response
		 */
		public function get_users() {
			$users = get_users(
				array(
					'number'  => 500,
					'orderby' => 'display_name',
					'order'   => 'ASC',
					'fields'  => array( 'ID', 'display_name', 'user_email' ),
				)
			);

			$options = array();
			foreach ( $users as $user ) {
				$options[] = array(
					'value' => (int) $user->ID,
					'label' => sprintf( '%s (%s)', $user->display_name, $user->user_email ),
					'email' => $user->user_email,
				);
			}

			return rest_ensure_response( $options );
		}

		/**
		 * Return WP role list as { value, label } pairs.
		 *
		 * @return \WP_REST_Response
		 */
		public function get_roles() {
			$roles   = wp_roles()->get_names();
			$options = array();
			foreach ( $roles as $slug => $label ) {
				$options[] = array(
					'value' => $slug,
					'label' => translate_user_role( $label ),
				);
			}
			return rest_ensure_response( $options );
		}
	}
}
