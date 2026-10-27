<?php //phpcs:ignore
/**
 * File: Goodmeet_Menu.php
 *
 * The Goodmeet_Menu class defines the admin menu for the goodmeet plugin,
 * including settings and sections, with proper sanitation and rendering.
 *
 * @package SOVLIX\GOODMEET
 * @since   1.0.0
 */

namespace SOVLIX\GOODMEET\Admin;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Goodmeet_Menu' ) ) {
	/**
	 * Goodmeet_Menu
	 *
	 * Admin Goodmeet_Menu class for the goodmeet plugin.
	 *
	 * @since 1.0.0
	 */
	class Goodmeet_Menu {

		/**
		 * Goodmeet_Menu constructor.
		 * Initializes the admin menu by adding action hooks.
		 */
		public function __construct() {
			add_action( 'admin_menu', array( $this, 'add_goodmeet_admin_menu' ) );
			add_action( 'init', array( $this, 'redirect_legacy_slug' ) );
		}

		/**
		 * Add goodmeet menu to the admin section.
		 */
		public function add_goodmeet_admin_menu() {
			$parent_slug = 'goodmeet';

			add_menu_page(
				__( 'GoodMeet', 'goodmeet' ),
				__( 'GoodMeet', 'goodmeet' ),
				'manage_options',
				$parent_slug,
				array( $this, 'goodmeet_page_content' ),
				//phpcs:ignore
				'data:image/svg+xml;base64,' . base64_encode(
					'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="20" height="20"><g transform="translate(100 100) scale(1.2) translate(-99.5 -100)"><path fill="black" fill-rule="evenodd" d="M50 52H106A28 28 0 0 1 134 80V120A28 28 0 0 1 106 148H50A28 28 0 0 1 22 120V80A28 28 0 0 1 50 52ZM63 70H89A15 15 0 0 1 104 85V115A15 15 0 0 1 89 130H63A15 15 0 0 1 48 115V85A15 15 0 0 1 63 70Z"/><path fill="black" d="M133 92A5 5 0 0 1 135.46 87.69L169.46 67.69A5 5 0 0 1 177 72V128A5 5 0 0 1 169.46 132.31L135.46 112.31A5 5 0 0 1 133 108Z"/></g></svg>'
				),
				40
			);

			// Add All Meetings Submenu.
			add_submenu_page(
				$parent_slug,
				__( 'All Meetings', 'goodmeet' ),
				__( 'All Meetings', 'goodmeet' ),
				'manage_options',
				$parent_slug,
				array( $this, 'goodmeet_page_content' )
			);

			// Add Settings Submenu.
			add_submenu_page(
				$parent_slug,
				__( 'Settings', 'goodmeet' ),
				__( 'Settings', 'goodmeet' ),
				'manage_options',
				'goodmeet-settings',
				array( $this, 'settings_page_content' )
			);

			// Frontend Meetings, after Settings and above Integrations, as in MeetingHub.
			add_submenu_page(
				$parent_slug,
				__( 'Frontend Meetings', 'goodmeet' ),
				__( 'Frontend Meetings', 'goodmeet' ),
				'manage_options',
				'goodmeet-frontend-meetings',
				array( $this, 'frontend_meetings_page_content' )
			);

			// Only while Classroom is switched on (Integrations).
			if ( \SOVLIX\GOODMEET\Classroom\Goodmeet_Classroom::is_enabled() ) {
				add_submenu_page(
					$parent_slug,
					__( 'Google Classroom', 'goodmeet' ),
					__( 'Classroom', 'goodmeet' ),
					'manage_options',
					'goodmeet-classroom',
					array( $this, 'classroom_page_content' )
				);
			}

			add_submenu_page(
				$parent_slug,
				__( 'Integrations', 'goodmeet' ),
				__( 'Integrations', 'goodmeet' ),
				'manage_options',
				'goodmeet-integrations',
				array( $this, 'integrations_page_content' )
			);

			// Get Started, last, set apart by Goodmeet_Get_Started::enqueue_menu_accent_style().
			add_submenu_page(
				$parent_slug,
				__( 'Get Started', 'goodmeet' ),
				__( 'Get Started', 'goodmeet' ),
				'manage_options',
				'goodmeet-get-started',
				array( Goodmeet_Get_Started::class, 'render' )
			);
		}


		/**
		 * Render the goodmeet page content.
		 */
		public function goodmeet_page_content() {
			?>
				<div id="goodmeet_admin_dasboard" class="goodmeet-admin-dasboard-bg">
				</div>
			<?php
		}

		/**
		 * Render the Google Classroom page content.
		 */
		public function classroom_page_content() {
			?>
				<div id="goodmeet_classroom" class="goodmeet-admin-dasboard-bg">
				</div>
			<?php
		}

		/**
		 * Render the Settings page content.
		 */
		public function settings_page_content() {
			?>
				<div id="goodmeet_admin_settings" class="goodmeet-admin-dasboard-bg">
				</div>
			<?php
		}


		/**
		 * Send retired admin slugs to the screen that replaced them.
		 *
		 * Add-ons held two switches: Frontend Meetings, which is now a screen of
		 * its own, and Multivendor, which is now a card on Integrations. Old
		 * bookmarks and links in support replies still point at the old slug.
		 *
		 * A 302 rather than a 301, so the browser does not cache the mapping and
		 * the slug can be reused later.
		 */
		public function redirect_legacy_slug() {
			if ( ! is_admin() || wp_doing_ajax() ) {
				return;
			}

			$retired = array(
				'goodmeet-addons' => 'goodmeet-frontend-meetings',
			);

			// Classroom switched off: its screen is gone, the switch lives on Integrations.
			if ( ! \SOVLIX\GOODMEET\Classroom\Goodmeet_Classroom::is_enabled() ) {
				$retired['goodmeet-classroom'] = 'goodmeet-integrations';
			}

			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only page-slug check, no state change.
			$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';

			if ( ! isset( $retired[ $page ] ) || ! current_user_can( 'manage_options' ) ) {
				return;
			}

			wp_safe_redirect( admin_url( 'admin.php?page=' . $retired[ $page ] ), 302 );
			exit;
		}

		/**
		 * Render the Frontend Meetings page content.
		 */
		public function frontend_meetings_page_content() {
			?>
				<div id="goodmeet_frontend_meetings" class="goodmeet-admin-dasboard-bg">
				</div>
			<?php
		}

		/**
		 * Render the Integrations page content.
		 */
		public function integrations_page_content() {
			?>
				<div id="goodmeet_integrations" class="goodmeet-admin-dasboard-bg">
				</div>
			<?php
		}
	}
}


