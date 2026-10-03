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
					'<svg width="101" height="84" viewBox="0 0 101 84" fill="none" xmlns="http://www.w3.org/2000/svg">
					<path d="M17.464 24.688C17.576 24.688 17.688 24.688 17.804 24.688C18.179 24.688 18.553 24.688 18.928 24.689C19.197 24.689 19.466 24.689 19.735 24.689C20.314 24.689 20.893 24.689 21.472 24.689C22.309 24.69 23.145 24.691 23.982 24.691C25.34 24.691 26.698 24.692 28.056 24.692C29.374 24.693 30.693 24.694 32.012 24.695C32.093 24.695 32.174 24.695 32.258 24.695C32.666 24.695 33.074 24.695 33.482 24.695C36.865 24.696 40.248 24.698 43.631 24.7C43.748 24.933 43.746 25.074 43.75 25.333C43.752 25.423 43.754 25.513 43.755 25.606C43.757 25.753 43.757 25.753 43.76 25.903C43.761 26.005 43.763 26.106 43.765 26.211C43.771 26.539 43.776 26.866 43.781 27.194C43.809 28.982 43.809 28.982 43.878 30.77C43.882 30.846 43.885 30.922 43.889 31C43.915 31.478 43.974 31.935 44.091 32.399C44.139 32.636 44.134 32.859 44.131 33.1C44.045 33.1 44.045 33.1 43.957 33.101C40.552 33.111 37.146 33.122 33.741 33.133C33.333 33.135 32.924 33.136 32.516 33.137C32.434 33.138 32.353 33.138 32.269 33.138C30.951 33.142 29.632 33.147 28.314 33.15C26.962 33.155 25.61 33.159 24.258 33.164C23.424 33.167 22.589 33.169 21.754 33.172C21.182 33.173 20.611 33.175 20.039 33.177C19.709 33.179 19.378 33.18 19.048 33.18C18.691 33.181 18.333 33.183 17.976 33.184C17.818 33.184 17.818 33.184 17.656 33.185C17.514 33.185 17.514 33.185 17.368 33.186C17.286 33.186 17.203 33.187 17.118 33.187C16.93 33.18 16.93 33.18 16.831 33.3C16.822 33.519 16.819 33.738 16.819 33.957C16.819 34.062 16.819 34.062 16.819 34.169C16.818 34.406 16.819 34.643 16.819 34.88C16.819 35.05 16.819 35.221 16.819 35.391C16.819 35.862 16.819 36.333 16.82 36.803C16.82 37.31 16.82 37.817 16.82 38.323C16.82 39.202 16.82 40.081 16.821 40.959C16.822 42.23 16.822 43.5 16.822 44.77C16.822 46.831 16.823 48.892 16.824 50.953C16.825 52.955 16.825 54.958 16.826 56.96C16.826 57.084 16.826 57.207 16.826 57.334C16.826 57.953 16.826 58.571 16.826 59.19C16.827 64.327 16.829 69.463 16.831 74.6C22.969 74.65 22.969 74.65 29.231 74.7C29.231 74.007 29.231 73.314 29.231 72.6C29.63 69.501 31.149 66.589 33.644 64.65C35.059 63.632 36.596 62.893 38.288 62.481C38.356 62.465 38.425 62.448 38.495 62.431C39.418 62.218 40.341 62.185 41.284 62.185C41.45 62.185 41.45 62.185 41.62 62.184C41.983 62.184 42.347 62.183 42.71 62.183C42.965 62.183 43.22 62.183 43.475 62.182C44.008 62.182 44.542 62.181 45.075 62.181C45.687 62.182 46.3 62.181 46.912 62.179C47.506 62.177 48.1 62.177 48.693 62.177C48.944 62.177 49.194 62.177 49.445 62.176C51.276 62.171 52.976 62.216 54.731 62.8C54.837 62.835 54.943 62.87 55.051 62.905C57.883 63.916 60.176 66.063 61.464 68.775C62.33 70.701 62.534 72.459 62.631 74.6C69.462 74.633 76.293 74.666 83.331 74.7C83.326 72.454 83.32 70.207 83.314 67.893C83.311 66.473 83.309 65.053 83.307 63.634C83.306 62.888 83.305 62.143 83.304 61.397C83.304 61.304 83.304 61.211 83.304 61.114C83.301 59.605 83.297 58.096 83.293 56.586C83.288 55.038 83.285 53.489 83.284 51.941C83.284 50.985 83.281 50.029 83.277 49.073C83.275 48.418 83.274 47.763 83.275 47.108C83.275 46.73 83.274 46.352 83.272 45.974C83.269 45.564 83.27 45.154 83.271 44.745C83.27 44.625 83.268 44.505 83.267 44.381C83.275 43.487 83.275 43.487 83.571 43.179C83.814 43.012 84.001 42.909 84.283 42.83C84.411 42.792 84.411 42.792 84.541 42.753C84.63 42.727 84.72 42.702 84.813 42.675C86.195 42.245 87.344 41.588 88.476 40.695C88.971 40.317 88.971 40.317 89.231 40.2C89.586 40.311 89.867 40.477 90.167 40.693C90.246 40.75 90.324 40.807 90.405 40.865C90.527 40.954 90.527 40.954 90.65 41.044C90.773 41.132 90.773 41.132 90.898 41.221C91.506 41.662 91.506 41.662 91.731 42C91.757 42.246 91.757 42.246 91.758 42.546C91.758 42.66 91.759 42.774 91.76 42.892C91.76 43.018 91.759 43.144 91.759 43.274C91.76 43.408 91.76 43.543 91.761 43.678C91.763 44.049 91.763 44.42 91.763 44.791C91.763 45.191 91.765 45.591 91.766 45.99C91.769 46.683 91.77 47.376 91.771 48.069C91.773 49.071 91.775 50.073 91.778 51.075C91.782 52.7 91.786 54.326 91.789 55.951C91.792 57.53 91.796 59.109 91.8 60.688C91.8 60.786 91.8 60.883 91.8 60.983C91.802 61.471 91.803 61.959 91.804 62.447C91.814 66.498 91.823 70.549 91.831 74.6C91.886 74.601 91.941 74.602 91.997 74.602C92.568 74.611 93.139 74.621 93.71 74.632C93.923 74.636 94.136 74.639 94.348 74.642C94.655 74.647 94.962 74.653 95.269 74.659C95.363 74.66 95.457 74.661 95.555 74.662C96.761 74.689 97.916 75.05 98.826 75.864C99.687 76.827 100.115 77.908 100.09 79.203C100.023 80.347 99.616 81.253 98.813 82.065C97.661 83.026 96.421 83.13 94.987 83.126C94.828 83.126 94.67 83.126 94.511 83.127C94.074 83.128 93.636 83.127 93.199 83.127C92.724 83.127 92.249 83.127 91.773 83.128C90.94 83.129 90.106 83.129 89.273 83.129C88.034 83.129 86.794 83.13 85.555 83.131C83.213 83.133 80.871 83.133 78.529 83.133C76.721 83.134 74.912 83.134 73.104 83.135C72.583 83.135 72.063 83.135 71.543 83.135C71.413 83.135 71.284 83.135 71.151 83.135C67.512 83.136 63.873 83.137 60.234 83.137C60.096 83.137 59.957 83.137 59.818 83.137C59.192 83.137 58.567 83.137 57.941 83.137C57.662 83.137 57.383 83.137 57.104 83.137C56.964 83.137 56.824 83.137 56.684 83.137C52.268 83.137 47.851 83.138 43.434 83.141C42.321 83.142 41.208 83.143 40.096 83.143C39.993 83.143 39.993 83.143 39.888 83.143C37.776 83.145 35.664 83.145 33.552 83.146C33.452 83.146 33.452 83.146 33.351 83.146C31.83 83.146 30.309 83.146 28.787 83.146C28.267 83.146 27.747 83.146 27.226 83.146C27.034 83.146 27.034 83.146 26.838 83.146C24.774 83.146 22.711 83.147 20.647 83.149C18.574 83.15 16.5 83.151 14.427 83.149C13.195 83.149 11.962 83.149 10.73 83.151C9.907 83.152 9.084 83.152 8.261 83.15C7.792 83.15 7.324 83.149 6.855 83.151C6.428 83.153 6.001 83.152 5.574 83.15C5.42 83.15 5.267 83.15 5.114 83.151C3.706 83.161 2.448 82.909 1.331 82C0.503 81.171 0.027 80.167 0 78.994C0.011 77.942 0.4 77.125 1.031 76.3C1.104 76.201 1.177 76.102 1.252 76C1.55 75.647 1.899 75.469 2.313 75.275C2.38 75.241 2.447 75.207 2.517 75.173C3.333 74.776 4.074 74.67 4.972 74.68C5.117 74.681 5.117 74.681 5.265 74.681C5.57 74.682 5.876 74.685 6.181 74.688C6.39 74.689 6.598 74.689 6.806 74.69C7.315 74.692 7.823 74.696 8.331 74.7C8.331 74.567 8.331 74.567 8.331 74.432C8.327 69.191 8.323 63.95 8.321 58.71C8.321 58.08 8.321 57.451 8.32 56.822C8.32 56.696 8.32 56.571 8.32 56.442C8.319 54.414 8.318 52.385 8.316 50.357C8.314 48.275 8.313 46.194 8.313 44.112C8.312 42.828 8.311 41.544 8.31 40.26C8.309 39.379 8.308 38.498 8.309 37.617C8.309 37.109 8.309 36.601 8.308 36.093C8.307 35.627 8.307 35.162 8.307 34.696C8.307 34.528 8.307 34.36 8.306 34.192C8.297 31.463 9.051 29.08 10.95 27.069C12.737 25.39 15.061 24.681 17.464 24.688Z" fill="white"/>
					<path d="M51.0304 43.1C52.6084 44.41 53.7454 46.279 54.1304 48.3C54.1734 48.792 54.1784 49.281 54.1744 49.775C54.1734 49.841 54.1734 49.908 54.1734 49.976C54.1554 52.334 53.2754 54.287 51.6034 55.941C50.5104 56.974 49.2684 57.515 47.8304 57.9C47.7404 57.927 47.7404 57.927 47.6494 57.954C46.1444 58.271 44.2194 58.134 42.8304 57.5C42.7634 57.471 42.6974 57.442 42.6284 57.412C41.6844 56.999 40.8914 56.504 40.1304 55.8C40.0444 55.724 39.9584 55.648 39.8694 55.57C38.4894 54.29 37.5884 52.239 37.5094 50.362C37.4464 48.056 38.2144 45.84 39.7464 44.091C42.7614 40.917 47.5074 40.538 51.0304 43.1Z" fill="white"/>
					<path d="M76.2162 10.9318V18.1947L86.0078 10.2967V3.28181C86.0078 1.74487 84.7521 0.5 83.2051 0.5H61.9916L61.9727 10.9318H76.2162Z" fill="white"/>
					<path d="M76.2153 25.4604H61.9483L61.9316 35.2733H83.2045C84.7538 35.2733 86.0072 34.0284 86.0072 32.4915V26.1582L76.2153 18.1975V25.4604Z" fill="white"/>
					<path d="M61.9913 0.5L52.1309 10.9318H61.9747L61.9913 0.5Z" fill="white"/>
					<path d="M52.1309 25.46V32.491C52.1309 34.028 53.4031 35.2729 54.9738 35.2729H61.9322L61.9486 25.46H52.1309Z" fill="white"/>
					<path d="M61.9747 10.9316H52.1309V25.4597H61.9486L61.9747 10.9316Z" fill="white"/>
					<path d="M94.617 30.0177V6.14053C94.0649 2.97158 90.5893 6.60417 90.5893 6.60417L86.0098 10.297V26.1556L92.5652 31.4851C94.9321 31.7957 94.617 30.0177 94.617 30.0177Z" fill="white"/>
					</svg>
				'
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


