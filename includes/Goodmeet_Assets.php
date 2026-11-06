<?php // phpcs:ignore
/**
 * Goodmeet_Assets Class
 *
 * This class handles the loading of assets for the goodmeet plugin.
 *
 * @package SOVLIX\GOODMEET
 */

namespace SOVLIX\GOODMEET;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Goodmeet_Assets' ) ) {
	/**
	 * Goodmeet_Assets Class
	 *
	 * Manages the loading of assets, such as styles and scripts, for the goodmeet plugin.
	 *
	 * @since 1.0.0
	 */
	class Goodmeet_Assets {

		/**
		 * Goodmeet_Assets constructor.
		 *
		 * Initializes the Goodmeet_Assets class and sets up actions for enqueueing assets.
		 */
		public function __construct() {
			add_action( 'admin_enqueue_scripts', array( $this, 'goodmeet_admin_enqueue' ) );
			add_action( 'wp_enqueue_scripts', array( $this, 'goodmeet_frontend_enqueue' ), 9999 );
			add_action( 'wp_footer', array( $this, 'maybe_enqueue_frontend_editor' ), 5 );
		}

		/**
		 * Goodmeet enqueue for admin.
		 *
		 * @return void
		 *
		 * @since 1.0.0
		 */
		public function goodmeet_admin_enqueue() {
			$create_meeting_url            = admin_url( 'admin.php?page=goodmeet#/meeting/create' );
			$goodmeet_google_account       = get_option( 'goodmeet_google_meet_account' );
			$goodmeet_google_meet_settings = get_option( 'goodmeet_google_meet_settings' );
			$current_user_id               = get_current_user_id();

			wp_enqueue_media();
			wp_enqueue_style( 'dashicons' );
			$screen = get_current_screen();

			wp_enqueue_style( 'goodmeet_admin-style', GOODMEET_ASSETS . '/css/admin.css', array(), GOODMEET_VERSION, 'all' );
			wp_enqueue_style( 'goodmeet_admin-fonts', GOODMEET_ASSETS . '/css/fonts.css', array(), GOODMEET_VERSION, 'all' );

			if ( $screen && ( strpos( $screen->id, 'goodmeet' ) !== false ) ) {

				wp_enqueue_script( 'goodmeet_admin-build', GOODMEET_ASSETS . '/dist/main.build.js', array( 'wp-blocks', 'wp-element', 'wp-editor', 'wp-i18n' ), GOODMEET_VERSION, true );
				wp_enqueue_script( 'goodmeet_admin-js', GOODMEET_ASSETS . '/js/admin.js', array( 'jquery' ), GOODMEET_VERSION, true );

				// TinyMCE and Quicktags for the meeting Description field.
				wp_enqueue_editor();

				// Localize the script and pass the create meeting URL.
				wp_localize_script(
					'goodmeet_admin-build',
					'goodmeetMeetingsData',
					array(
						'createMeetingUrl'              => $create_meeting_url,
						'google_account'                => $goodmeet_google_account,
						'goodmeet_google_meet_settings' => $goodmeet_google_meet_settings,
						'goodmeet_timezone'             => goodmeet_timezone_offset(),
						'goodmeet_password'             => wp_generate_password( 8, false ),
						'installed'                     => goodmeet_pro_plugin_exists(),
						// Pro screens unlock only with GoodMeet Pro installed, active and licensed.
						'active'                        => goodmeet_pro_ready(),
						'google_meet_redirect_url'      => admin_url( 'admin.php?page=goodmeet-settings&platform=google-meet' ),
						'assets_path'                   => GOODMEET_ASSETS,
						'host_plugins'                  => $this->get_host_plugin_status(),
						'host_plugin_activate'          => $this->get_host_plugin_activate_urls(),
						// Read by the All Meetings "Live now" strip; the offset keeps its clock on the server's.
						'meeting_stats'                 => array( 'live' => $this->get_live_meeting() ),
						'server_now'                    => time(),
						'plugin_install_url'            => admin_url( 'plugin-install.php' ),
						'checkout_url'                  => goodmeet_upgrade_url(),
						// What the Pro dialog's button says and where it goes, for this site's Pro state.
						'pro_cta'                       => goodmeet_pro_cta( _x( 'Upgrade to Pro', 'upgrade modal button', 'goodmeet' ) ),
						// The live sovlix.com sale for this admin, or null (Campaigns\Goodmeet_Campaigns).
						'campaign'                      => \SOVLIX\GOODMEET\Campaigns\Goodmeet_Campaigns::for_js(),
						'demo_url'                      => 'https://demo.sovlix.com/',
						'ajax_url'                      => admin_url( 'admin-ajax.php' ),
						'nonce'                         => wp_create_nonce( 'goodmeet_admin_nonce' ),
						'siteurl'                       => get_site_url(),
						'mce_btn_name'                  => __( 'Meeting', 'goodmeet' ),
						'hide_floating_create_btn'      => false,
						'hide_floating_update_btn'      => false,
						'is_admin'                      => is_admin(),
						// Site-owner lookups (all users, default co-hosts) are skipped without it.
						'can_manage'                    => current_user_can( 'manage_options' ),
						// Whether the meeting routes will answer this user. See goodmeet_can_create_meetings().
						'can_create'                    => goodmeet_can_create_meetings(),
						// The meeting form's theme picker.
						'meeting_themes'                => Goodmeet_Meeting_Themes::form_data(),
						// The Description editor shows Add media only to users who may upload.
						'can_upload_files'              => current_user_can( 'upload_files' ),
						/**
						 * Filters the values a new meeting form starts from.
						 *
						 * @param array $defaults Form field => value. Empty keeps the form's own defaults.
						 * @param int   $user_id  Current user ID.
						 */
						'form_defaults'                 => (object) apply_filters( 'goodmeet_meeting_form_defaults', array(), get_current_user_id() ),
						// The meeting form offers a class picker only when this is ready.
						'classroom'                     => array(
							'enabled' => Classroom\Goodmeet_Classroom::is_enabled(),
							'granted' => Classroom\Goodmeet_Classroom::is_enabled() && Classroom\Goodmeet_Classroom::is_granted(),
							'url'     => admin_url( 'admin.php?page=goodmeet-classroom' ),
						),
						/**
						 * Filters the data for the meeting form's "Add to a course" card.
						 *
						 * The card renders only when this is not empty. An extension
						 * that links meetings to LMS courses returns:
						 * - lms: [ { key, label } ] the course plugins on offer.
						 * - rest: REST base (relative to the REST root) with
						 *   `courses`, `courses/{id}/lessons` and `meetings/{id}/links`.
						 * - createCourseUrls: optional { lms key: URL } to start a course.
						 * The form then posts `lms_links` and `lms_access` with the meeting.
						 *
						 * @since 2.1.0
						 *
						 * @param array $data Card data. Empty by default.
						 */
						'lms'                           => (array) apply_filters( 'goodmeet_meeting_form_lms', array() ),
						'strings'                       => Goodmeet_Translate::strings(),
					)
				);

				wp_enqueue_style( 'goodmeet_admin-build-style', GOODMEET_ASSETS . '/dist/main.build.css', array(), GOODMEET_VERSION, 'all' );
			}
		}

		/**
		 * Loads the WordPress editor on frontend pages that render a meeting dashboard.
		 *
		 * TinyMCE is heavy, so it is not loaded on every page a logged-in user
		 * visits. A dashboard mount fires `goodmeet_dashboard_mounted` while the
		 * content renders; this runs on wp_footer before footer scripts print.
		 * Without the action the form falls back to its built-in editor.
		 *
		 * @since 2.1.0
		 * @return void
		 */
		public function maybe_enqueue_frontend_editor() {
			if ( ! is_user_logged_in() || ! did_action( 'goodmeet_dashboard_mounted' ) ) {
				return;
			}

			wp_enqueue_editor();
		}

		/**
		 * Which third-party plugins the integrations depend on are active.
		 *
		 * GoodMeet Pro loads each integration only when its saved flag is on AND
		 * is_plugin_active() is true. Without this map the Integrations screen
		 * knew only the first half, so a site with no Tutor LMS could switch the
		 * Tutor card on, read "Settings updated", and get nothing. With it, the
		 * card offers to install the plugin instead.
		 *
		 * The basenames are the ones in GoodMeet Pro's loader. If one changes
		 * there it must change here, or the screen and the runtime disagree.
		 *
		 * @since 1.3.0
		 * @return array Map of integration key to bool.
		 */
		private function get_host_plugin_status() {
			// is_plugin_active() is not guaranteed to be loaded during enqueue.
			if ( ! function_exists( 'is_plugin_active' ) ) {
				require_once ABSPATH . 'wp-admin/includes/plugin.php';
			}

			return array(
				'woocommerce'         => is_plugin_active( 'woocommerce/woocommerce.php' ),
				'woocommerce_booking' => is_plugin_active( 'woocommerce-bookings/woocommerce-bookings.php' ),
				'tutor_lms'           => is_plugin_active( 'tutor/tutor.php' ),
				'academy_lms'         => is_plugin_active( 'academy/academy.php' ),
				'learnpress_lms'      => is_plugin_active( 'learnpress/learnpress.php' ),
				'lifterlms_lms'       => is_plugin_active( 'lifterlms/lifterlms.php' ),
				'elementor'           => is_plugin_active( 'elementor/elementor.php' ),
				'dokan'               => class_exists( 'WeDevs_Dokan' )
					|| is_plugin_active( 'dokan-lite/dokan.php' ),
				'wcfm'                => is_plugin_active( 'wc-multivendor-marketplace/wc-multivendor-marketplace.php' )
					|| class_exists( 'WCFMmp' ),
				'multivendorx'        => is_plugin_active( 'dc-woocommerce-multi-vendor/dc_product_vendor.php' )
					|| class_exists( 'MVX' )
					|| class_exists( 'MultiVendorX' ),
			);
		}

		/**
		 * Activate links for host plugins that are installed but not active.
		 *
		 * The Integrations screen offered "Install Dokan" for a Dokan that was
		 * already installed. Only people who may activate plugins get links.
		 *
		 * @return array Map of integration key to an activate URL.
		 */
		private function get_host_plugin_activate_urls() {
			if ( ! current_user_can( 'activate_plugins' ) ) {
				return array();
			}

			if ( ! function_exists( 'get_plugins' ) ) {
				require_once ABSPATH . 'wp-admin/includes/plugin.php';
			}

			$files = array(
				'woocommerce'         => 'woocommerce/woocommerce.php',
				'woocommerce_booking' => 'woocommerce-bookings/woocommerce-bookings.php',
				'tutor_lms'           => 'tutor/tutor.php',
				'academy_lms'         => 'academy/academy.php',
				'learnpress_lms'      => 'learnpress/learnpress.php',
				'lifterlms_lms'       => 'lifterlms/lifterlms.php',
				'elementor'           => 'elementor/elementor.php',
				'dokan'               => 'dokan-lite/dokan.php',
				'wcfm'                => 'wc-multivendor-marketplace/wc-multivendor-marketplace.php',
				'multivendorx'        => 'dc-woocommerce-multi-vendor/dc_product_vendor.php',
			);

			$installed = get_plugins();
			$urls      = array();

			foreach ( $files as $key => $file ) {
				if ( isset( $installed[ $file ] ) && ! is_plugin_active( $file ) ) {
					// Built with add_query_arg, not wp_nonce_url, which would encode & for HTML.
					$urls[ $key ] = add_query_arg(
						array(
							'action'   => 'activate',
							'plugin'   => rawurlencode( $file ),
							'_wpnonce' => wp_create_nonce( 'activate-plugin_' . $file ),
						),
						admin_url( 'plugins.php' )
					);
				}
			}

			return $urls;
		}

		/**
		 * Goodmeet enqueue for frontend.
		 *
		 * @return void
		 *
		 * @since 1.0.0
		 */
		public function goodmeet_frontend_enqueue() {

			$goodmeet_google_meet_settings = get_option( 'goodmeet_google_meet_settings' );
			$goodmeet_google_account       = get_option( 'goodmeet_google_meet_account' );
			wp_enqueue_style( 'dashicons' );

			if ( is_user_logged_in() ) {

				wp_enqueue_script( 'goodmeet_frontend-main-build', GOODMEET_ASSETS . '/dist/main.build.js', array( 'wp-blocks', 'wp-element', 'wp-editor', 'wp-i18n' ), GOODMEET_VERSION, true );

				wp_enqueue_media();
				wp_enqueue_style( 'dashicons' );

				wp_localize_script(
					'goodmeet_frontend-main-build',
					'goodmeetMeetingsData',
					array(
						'google_account'                => $goodmeet_google_account,
						'goodmeet_google_meet_settings' => $goodmeet_google_meet_settings,
						'goodmeet_timezone'             => goodmeet_timezone_offset(),
						'goodmeet_password'             => wp_generate_password( 8, false ),
						'installed'                     => goodmeet_pro_plugin_exists(),
						// Pro screens unlock only with GoodMeet Pro installed, active and licensed.
						'active'                        => goodmeet_pro_ready(),
						'checkout_url'                  => '',
						/** The Pro dialog's button, as in the admin. */
						'pro_cta'                       => goodmeet_pro_cta( _x( 'Upgrade to Pro', 'upgrade modal button', 'goodmeet' ) ),
						// The Pro dialog's artwork; without it the card opens on an empty band.
						'assets_path'                   => GOODMEET_ASSETS,
						'siteurl'                       => get_site_url(),
						'hide_floating_create_btn'      => true,
						'hide_floating_update_btn'      => true,
						'mce_btn_name'                  => __( 'Meeting', 'goodmeet' ),
						'is_admin'                      => is_admin(),
						// Site-owner lookups (all users, default co-hosts) are skipped without it.
						'can_manage'                    => current_user_can( 'manage_options' ),
						// Whether the meeting routes will answer this user. See goodmeet_can_create_meetings().
						'can_create'                    => goodmeet_can_create_meetings(),
						// The meeting form's theme picker.
						'meeting_themes'                => Goodmeet_Meeting_Themes::form_data(),
						// The Description editor shows Add media only to users who may upload.
						'can_upload_files'              => current_user_can( 'upload_files' ),
						/**
						 * Filters the values a new meeting form starts from.
						 *
						 * @param array $defaults Form field => value. Empty keeps the form's own defaults.
						 * @param int   $user_id  Current user ID.
						 */
						'form_defaults'                 => (object) apply_filters( 'goodmeet_meeting_form_defaults', array(), get_current_user_id() ),
						/** This filter is documented in includes/Goodmeet_Assets.php (admin enqueue). */
						'lms'                           => (array) apply_filters( 'goodmeet_meeting_form_lms', array() ),
						'ajax_url'                      => admin_url( 'admin-ajax.php' ),
						'nonce'                         => wp_create_nonce( 'goodmeet_admin_nonce' ),
						'strings'                       => Goodmeet_Translate::strings(),
					)
				);
			}

			wp_enqueue_style( 'goodmeet_admin-fonts', GOODMEET_ASSETS . '/css/fonts.css', array(), GOODMEET_VERSION, 'all' );

			wp_enqueue_script( 'goodmeet_frontend-js', GOODMEET_ASSETS . '/js/frontend.js', array( 'jquery', 'moment' ), GOODMEET_VERSION, true );

			wp_enqueue_script( 'goodmeet_frontend-build', GOODMEET_ASSETS . '/dist/frontend.build.js', array( 'wp-blocks', 'wp-element', 'wp-i18n' ), GOODMEET_VERSION, true );

			wp_enqueue_style( 'goodmeet_frontend-build-style', GOODMEET_ASSETS . '/dist/main.build.css', array(), GOODMEET_VERSION, 'all' );

			// Localize script to pass data to JavaScript.
			wp_localize_script(
				'goodmeet_frontend-build',
				'goodmeet_frontend_data',
				array(
					'ajax_url' => admin_url( 'admin-ajax.php' ),
					'nonce'    => wp_create_nonce( 'goodmeet_frontend_nonce' ),
				)
			);

			wp_localize_script(
				'goodmeet_frontend-js',
				'goodmeet_frontend_params',
				array(
					'ajax_url' => admin_url( 'admin-ajax.php' ),
					'nonce'    => wp_create_nonce( 'goodmeet_frontend_nonce' ),
				)
			);

			wp_enqueue_script( 'goodmeet_countdown-js', GOODMEET_ASSETS . '/js/countdown.js', array( 'jquery', 'moment' ), GOODMEET_VERSION, true );

			wp_localize_script(
				'goodmeet_countdown-js',
				'goodmeettran',
				array(
					'strings' => Goodmeet_Translate::strings(),
				)
			);
			wp_enqueue_style( 'goodmeet_meeting-css', GOODMEET_ASSETS . '/css/meeting-style.css', array(), GOODMEET_VERSION, 'all' );
		}

		/**
		 * The meeting running right now, if any, for the Live now strip.
		 *
		 * @return array|null
		 */
		private function get_live_meeting() {
			$ids = get_posts(
				array(
					'post_type'              => 'goodmeet_meeting',
					'post_status'            => 'publish',
					'posts_per_page'         => 100,
					'fields'                 => 'ids',
					'no_found_rows'          => true,
					'update_post_term_cache' => false,
				)
			);

			$now  = time();
			$live = null;

			foreach ( $ids as $id ) {
				$settings = maybe_unserialize( get_post_meta( $id, 'goodmeet__meeting_settings', true ) );

				if ( ! is_array( $settings ) || empty( $settings['startDateTime'] ) ) {
					continue;
				}

				$start = $this->meeting_start_timestamp( $settings );

				if ( ! $start ) {
					continue;
				}

				$duration = absint( isset( $settings['duration_hours'] ) ? $settings['duration_hours'] : 0 ) * 60
					+ absint( isset( $settings['duration_minutes'] ) ? $settings['duration_minutes'] : 0 );
				$end      = $start + max( $duration, 1 ) * MINUTE_IN_SECONDS;

				// Several can overlap; the earliest start is the one people are most likely in.
				if ( $start <= $now && $now < $end && ( null === $live || $start < $live['start'] ) ) {
					$live = array(
						'id'            => $id,
						// Decoded: React prints it as text, so `&#038;` would show literally.
						'title'         => html_entity_decode( get_the_title( $id ), ENT_QUOTES, 'UTF-8' ),
						'platform'      => 'google_meet',
						'platformLabel' => __( 'Google Meet', 'goodmeet' ),
						'start'         => $start,
						'end'           => $end,
						'duration'      => $duration,
						'url'           => get_permalink( $id ),
					);
				}
			}

			return $live;
		}

		/**
		 * A meeting's start as a Unix timestamp.
		 *
		 * The wizard stores UTC with a zone designator; older meetings store a
		 * bare wall-clock time in the meeting's own timezone. Both are read here,
		 * the same way the list's startOf() reads them.
		 *
		 * @param array $settings Meeting settings.
		 * @return int|false
		 */
		private function meeting_start_timestamp( $settings ) {
			$raw = trim( (string) $settings['startDateTime'] );

			if ( preg_match( '/(Z|[+-]\d{2}:?\d{2})$/i', $raw ) ) {
				return strtotime( $raw );
			}

			try {
				$zone = ! empty( $settings['meeting_timezone'] ) ? new \DateTimeZone( $settings['meeting_timezone'] ) : wp_timezone();
				$date = new \DateTime( $raw, $zone );
			} catch ( \Exception $e ) {
				return false;
			}

			return $date->getTimestamp();
		}
	}
}
