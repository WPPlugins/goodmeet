<?php
/**
 * Goodmeet_Classroom_API Class
 *
 * REST routes for the Google Classroom screen and the meeting form.
 *
 * @package SOVLIX\GOODMEET\API
 */

namespace SOVLIX\GOODMEET\API;

use SOVLIX\GOODMEET\Classroom\Goodmeet_Classroom;
use SOVLIX\GOODMEET\Googlemeet\Goodmeet_Meet;
use WP_REST_Controller;
use WP_REST_Server;
use WP_REST_Request;
use WP_Error;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Goodmeet_Classroom_API' ) ) {
	/**
	 * Goodmeet_Classroom_API Class
	 *
	 * @since 2.1.0
	 */
	class Goodmeet_Classroom_API extends WP_REST_Controller {

		/**
		 * Constructor.
		 */
		public function __construct() {
			$this->namespace = 'goodmeet/v2';
			$this->rest_base = 'classroom';
		}

		/**
		 * Register routes.
		 *
		 * @return void
		 */
		public function register_routes() {
			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/status',
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_status' ),
					'permission_callback' => array( $this, 'can_manage' ),
				)
			);

			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/settings',
				array(
					'methods'             => WP_REST_Server::EDITABLE,
					'callback'            => array( $this, 'save_settings' ),
					'permission_callback' => array( $this, 'can_manage' ),
					'args'                => array(
						'enabled' => array(
							'type'     => 'boolean',
							'required' => true,
						),
					),
				)
			);

			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/courses',
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_courses' ),
					'permission_callback' => array( $this, 'can_manage' ),
					'args'                => array(
						'refresh' => array(
							'type'    => 'boolean',
							'default' => false,
						),
					),
				)
			);

			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/courses/(?P<course_id>[0-9]+)/students',
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_students' ),
					'permission_callback' => array( $this, 'can_manage' ),
					'args'                => array(
						'refresh' => array(
							'type'    => 'boolean',
							'default' => false,
						),
					),
				)
			);

			register_rest_route(
				$this->namespace,
				'/' . $this->rest_base . '/meetings/(?P<id>[0-9]+)',
				array(
					array(
						'methods'             => WP_REST_Server::READABLE,
						'callback'            => array( $this, 'get_meeting_post' ),
						'permission_callback' => array( $this, 'can_manage' ),
					),
					array(
						'methods'             => WP_REST_Server::CREATABLE,
						'callback'            => array( $this, 'sync_meeting' ),
						'permission_callback' => array( $this, 'can_manage' ),
					),
				)
			);
		}

		/**
		 * Classroom is a site-wide connection, so every route is for admins.
		 *
		 * @return bool
		 */
		public function can_manage() {
			return current_user_can( 'manage_options' );
		}

		/**
		 * Switch, connection and access state.
		 *
		 * @return \WP_REST_Response
		 */
		public function get_status() {
			$meet      = Goodmeet_Meet::get_instance();
			$connected = $meet->is_app_permitted();
			$enabled   = Goodmeet_Classroom::is_enabled();
			$granted   = $connected && Goodmeet_Classroom::is_granted();

			return rest_ensure_response(
				array(
					'enabled'      => $enabled,
					'connected'    => (bool) $connected,
					'granted'      => $granted,
					'consent_url'  => $connected && $enabled && ! $granted ? Goodmeet_Classroom::consent_url() : '',
					'settings_url' => admin_url( 'admin.php?page=goodmeet-settings' ),
				)
			);
		}

		/**
		 * Save the switch.
		 *
		 * @param WP_REST_Request $request Request.
		 * @return \WP_REST_Response
		 */
		public function save_settings( $request ) {
			Goodmeet_Classroom::save_settings( array( 'enabled' => (bool) $request->get_param( 'enabled' ) ) );

			return $this->get_status();
		}

		/**
		 * Active classes.
		 *
		 * @param WP_REST_Request $request Request.
		 * @return \WP_REST_Response|WP_Error
		 */
		public function get_courses( $request ) {
			$ready = $this->ready();

			if ( is_wp_error( $ready ) ) {
				return $ready;
			}

			$courses = Goodmeet_Classroom::get_courses( (bool) $request->get_param( 'refresh' ) );

			return is_wp_error( $courses ) ? $this->google_error( $courses ) : rest_ensure_response( $courses );
		}

		/**
		 * Students of one class.
		 *
		 * @param WP_REST_Request $request Request.
		 * @return \WP_REST_Response|WP_Error
		 */
		public function get_students( $request ) {
			$ready = $this->ready();

			if ( is_wp_error( $ready ) ) {
				return $ready;
			}

			$students = Goodmeet_Classroom::get_students( (string) $request['course_id'], (bool) $request->get_param( 'refresh' ) );

			return is_wp_error( $students ) ? $this->google_error( $students ) : rest_ensure_response( $students );
		}

		/**
		 * The class announcement recorded for a meeting.
		 *
		 * @param WP_REST_Request $request Request.
		 * @return \WP_REST_Response|WP_Error
		 */
		public function get_meeting_post( $request ) {
			$meeting_id = $this->meeting_id( $request );

			if ( is_wp_error( $meeting_id ) ) {
				return $meeting_id;
			}

			return rest_ensure_response( $this->public_record( Goodmeet_Classroom::get_post_record( $meeting_id ) ) );
		}

		/**
		 * Post or update the class announcement for a meeting now.
		 *
		 * @param WP_REST_Request $request Request.
		 * @return \WP_REST_Response|WP_Error
		 */
		public function sync_meeting( $request ) {
			$ready = $this->ready();

			if ( is_wp_error( $ready ) ) {
				return $ready;
			}

			$meeting_id = $this->meeting_id( $request );

			if ( is_wp_error( $meeting_id ) ) {
				return $meeting_id;
			}

			return rest_ensure_response( $this->public_record( Goodmeet_Classroom::sync_meeting( $meeting_id ) ) );
		}

		/**
		 * A meeting ID from the route, checked.
		 *
		 * @param WP_REST_Request $request Request.
		 * @return int|WP_Error
		 */
		private function meeting_id( $request ) {
			$meeting_id = absint( $request['id'] );

			if ( ! $meeting_id || 'goodmeet_meeting' !== get_post_type( $meeting_id ) ) {
				return new WP_Error( 'goodmeet_classroom_no_meeting', __( 'Meeting not found.', 'goodmeet' ), array( 'status' => 404 ) );
			}

			return $meeting_id;
		}

		/**
		 * Error unless Classroom is on and Google granted access.
		 *
		 * @return true|WP_Error
		 */
		private function ready() {
			if ( ! Goodmeet_Classroom::is_enabled() ) {
				return new WP_Error( 'goodmeet_classroom_off', __( 'Google Classroom is turned off.', 'goodmeet' ), array( 'status' => 409 ) );
			}

			if ( ! Goodmeet_Classroom::is_granted() ) {
				return new WP_Error( 'goodmeet_classroom_no_access', __( 'Allow Google Classroom access first.', 'goodmeet' ), array( 'status' => 409 ) );
			}

			return true;
		}

		/**
		 * A Google failure as a REST error the screen can show.
		 *
		 * @param WP_Error $error Error from the client.
		 * @return WP_Error
		 */
		private function google_error( $error ) {
			return new WP_Error( 'goodmeet_classroom_google', $error->get_error_message(), array( 'status' => 502 ) );
		}

		/**
		 * The fields of an announcement record the screen needs.
		 *
		 * @param array $record Stored record.
		 * @return array
		 */
		private function public_record( $record ) {
			return array(
				'course_id' => $record['course_id'],
				'status'    => $record['status'],
				'error'     => $record['error'],
				'link'      => $record['link'],
				'updated'   => (int) $record['updated'],
			);
		}
	}
}
