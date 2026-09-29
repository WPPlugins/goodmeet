<?php
/**
 * File: Goodmeet_Get_Started.php
 *
 * The Get Started page: a welcome hero, three setup milestones read off the
 * site, a few build recipes, help channels, an FAQ and a Free / Pro table.
 *
 * Ported from MeetingHub's Mhub_Get_Started and cut to what is true for a
 * single-platform plugin. The React page is its own bundle
 * (assets/dist/getstarted.build.js, built by webpack.getstarted.js) and reads
 * everything it needs from window.goodmeetGetStartedConfig, printed here, so
 * the first screen a new user sees does not wait on a REST round trip.
 *
 * @package SOVLIX\GOODMEET
 * @since   1.3.0
 */

namespace SOVLIX\GOODMEET\Admin;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( __NAMESPACE__ . '\\Goodmeet_Get_Started' ) ) {

	/**
	 * Registers and feeds the Get Started page.
	 *
	 * @since 1.3.0
	 */
	class Goodmeet_Get_Started {

		/**
		 * Admin page slug.
		 *
		 * @var string
		 */
		const SLUG = 'goodmeet-get-started';

		/**
		 * User meta: the setup milestones panel was dismissed.
		 *
		 * @var string
		 */
		const DISMISS_META = 'goodmeet_gs_setup_dismissed';

		/**
		 * User meta: ids of "worth doing next" suggestions the user dismissed.
		 *
		 * @var string
		 */
		const ACTIONS_META = 'goodmeet_gs_actions_dismissed';

		/**
		 * Transient caching whether any published page embeds a meeting.
		 *
		 * @var string
		 */
		const EMBED_TRANSIENT = 'goodmeet_gs_has_embed';

		/**
		 * Register hooks.
		 */
		public function __construct() {
			add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
			add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_menu_accent_style' ) );
			add_action( 'wp_ajax_goodmeet_gs_dismiss', array( $this, 'ajax_dismiss' ) );

			// A meeting created or a page published can change the "on your site" answer.
			add_action( 'save_post', array( $this, 'forget_embed_cache' ) );
		}

		/**
		 * Print the mount point. Called by the menu page callback.
		 */
		public static function render() {
			echo '<div id="gmt-get-started-root"></div>';
		}

		/**
		 * Whether the current request is the Get Started page.
		 *
		 * @return bool
		 */
		private function is_current_screen() {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only page-slug check, no state change.
			$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';

			return self::SLUG === $page;
		}

		/**
		 * Enqueue the page bundle and print its config.
		 */
		public function enqueue_assets() {
			if ( ! $this->is_current_screen() || ! current_user_can( 'manage_options' ) ) {
				return;
			}

			$dist_url  = GOODMEET_ASSETS . '/dist/';
			$dist_path = GOODMEET_PATH . '/assets/dist/';

			$script_path = $dist_path . 'getstarted.build.js';
			$style_path  = $dist_path . 'getstarted.style.css';

			$script_ver = file_exists( $script_path ) ? (string) filemtime( $script_path ) : GOODMEET_VERSION;
			$style_ver  = file_exists( $style_path ) ? (string) filemtime( $style_path ) : GOODMEET_VERSION;

			wp_enqueue_style( 'goodmeet-get-started', $dist_url . 'getstarted.style.css', array(), $style_ver );
			// wp-i18n: every string on the page goes through wp.i18n.__().
			wp_enqueue_script( 'goodmeet-get-started', $dist_url . 'getstarted.build.js', array( 'wp-i18n' ), $script_ver, true );
			wp_set_script_translations( 'goodmeet-get-started', 'goodmeet', GOODMEET_PATH . '/languages' );

			wp_add_inline_script(
				'goodmeet-get-started',
				'window.goodmeetGetStartedConfig = ' . wp_json_encode( $this->get_config() ) . ';',
				'before'
			);

			/*
			 * The hero runs full bleed, so wp-admin's own padding, notices and
			 * footer come off this one screen.
			 */
			wp_add_inline_style(
				'goodmeet-get-started',
				'#wpcontent{padding-left:0}'
				. '#wpbody-content{padding-bottom:0}'
				. '#wpbody-content > .wrap, #wpbody-content > h1, #wpbody-content > .notice{display:none}'
				. '#wpfooter{display:none}'
			);
		}

