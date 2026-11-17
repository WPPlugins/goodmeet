<?php //phpcs:ignore
/**
 * Main Plugin File
 *
 * The primary entry point for the goodmeet plugin.
 *
 * @package SOVLIX\GOODMEET
 */

namespace SOVLIX\GOODMEET;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Check if the main class already exists.
 *
 * @since 1.0.0
 */
if ( ! class_exists( 'Goodmeet_Boot' ) ) {
	/**
	 * Goodmeet Plugin Main Class
	 *
	 * Sets up and initializes the goodmeet plugin.
	 *
	 * @since 1.0.0
	 */
	class Goodmeet_Boot {
		/**
		 * Class constructor.
		 *
		 * Hooks into the 'plugins_loaded' action to initiate the plugin.
		 */
		private function __construct() {
			add_action( 'plugins_loaded', array( $this, 'init_plugin' ) );
		}

		/**
		 * Initialize a singleton instance of the plugin.
		 *
		 * @return Goodmeet_Boot An instance of the Goodmeet_Boot class.
		 * @since  1.0.0
		 */
		public static function init() {
			static $instance = false;

			if ( ! $instance ) {
				$instance = new self();
			}

			return $instance;
		}

		/**
		 * Initialize the goodmeet plugin.
		 *
		 * Initiates the necessary components for the plugin, such as Assets,
		 * and either the Admin or Frontend components based on the current context.
		 *
		 * @return void
		 * @since  1.0.0
		 */
		public function init_plugin() {

			// Initialize Ajax component for asynchronous actions.
			if ( defined( 'DOING_AJAX' ) && DOING_AJAX ) {
				new Goodmeet_Ajax();
			}

			new Goodmeet_Assets();
			new Classroom\Goodmeet_Classroom();

			if ( is_admin() ) {
				new Goodmeet_Admin();
				new Admin\Goodmeet_Upgrade_Notice();
				add_action( 'wp_ajax_goodmeet_dismiss_upgrade_notice', array( 'SOVLIX\GOODMEET\Admin\Goodmeet_Upgrade_Notice', 'handle_dismiss' ) );

				// The sovlix.com sale bar, from the calendar bundled in assets/campaigns.json.
				new Admin\Goodmeet_Campaign_Bar();
				// The same sale on the Upgrade page: its header, the prices in the table, the coupon at checkout.
				new Admin\Goodmeet_Sale_Pricing();
				add_action( 'wp_ajax_' . Admin\Goodmeet_Campaign_Bar::DISMISS_ACTION, array( 'SOVLIX\GOODMEET\Admin\Goodmeet_Campaign_Bar', 'handle_dismiss' ) );
			} else {
				new Goodmeet_Frontend();
			}

			new Goodmeet_Post_Types();
			new Goodmeet_Meeting_Themes();
			new Goodmeet_API();
			new Goodmeet_Shortcodes();
			new Goodmeet_Gutenberg();
			$goodmeet_meet = Googlemeet\Goodmeet_Meet::get_instance();

			// Get the list of active plugins.
			$active_plugins = get_option( 'active_plugins' );

			// Check if the Elementor plugin is active.
			if ( in_array( 'elementor/elementor.php', $active_plugins, true ) ) {
				new Elementor\Goodmeet_Elementor_Integrator();
			}
		}
	}

	// Kick-off the goodmeet plugin.
	Goodmeet_Boot::init();
}
