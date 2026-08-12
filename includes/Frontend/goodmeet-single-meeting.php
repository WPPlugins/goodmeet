<?php
/**
 * Template Name: goodmeet Template
 *
 * This template is used to display the goodmeet content.
 *
 * @package Meeting_Hub
 * @since 1.0.0
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$goodmeet_serialize_options    = get_post_meta( get_the_ID(), 'goodmeet__meeting_settings', true );
$goodmeet_meeting_description  = get_post_meta( get_the_ID(), 'meeting_description', true );
$goodmeet_integration_settings = get_option( 'goodmeet_integration_settings', true );
$goodmeet_options              = maybe_unserialize( $goodmeet_serialize_options );
$goodmeet_hide_header_footer   = isset( $goodmeet_options['hide_header_footer'] ) ? $goodmeet_options['hide_header_footer'] : false;
$goodmeet_thumbnail_html       = get_the_post_thumbnail( get_the_ID() );
$goodmeet_is_header            = true;

// Access control gate (Pro feature; defaults to public for free / unset).
$goodmeet_visibility_check = goodmeet_check_meeting_visibility( get_the_ID(), get_current_user_id() );

if ( ! $goodmeet_visibility_check['allowed'] ) {
	if ( ! $goodmeet_hide_header_footer ) {
		if ( file_exists( get_template_directory() . '/header.php' ) ) {
			get_header();
		} else {
			wp_head();
		}
	} else {
		wp_head();
	}

	include GOODMEET_INCLUDES . '/Templates/goodmeet-access-denied.php';

	if ( ! $goodmeet_hide_header_footer ) {
		if ( file_exists( get_template_directory() . '/footer.php' ) ) {
			get_footer();
		} else {
			wp_footer();
		}
	} else {
		wp_footer();
	}
	return;
}

// Remove header and footer if needed.
if ( ! $goodmeet_hide_header_footer ) {
	if ( file_exists( get_template_directory() . '/header.php' ) ) {
		get_header();
	} else {
		wp_head();
	}
} else {
	wp_head();
}


// User name.
$goodmeet_user_id           = get_current_user_id();
$goodmeet_current_user_data = get_userdata( $goodmeet_user_id );
$goodmeet_current_user_name = $goodmeet_current_user_data ? $goodmeet_current_user_data->display_name : '';

$goodmeet_meeting_status       = get_post_meta( get_the_ID(), 'goodmeet_meeting_status', true );
$goodmeet_meeting_start_status = get_post_meta( get_the_ID(), 'goodmeet_meeting_start_status', true );
$goodmeet_hide_sidebar         = isset( $goodmeet_options['hide_sidebar'] ) ? $goodmeet_options['hide_sidebar'] : false;
$goodmeet_time_zone            = $goodmeet_options['meeting_timezone'];

$goodmeet_gmt_array          = goodmeet_get_gmt_offset( $goodmeet_options['meeting_timezone'] );
$goodmeet_gmt_offset_val     = $goodmeet_gmt_array['gmt_offset_val'];
$goodmeet_gmt_offset         = $goodmeet_gmt_array['gmt_offset'];
$goodmeet_po_meeting_id      = $post->ID;

$goodmeet_meeting_title = get_the_title();

/**
 * Filters registration-gate data (login status, product link, should_register flag).
 *
 * Free default: registration gate is inert (should_register stays false).
 * goodmeet-pro supplies real cookie/product-meta-derived values. Shared hook
 * with the shortcode-render variant in Goodmeet_Shortcodes.php.
 *
 * @param array $gate { login_status, meeting_as_product, product_id, should_register }
 * @param int   $goodmeet_po_meeting_id Meeting post ID.
 * @param array $goodmeet_options       Unserialized meeting settings.
 */
$goodmeet_registration_gate = apply_filters(
	'goodmeet_meeting_registration_gate_data',
	array(
		'login_status'       => '',
		'meeting_as_product' => '',
		'product_id'         => '',
		'should_register'    => false,
	),
	$goodmeet_po_meeting_id,
	$goodmeet_options
);

$goodmeet_login_status       = $goodmeet_registration_gate['login_status'];
$goodmeet_meeting_as_product = $goodmeet_registration_gate['meeting_as_product'];
$goodmeet_product_id         = $goodmeet_registration_gate['product_id'];
$goodmeet_should_register    = $goodmeet_registration_gate['should_register'];
$goodmeet_attendee_login     = apply_filters( 'goodmeet_meeting_attendee_login_status', false, $goodmeet_login_status );

require_once GOODMEET_INCLUDES . '/Templates/goodmeet-google-meet-singal-meeting.php';

// Add footer only if not hidden.
if ( ! $goodmeet_hide_header_footer ) {
	if ( file_exists( get_template_directory() . '/footer.php' ) ) {
		get_footer();
	} else {
		wp_footer();
	}
} else {
	wp_footer();
}