		/**
		 * Everything the page reads.
		 *
		 * @return array
		 */
		private function get_config() {
			$user   = wp_get_current_user();
			$is_pro = function_exists( 'goodmeet_fs' ) && goodmeet_fs()->can_use_premium_code__premium_only();
			$count  = $this->meeting_count();

			return array(
				'firstName'        => trim( (string) $user->first_name ),
				'hasMeetings'      => $count > 0,
				'hasConnection'    => $this->has_connection(),
				'meetingCount'     => $count,
				'hasEmbed'         => $this->has_embed(),
				'connected'        => $this->has_connection() ? array( __( 'Google Meet', 'goodmeet' ) ) : array(),
				'isPro'            => $is_pro,
				'proCta'           => $this->pro_cta( $is_pro ),

				'setupDismissed'   => (bool) get_user_meta( get_current_user_id(), self::DISMISS_META, true ),
				'actions'          => $this->next_actions( $count ),
				'dismissNonce'     => wp_create_nonce( 'goodmeet_gs_dismiss' ),
				'ajaxUrl'          => admin_url( 'admin-ajax.php' ),

				'orbitUrl'         => '',

				'adminUrl'         => admin_url( 'admin.php' ),
				'createMeetingUrl' => admin_url( 'admin.php?page=goodmeet#/meeting/create' ),
				'meetingsUrl'      => admin_url( 'admin.php?page=goodmeet' ),
				'settingsUrl'      => admin_url( 'admin.php?page=goodmeet-settings' ),
				'integrationsUrl'  => admin_url( 'admin.php?page=goodmeet-integrations' ),
				'upgradeUrl'       => $this->upgrade_url(),

				'docsUrl'          => 'https://sovlix.com/docs/',
				'tutorialUrl'      => 'https://www.youtube.com/@Sovlix/',
				'communityUrl'     => 'https://www.facebook.com/groups/sovlixcommunity',
				'supportUrl'       => 'https://sovlix.com/support/',
			);
		}

		/**
		 * The upgrade button's state and wording.
		 *
		 * @param bool $is_pro Whether Pro is active.
		 * @return array
		 */
		private function pro_cta( $is_pro ) {
			return array(
				'state'   => $is_pro ? 'pro' : 'buy',
				'heading' => __( 'Unlock every feature', 'goodmeet' ),
				'label'   => __( 'Upgrade', 'goodmeet' ),
				'title'   => '',
				'url'     => $this->upgrade_url(),
			);
		}

		/**
		 * Where Upgrade goes. Freemius' own checkout when it is available.
		 *
		 * @return string
		 */
		private function upgrade_url() {
			if ( function_exists( 'goodmeet_fs' ) ) {
				return goodmeet_fs()->get_upgrade_url();
			}

			return 'https://sovlix.com/goodmeet-pricing/';
		}

		/**
		 * Whether a Google account is connected.
		 *
		 * The same literal comparison the admin makes: the option holds
		 * 'connected', an empty string, or an error marker, so a truthiness check
		 * would count a failed connection as a good one.
		 *
		 * @return bool
		 */
		private function has_connection() {
			return 'connected' === get_option( 'goodmeet_google_meet_account' );
		}

		/**
		 * How many meetings exist, in any status but trash.
		 *
		 * @return int
		 */
		private function meeting_count() {
			$counts = wp_count_posts( 'goodmeet_meeting' );

			if ( empty( $counts ) ) {
				return 0;
			}

			$total = 0;

			foreach ( array( 'publish', 'draft', 'pending', 'private' ) as $status ) {
				$total += isset( $counts->$status ) ? (int) $counts->$status : 0;
			}

			return $total;
		}

		/**
		 * Whether any published page shows a meeting.
		 *
		 * Looks for GoodMeet's block and shortcodes in post content, and for its
		 * Elementor widget in `_elementor_data`, which is where Elementor keeps
		 * widgets. MeetingHub searches post_content for the widget, which
		 * Elementor never writes there, so that half of its check cannot match.
		 *
		 * Cached for an hour and cleared on save_post.
		 *
		 * @return bool
		 */
		private function has_embed() {
			$cached = get_transient( self::EMBED_TRANSIENT );

			if ( false !== $cached ) {
				return 'yes' === $cached;
			}

			global $wpdb;

			$block     = '%' . $wpdb->esc_like( '<!-- wp:goodmeet/' ) . '%';
			$shortcode = '%' . $wpdb->esc_like( '[goodmeet-' ) . '%';
			$widget    = '%' . $wpdb->esc_like( '"widgetType":"goodmeet_' ) . '%';

			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- cached in a transient above.
			$found = $wpdb->get_var(
				$wpdb->prepare(
					"SELECT ID FROM {$wpdb->posts}
					WHERE post_status = 'publish'
					AND post_type NOT IN ( 'revision', 'goodmeet_meeting' )
					AND ( post_content LIKE %s OR post_content LIKE %s )
					LIMIT 1",
					$block,
					$shortcode
				)
			);

			if ( ! $found ) {
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- cached in a transient above.
				$found = $wpdb->get_var(
					$wpdb->prepare(
						"SELECT pm.post_id FROM {$wpdb->postmeta} pm
						INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id
						WHERE pm.meta_key = '_elementor_data'
						AND pm.meta_value LIKE %s
						AND p.post_status = 'publish'
						LIMIT 1",
						$widget
					)
				);
			}

			set_transient( self::EMBED_TRANSIENT, $found ? 'yes' : 'no', HOUR_IN_SECONDS );

			return ! empty( $found );
		}

