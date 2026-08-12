<?php
/**
 * Goodmeet Google meet single Template
 *
 * Description: This template displays google meeting join links for a specific post.
 *
 * @package goodmeet
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Get the current gmdate and time.
$goodmeet_is_schedule       = false;
$goodmeet_next_meeting_time = '';

$goodmeet_start_time       = '';
$goodmeet_meeting_duration = get_post_meta( get_the_ID(), 'goodmeet_google_meeting_duration', true );
$goodmeet_join_link        = get_post_meta( get_the_ID(), 'goodmeet_google_join_link', true );
$goodmeet_meeting_id       = get_post_meta( get_the_ID(), 'goodmeet_google_meeting_id', true );

/**
 * Filters the resolved recurrence schedule for a meeting.
 *
 * Shared hook with Goodmeet_Shortcodes.php's shortcode-render variant.
 *
 * @param array $recurrence { recurrence_data, recurrence_info }
 * @param int   $goodmeet_meeting_id    Google Meet event ID meta value.
 * @param int   $goodmeet_po_meeting_id Meeting post ID.
 * @param array $goodmeet_options       Unserialized meeting settings.
 */
$goodmeet_recurrence = apply_filters(
	'goodmeet_meeting_recurrence_schedule',
	array(
		'recurrence_data' => null,
		'recurrence_info' => '',
	),
	$goodmeet_meeting_id,
	$goodmeet_po_meeting_id,
	$goodmeet_options
);

$goodmeet_recurrence_data = $goodmeet_recurrence['recurrence_data'];
$goodmeet_recurrence_info = $goodmeet_recurrence['recurrence_info'];

if ( ! empty( $goodmeet_options['enable_recurring_meeting'] ) && ! empty( $goodmeet_recurrence_data ) && ! empty( $goodmeet_recurrence_data['next_occurrence'] ) ) {
	$goodmeet_datetime = new \DateTime( $goodmeet_recurrence_data['next_occurrence'] );
	// Get the timestamp with correct timezone handling.
	$goodmeet_start_time        = $goodmeet_datetime->format( 'Y-m-d\TH:i:s.v\Z' );
	$goodmeet_next_meeting_time = $goodmeet_recurrence_data['next_occurrence'];
	$goodmeet_gmt_offset_val    = $goodmeet_recurrence_data['recurring_gmt_offset_val'];
} else {
	$goodmeet_start_time = gmdate( 'Y-m-d\TH:i:s.v\Z', strtotime( $goodmeet_options['startDateTime'] ) + $goodmeet_gmt_offset_val );

	if ( ( strtotime( gmdate( 'Y-m-d H:i:s' ) ) + $goodmeet_gmt_offset_val ) - strtotime( $goodmeet_start_time ) <= 0 ) {
		$goodmeet_next_meeting_time = gmdate( 'Y-m-d\TH:i:s.v\Z', strtotime( $goodmeet_start_time ) - $goodmeet_gmt_offset_val );
		$goodmeet_is_schedule       = true;
	} else {
		$goodmeet_next_meeting_time = gmdate( 'Y-m-d\TH:i:s.v\Z', strtotime( $goodmeet_start_time ) );
	}
}

$goodmeet_attendee_login = apply_filters( 'goodmeet_meeting_attendee_login_status', false, $goodmeet_login_status );

$goodmeet_enable_user_zone = isset( $goodmeet_options['display_time_user_zone'] ) ? $goodmeet_options['display_time_user_zone'] : '';

?>
<div class="goodmeet-wrapper goodmeet-wrapper-flex" data-goodmeet-starttime="<?php echo esc_attr( $goodmeet_next_meeting_time ); ?>" data-goodmeet_timezone="<?php echo esc_attr( $goodmeet_options['meeting_timezone'] ); ?>" data-goodmeet-title="<?php echo esc_attr( $goodmeet_meeting_title ); ?>" data-goodmeet-permalilk="<?php echo esc_url( get_permalink( $goodmeet_po_meeting_id ) ); ?>" data-goodmeet-enable-user-zone="<?php echo esc_attr( $goodmeet_enable_user_zone ); ?>" >
	<div class="<?php echo ! $goodmeet_hide_sidebar ? 'goodmeet-meeting-col' : 'goodmeet-col-12'; ?> ">

	<?php if ( 'end' !== $goodmeet_meeting_status ) { ?>
		<?php if ( ( $goodmeet_should_register && $goodmeet_attendee_login ) || current_user_can( 'manage_options' ) || ! $goodmeet_should_register ) { ?>

			<?php
			if ( ! empty( $goodmeet_thumbnail_html ) ) {
				?>
					<div class="meeting-thumbnail">
						<?php echo wp_kses_post( $goodmeet_thumbnail_html ); ?>
					</div>
				<?php
			}
			?>

			<?php
			if ( ! empty( $goodmeet_meeting_description ) ) {
				?>
					<div class="meeting-details">
						<?php echo wp_kses_post( $goodmeet_meeting_description ); ?>
					</div>
				<?php
			}
			?>

		<div class="goodmeet-google-meet-join-links">
			<a class="goodmeet-google-meet-button goodmeet-google-meet-join" target="_blank" href="<?php echo esc_url( $goodmeet_join_link ); ?>" title="JOIN NOW"><?php esc_html_e( 'JOIN NOW', 'goodmeet' ); ?></a>
		</div>

			<?php
		} else {
			/**
			 * Fires to render the meeting registration form.
			 *
			 * Shared hook with Goodmeet_Shortcodes.php's shortcode-render variant.
			 *
			 * @param int    $goodmeet_po_meeting_id      Meeting post ID.
			 * @param array  $goodmeet_options            Unserialized meeting settings.
			 * @param string $goodmeet_login_status       Resolved login-status cookie value.
			 * @param mixed  $goodmeet_meeting_as_product Product-link meta value.
			 */
			do_action( 'goodmeet_render_meeting_registration_form', $goodmeet_po_meeting_id, $goodmeet_options, $goodmeet_login_status, $goodmeet_meeting_as_product );
		}
		?>
	<?php } else { ?>
				<div class="meeting-not-started">
					<?php esc_html_e( 'The meeting has ended by the host.', 'goodmeet' ); ?>
				</div>
			<?php } ?>
	</div>

	<?php
	if ( ! $goodmeet_hide_sidebar ) {
		require_once GOODMEET_INCLUDES . '/Templates/sidebars/goodmeet-google-meet-sidebar.php';
	}
	?>

</div>
