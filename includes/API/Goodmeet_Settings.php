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
			return goodmeet_can_create_meetings();
		}

		/**
		 * Permission gate for user list (admin only, to prevent email enumeration).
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
			$stored = get_option( 'goodmeet_google_meet_settings', array() );
			$stored = is_array( $stored ) ? $stored : array();

			// Sanitize data before saving.
			$sanitized_data = array(
				'meeting_timezone'          => isset( $data->meeting_timezone ) ? sanitize_text_field( $data->meeting_timezone ) : '',
				'hide_sidebar'              => isset( $data->hide_sidebar ) ? sanitize_text_field( $data->hide_sidebar ) : '',
				'hide_header_footer'        => isset( $data->hide_header_footer ) ? sanitize_text_field( $data->hide_header_footer ) : '',
				/**
				 * Filters the saved value of the attendee-registration-gate toggle.
				 *
				 * This codebase has no registration gate to run it. An extension
				 * may supply a real value.
				 *
				 * @param string $value Stored value, empty when there is none.
				 * @param object $data  Raw posted data.
				 */
				'enable_should_register'    => apply_filters( 'goodmeet_should_register_setting_save', isset( $stored['enable_should_register'] ) ? $stored['enable_should_register'] : '', $data ),
				/**
				 * Filters the saved value of the recurring-meeting toggle.
				 *
				 * This codebase has no recurrence engine to run it. An extension
				 * may supply a real value.
				 *
				 * @param string $value Stored value, empty when there is none.
				 * @param object $data  Raw posted data.
				 */
				'enable_recurring_meeting'  => apply_filters( 'goodmeet_recurring_meeting_setting_save', isset( $stored['enable_recurring_meeting'] ) ? $stored['enable_recurring_meeting'] : '', $data ),
				'allow_vendor_own_calendar' => isset( $data->allow_vendor_own_calendar ) ? ( $data->allow_vendor_own_calendar ? '1' : '0' ) : '0',
			);

			/**
			 * Filters the Google Meet settings before they are saved.
			 *
			 * GoodMeet saves only the options it runs. The Google Calendar event
			 * defaults (reminder, updates, visibility, status, show as) come
			 * from an extension that adds them here and names them through
			 * `goodmeet_meeting_feature_switches`; without one, the stored
			 * values are kept.
			 *
			 * @param array  $sanitized_data Settings about to be saved.
			 * @param object $data           Raw posted data.
			 * @param array  $stored         Settings saved now.
			 */
			$sanitized_data = apply_filters( 'goodmeet_google_meet_settings_save', $sanitized_data, $data, $stored );

			$sanitized_data = goodmeet_filter_meeting_settings( $sanitized_data, $stored );

			return $sanitized_data;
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
			 * GoodMeet saves the page access settings and keeps the stored
			 * default co-hosts. An extension that runs co-hosts saves those here.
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

			/*
			 * Default co-hosts are saved by an extension through the filter in
			 * save_access_control_settings(). Until one does, the stored lists
			 * are kept as they are.
			 */
			$stored = goodmeet_get_access_control_settings();

			return array(
				'meeting_visibility'    => $meeting_visibility,
				'visibility_roles'      => $visibility_roles,
				'default_cohost_users'  => is_array( $stored['default_cohost_users'] ) ? $stored['default_cohost_users'] : array(),
				'default_cohost_emails' => is_array( $stored['default_cohost_emails'] ) ? $stored['default_cohost_emails'] : array(),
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