		/**
		 * Drop the cached embed answer when content changes.
		 */
		public function forget_embed_cache() {
			delete_transient( self::EMBED_TRANSIENT );
		}

		/**
		 * "Worth doing next": suggestions read off this site.
		 *
		 * MeetingHub's list includes platform and password nudges built on its
		 * own stats module. GoodMeet has no such module and one platform, so the
		 * one suggestion kept is the one it can answer honestly: meetings exist
		 * but none of them is on a page yet.
		 *
		 * @param int $total Meeting count.
		 * @return array
		 */
		private function next_actions( $total ) {
			$actions = array();

			if ( $total > 0 && ! $this->has_embed() ) {
				$actions[] = array(
					'id'    => 'publish',
					'tone'  => 'do',
					'title' => 1 === $total
						? __( 'Your meeting is not on your site yet', 'goodmeet' )
						/* translators: %d: number of meetings. */
						: sprintf( __( '%d meetings, none of them on your site yet', 'goodmeet' ), $total ),
					'desc'  => __( 'Add the GoodMeet block, the Elementor widget or a shortcode to a page, and people can actually reach it.', 'goodmeet' ),
					'cta'   => __( 'See your meetings', 'goodmeet' ),
					'href'  => admin_url( 'admin.php?page=goodmeet' ),
					'plan'  => '',
				);
			}

			$dismissed = $this->dismissed_actions();

			return array_values(
				array_filter(
					$actions,
					function ( $action ) use ( $dismissed ) {
						return ! in_array( $action['id'], $dismissed, true );
					}
				)
			);
		}

		/**
		 * AJAX: dismiss the milestones panel or one suggestion.
		 */
		public function ajax_dismiss() {
			check_ajax_referer( 'goodmeet_gs_dismiss', 'nonce' );

			if ( ! current_user_can( 'manage_options' ) ) {
				wp_send_json_error( array( 'message' => 'forbidden' ), 403 );
			}

			$target = isset( $_POST['target'] ) ? sanitize_key( wp_unslash( $_POST['target'] ) ) : '';
			$user   = get_current_user_id();

			if ( 'setup' === $target ) {
				update_user_meta( $user, self::DISMISS_META, 1 );
				wp_send_json_success();
			}

			if ( 'action' === $target ) {
				$id = isset( $_POST['id'] ) ? sanitize_key( wp_unslash( $_POST['id'] ) ) : '';

				if ( '' === $id ) {
					wp_send_json_error( array( 'message' => 'missing id' ), 400 );
				}

				$dismissed = $this->dismissed_actions();

				if ( ! in_array( $id, $dismissed, true ) ) {
					$dismissed[] = $id;
					update_user_meta( $user, self::ACTIONS_META, $dismissed );
				}

				wp_send_json_success();
			}

			wp_send_json_error( array( 'message' => 'unknown target' ), 400 );
		}

		/**
		 * Ids of suggestions the current user dismissed.
		 *
		 * @return string[]
		 */
		private function dismissed_actions() {
			$stored = get_user_meta( get_current_user_id(), self::ACTIONS_META, true );

			return is_array( $stored ) ? array_values( array_filter( array_map( 'sanitize_key', $stored ) ) ) : array();
		}

		/**
		 * Set the Get Started menu row apart from the screens above it.
		 */
		public function enqueue_menu_accent_style() {
			$row   = 'li a[href$="admin.php?page=' . self::SLUG . '"]';
			$link  = "#adminmenu .wp-submenu {$row}";
			$light = ".admin-color-light #adminmenu .wp-submenu {$row}";

			$css = "
			{$link} {
				margin: 8px 0;
				padding-top: 10px;
				padding-bottom: 10px;
				border-top: 1px solid rgba( 255, 255, 255, 0.1 );
				border-bottom: 1px solid rgba( 255, 255, 255, 0.1 );
			}

			{$light} {
				border-top-color: rgba( 0, 0, 0, 0.1 );
				border-bottom-color: rgba( 0, 0, 0, 0.1 );
			}
			";

			wp_add_inline_style( 'admin-menu', $css );
		}
	}
}
