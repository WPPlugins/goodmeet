<?php
/**
 * Plugin Name:      GoodMeet
 * Description:      Google Meet Integration for WordPress.
 * Version:          2.2.10
 * Author:           Sovlix
 * Author URI:       https://sovlix.com/
 * License:          GPL-2.0+
 * License URI:      http://www.gnu.org/licenses/gpl-2.0.txt
 * Text Domain:      goodmeet
 * Requires at least: 5.3
 * Requires PHP:     8.1
 * Tested up to:     7.1
 *
 * @package SOVLIX\GOODMEET
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/vendor/autoload.php';

if ( ! function_exists( 'goodmeet_fs_pin_main_file' ) ) {
	/**
	 * Point Freemius at the file that is starting the SDK.
	 *
	 * Free and Pro share Freemius product 19165, and Freemius caches one main
	 * file for it: the first plugin that ever started the SDK. It only looks
	 * again when that file is gone, and with both installed it never is. Left
	 * alone, Pro's update was put in this plugin's slot and unzipped into
	 * goodmeet/, replacing free with a second copy of Pro. Pro defines the same
	 * function; whichever loads first is used.
	 *
	 * @param string $file Main file of the plugin running the SDK.
	 */
	function goodmeet_fs_pin_main_file( $file ) {
		if ( ! class_exists( 'FS_Options' ) || ! class_exists( 'FS_Storage' ) || ! defined( 'WP_FS__ACCOUNTS_OPTION_NAME' ) ) {
			return;
		}

		$path = plugin_basename( $file );

		// Not folder/file.php: plugin_basename() could not resolve it, so never write it.
		if ( 1 !== substr_count( $path, '/' ) ) {
			return;
		}

		// The product's entry in Freemius' id-to-file map. No entry yet means
		// Freemius finds the caller itself, which is this file.
		$accounts = FS_Options::instance( WP_FS__ACCOUNTS_OPTION_NAME, true );
		$map      = $accounts->get_option( 'id_slug_type_path_map', array() );

		if ( isset( $map[19165]['path'] ) && $path !== $map[19165]['path'] ) {
			$map[19165]['path'] = $path;
			$accounts->set_option( 'id_slug_type_path_map', $map, true );
		}

		// The copy in the product's own storage. Freemius trusts it for the
		// current request even when it disagrees with the map.
		$storage = FS_Storage::instance( 'plugin', 'goodmeet' );

		if ( isset( $storage->plugin_main_file->path ) && $path !== $storage->plugin_main_file->path ) {
			$main_file       = clone $storage->plugin_main_file;
			$main_file->path = $path;

			$storage->plugin_main_file = $main_file;
		}
	}
}

if ( ! function_exists( 'goodmeet_fs' ) ) {
	/**
	 * Create a helper function for easy SDK access.
	 *
	 * @return \Freemius
	 */
	function goodmeet_fs() {
		global $goodmeet_fs;

		if ( ! isset( $goodmeet_fs ) ) {
			// Activate multisite network integration.
			if ( ! defined( 'WP_FS__PRODUCT_19165_MULTISITE' ) ) {
				define( 'WP_FS__PRODUCT_19165_MULTISITE', true );
			}

			// Include Freemius SDK.
			require_once __DIR__ . '/vendor/freemius/wordpress-sdk/start.php';
			goodmeet_fs_pin_main_file( __FILE__ );
			add_filter( 'fs_playground_anonymous_mode_goodmeet', '__return_false' );

			$goodmeet_fs = fs_dynamic_init(
				array(
					'id'                  => '19165',
					'slug'                => 'goodmeet',
					'premium_slug'        => 'goodmeet-pro',
					'type'                => 'plugin',
					'public_key'          => 'pk_4312ea613fca6226920cec922c00d',
					'is_premium'          => false,
					// 'premium_suffix'      => 'Pro',
					// If your plugin is a serviceware, set this option to false.
					'has_premium_version' => true,
					'has_addons'          => false,
					'has_paid_plans'      => true,
					'is_org_compliant'    => true,
					'parallel_activation' => array(
						'enabled'                  => true,
						'premium_version_basename' => 'goodmeet-pro/goodmeet-pro.php',
					),
					'menu'                => array(
						'slug'       => 'goodmeet',
						// Where a new install lands: the post-activation redirect, run by Freemius
						// once its opt-in is resolved, so the Get Started submenu already exists.
						'first-path' => 'admin.php?page=goodmeet-get-started',
						'support'    => false,
						'contact'    => false,
						'network'    => true,
					),
					'is_live'             => true,
				)
			);

			/*
			 * Free started the SDK while Pro is active: free network-activated on
			 * a multisite where Pro is activated per site. Freemius moves Pro's
			 * updates to Pro's own row only inside wp-admin, so the cron update
			 * check put them in this plugin's slot.
			 */
			if ( $goodmeet_fs->is_premium() ) {
				$goodmeet_fs->set_basename( true, WP_PLUGIN_DIR . '/goodmeet-pro/goodmeet-pro.php' );
			}

			/*
			 * The Upgrade page, the opt-in and the licence screens show the
			 * current logo. Left alone, Freemius shows {slug}.png from its own
			 * vendor folder, which carried the logo from before the rebrand.
			 */
			$goodmeet_fs->add_filter(
				'plugin_icon',
				static function () {
					return __DIR__ . '/assets/img/icon-256.png';
				}
			);
		}

		return $goodmeet_fs;
	}

	// Init Freemius.
	goodmeet_fs();
	// Signal that SDK was initiated.
	do_action( 'goodmeet_fs_loaded' );
} elseif ( defined( 'GOODMEET_PRO_FILE' ) ) {
	/*
	 * Pro started the SDK. Pro 2.2.1 and older do not pin their own file, so
	 * pin it for them; it takes effect from the next request.
	 */
	goodmeet_fs_pin_main_file( GOODMEET_PRO_FILE );
}

if ( ! defined( 'GOODMEET_VERSION' ) ) {
	define( 'GOODMEET_VERSION', '2.2.10' );
	define( 'GOODMEET_FILE', __FILE__ );
	define( 'GOODMEET_PATH', dirname( GOODMEET_FILE ) );
	define( 'GOODMEET_INCLUDES', GOODMEET_PATH . '/includes' );
	define( 'GOODMEET_FRONTEND', GOODMEET_PATH . '/includes/Frontend' );
	define( 'GOODMEET_TEMPLATES', GOODMEET_PATH . '/templates' );
	define( 'GOODMEET_URL', plugin_dir_url( GOODMEET_FILE ) );
	define( 'GOODMEET_ASSETS', GOODMEET_URL . 'assets' );
	define( 'GOODMEET_CSS_DIR', GOODMEET_URL . 'assets/css/' );
	define( 'GOODMEET_BUILD_CSS_DIR', GOODMEET_URL . 'assets/dist/' );
	define( 'GOODMEET_JS_DIR', GOODMEET_URL . 'assets/dist/' );

	// Load plugin base file.
	include_once GOODMEET_INCLUDES . '/goodmeet-plugin.php';
}
