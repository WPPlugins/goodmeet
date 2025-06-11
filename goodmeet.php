<?php
/**
 * Plugin Name:      GoodMeet
 * Description:      Google Meet Integration for WordPress.
 * Version:          1.0.0
 * Author:           Sovlix
 * Author URI:       https://sovlix.com/
 * License:          GPL-2.0+
 * License URI:      http://www.gnu.org/licenses/gpl-2.0.txt
 * Text Domain:      goodmeet
 * Requires at least: 5.0
 * Tested up to:     6.8
 *
 * @package SOVLIX\GOODMEET
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/vendor/autoload.php';

if ( ! defined( 'GOODMEET_VERSION' ) ) {
	define( 'GOODMEET_VERSION', '1.0.0' );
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
