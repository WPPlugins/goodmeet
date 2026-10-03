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

$goodmeet_meeting_duration = get_post_meta( get_the_ID(), 'goodmeet_google_meeting_duration', true );
$goodmeet_join_link        = get_post_meta( get_the_ID(), 'goodmeet_google_join_link', true );
$goodmeet_meeting_id       = get_post_meta( get_the_ID(), 'goodmeet_google_meeting_id', true );

$goodmeet_schedule          = goodmeet_get_meeting_schedule( $goodmeet_meeting_id, $goodmeet_po_meeting_id, $goodmeet_options, $goodmeet_gmt_offset_val );
$goodmeet_is_schedule       = $goodmeet_schedule['is_schedule'];
$goodmeet_next_meeting_time = $goodmeet_schedule['next_meeting_time'];
$goodmeet_start_time        = $goodmeet_schedule['start_time'];
$goodmeet_gmt_offset_val    = $goodmeet_schedule['gmt_offset_val'];
$goodmeet_recurrence_data   = $goodmeet_schedule['recurrence_data'];
$goodmeet_recurrence_info   = $goodmeet_schedule['recurrence_info'];
$goodmeet_time_over         = 'end' !== $goodmeet_meeting_status && goodmeet_meeting_time_is_over( $goodmeet_schedule, (int) $goodmeet_meeting_duration );

if ( ! \SOVLIX\GOODMEET\Goodmeet_Meeting_Themes::shows_thumbnail() ) {
	$goodmeet_thumbnail_html = '';
}

$goodmeet_attendee_login = apply_filters( 'goodmeet_meeting_attendee_login_status', false, $goodmeet_login_status );

$goodmeet_enable_user_zone = isset( $goodmeet_options['display_time_user_zone'] ) ? $goodmeet_options['display_time_user_zone'] : '';

?>
<div class="goodmeet-wrapper goodmeet-wrapper-flex <?php echo esc_attr( \SOVLIX\GOODMEET\Goodmeet_Meeting_Themes::root_classes( 'classic' ) ); ?>" data-goodmeet-starttime="<?php echo esc_attr( $goodmeet_next_meeting_time ); ?>" data-goodmeet_timezone="<?php echo esc_attr( $goodmeet_options['meeting_timezone'] ); ?>" data-goodmeet-title="<?php echo esc_attr( $goodmeet_meeting_title ); ?>" data-goodmeet-permalilk="<?php echo esc_url( get_permalink( $goodmeet_po_meeting_id ) ); ?>" data-goodmeet-enable-user-zone="<?php echo esc_attr( $goodmeet_enable_user_zone ); ?>" >
	<div class="<?php echo ! $goodmeet_hide_sidebar ? 'goodmeet-meeting-col' : 'goodmeet-col-12'; ?> ">

	<?php /* The page had no heading: the title only appeared as "Topic" in the sidebar. */ ?>
	<h1 class="goodmeet-classic-title"><?php echo esc_html( get_the_title() ); ?></h1>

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

		<?php if ( $goodmeet_time_over ) { ?>
			<div class="meeting-not-started">
				<?php esc_html_e( 'This meeting has ended. Its scheduled time has passed.', 'goodmeet' ); ?>
			</div>
		<?php } else { ?>
		<div class="goodmeet-google-meet-join-links">
			<a class="goodmeet-google-meet-button goodmeet-google-meet-join" target="_blank" rel="noopener noreferrer" href="<?php echo esc_url( $goodmeet_join_link ); ?>"><?php esc_html_e( 'Join now', 'goodmeet' ); ?></a>
		</div>
		<?php } ?>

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
