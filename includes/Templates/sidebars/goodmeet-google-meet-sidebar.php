<?php
/**
 * Goodmeet google meet single Template sidebar
 *
 * @package goodmeet
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

?>

<div class="goodmeet-sidebar-col">
	<div class="goodmeet-sidebar">
		<div class="goodmeet-single-widget goodmeet-single-widget-countdown">
			<h4 class="goodmeet-widget-title"><?php esc_html_e( 'Time to go', 'goodmeet' ); ?></h4>
			<div class="goodmeet-widget-inner">

					<?php if ( ! empty( $goodmeet_time_over ) ) { ?>
						<span class="goodmeet-countdown-wrapper">
							<span class="goodmeet-countdown-value"><?php esc_html_e( 'Meeting is finished', 'goodmeet' ); ?></span>
							<span class="goodmeet-countdown-label"><?php esc_html_e( 'Its scheduled time has passed.', 'goodmeet' ); ?></span>
						</span>
					<?php } elseif ( 'end' !== $goodmeet_meeting_status ) { ?>
						<?php if ( $goodmeet_is_schedule ) { ?>
							<div class="goodmeet-start_time" data-meeting-start-time="<?php echo esc_attr( $goodmeet_next_meeting_time ); ?>" data-meeting-time-offset="<?php echo esc_attr( $goodmeet_gmt_offset_val ); ?>" > </div>
							<?php } else { ?>
								<span class="goodmeet-countdown-wrapper">
									<span class="goodmeet-countdown-value"><?php esc_html_e( 'Meeting is running', 'goodmeet' ); ?></span>
									<span class="goodmeet-countdown-label"><?php esc_html_e( 'The meeting is started and running', 'goodmeet' ); ?></span>
								</span>
							<?php } ?>
					<?php } else { ?>
						<span class="goodmeet-countdown-wrapper">
							<span class="goodmeet-countdown-value"><?php esc_html_e( 'Meeting is finished', 'goodmeet' ); ?></span>
							<span class="goodmeet-countdown-label"><?php esc_html_e( 'This meeting has been ended by the host.', 'goodmeet' ); ?></span>
						</span>
					<?php } ?>
			</div>
		</div>

		<?php if ( current_user_can( 'manage_options' ) && empty( $goodmeet_time_over ) ) { ?>
			<div class="goodmeet-single-widget goodmeet-single-widget-host-actions">
				<div class="goodmeet-widget-inner">
					<?php if ( 'end' !== $goodmeet_meeting_status ) { ?>
					<button  class="goodmeet-meeting-status" data-meeting-status="end" data-post-id="<?php echo esc_attr( $post->ID ); ?>" data-meeting-id="<?php echo esc_attr( $goodmeet_meeting_id ); ?>"><?php esc_html_e( 'End meeting?', 'goodmeet' ); ?>
					</button>
				<?php } else { ?>
					<button  class="goodmeet-meeting-status" data-meeting-status="resume" data-post-id="<?php echo esc_attr( $post->ID ); ?>" data-meeting-id="<?php echo esc_attr( $goodmeet_meeting_id ); ?>"><?php esc_html_e( 'Reopen meeting?', 'goodmeet' ); ?>
					</button>
				<?php } ?>
					<p><?php esc_html_e( 'You are seeing this because you are the author of this meeting', 'goodmeet' ); ?></p>
				</div>
			</div>
		<?php } ?>

		<div class="goodmeet-single-widget goodmeet-single-widget-detail">
			<h4 class="goodmeet-widget-title"><?php esc_html_e( 'Details', 'goodmeet' ); ?></h4>
			<div class="goodmeet-widget-inner">
				<dl>
					<dt><?php esc_html_e( 'Topic:', 'goodmeet' ); ?></dt>
					<dd><?php echo esc_html( get_the_title() ); ?></dd>
					<dt><?php esc_html_e( 'Hosted By:', 'goodmeet' ); ?></dt>
					<dd>
					<?php
						echo esc_html( $goodmeet_current_user_name );
					?>
					</dd>
					<?php if ( ! empty( $goodmeet_options['enable_recurring_meeting'] ) && ! empty( $goodmeet_recurrence_info ) ) { ?>
					<dt><?php esc_html_e( 'Meeting recurrence:', 'goodmeet' ); ?></dt>
					<dd> <?php echo esc_html( $goodmeet_recurrence_info ); ?> </dd>
					<?php } ?>

					<dt><?php esc_html_e( 'Start Time:', 'goodmeet' ); ?></dt>
					<dd class="mhbu-tm">
					<?php
					echo esc_html( gmdate( 'l, F j, Y g:i A', strtotime( $goodmeet_start_time ) ) );
					?>
					</dd>

					<dt><?php esc_html_e( 'Duration:', 'goodmeet' ); ?></dt>
					<dd class="goodmeet-duration">
						<?php
						$goodmeet_hours   = intdiv( (int) $goodmeet_meeting_duration, 60 );
						$goodmeet_minutes = (int) $goodmeet_meeting_duration % 60;
						$goodmeet_parts   = array();

						// floor() returned a float, so "1 === $hours" never matched and one hour read "1 hours".
						if ( $goodmeet_hours > 0 ) {
							/* translators: %s: number of hours. */
							$goodmeet_parts[] = sprintf( _n( '%s hour', '%s hours', $goodmeet_hours, 'goodmeet' ), number_format_i18n( $goodmeet_hours ) );
						}

						if ( $goodmeet_minutes > 0 || ! $goodmeet_parts ) {
							/* translators: %s: number of minutes. */
							$goodmeet_parts[] = sprintf( _n( '%s minute', '%s minutes', $goodmeet_minutes, 'goodmeet' ), number_format_i18n( $goodmeet_minutes ) );
						}

						echo esc_html( implode( ' ', $goodmeet_parts ) );
						?>
					</dd>

					<dt><?php esc_html_e( 'Current Timezone:', 'goodmeet' ); ?></dt>
					<dd class="goodmeet-tz">
					<?php
						echo esc_html( $goodmeet_time_zone );
					?>
					</dd>

				</dl>
			</div>
		</div>

		<?php
		/**
		 * Fires to render the "add to calendar" sidebar widget.
		 *
		 * Free has no callback registered; renders nothing. goodmeet-pro's
		 * callback re-checks the `google_calendar` integration toggle itself
		 * before rendering (that check is a feature toggle, not a license check).
		 *
		 * @param bool   $goodmeet_is_schedule       Whether the meeting is upcoming.
		 * @param string $goodmeet_next_meeting_time Next occurrence time (ISO 8601).
		 * @param array  $goodmeet_options           Unserialized meeting settings.
		 * @param int    $goodmeet_po_meeting_id     Meeting post ID.
		 * @param array  $goodmeet_integration_settings Integration settings option value.
		 */
		do_action( 'goodmeet_render_meeting_calendar_sidebar_widget', $goodmeet_is_schedule, $goodmeet_next_meeting_time, $goodmeet_options, $goodmeet_po_meeting_id, $goodmeet_integration_settings );
		?>

		<div class="goodmeet-buy-btn-wpapper">
			<?php
			/** This filter is documented in includes/goodmeet-theme-functions.php */
			$goodmeet_has_ticket = ! empty( $goodmeet_product_id ) && apply_filters( 'goodmeet_viewer_has_ticket', false, (int) $goodmeet_product_id, (int) $goodmeet_po_meeting_id );

			if ( $goodmeet_has_ticket && 'yes' === $goodmeet_meeting_as_product && ! current_user_can( 'manage_options' ) ) {
				?>
				<p class="goodmeet-has-ticket"><?php esc_html_e( 'You have a ticket for this meeting.', 'goodmeet' ); ?></p>
				<?php
			} elseif ( ! empty( $goodmeet_product_id ) && 'yes' === $goodmeet_meeting_as_product && ! current_user_can( 'manage_options' ) ) {
				$goodmeet_product_link = get_permalink( $goodmeet_product_id );
				?>
				<a href="<?php echo esc_url( $goodmeet_product_link ); ?>" class="goodmeet-buy-button" target="__blank"><?php esc_html_e( 'Buy now', 'goodmeet' ); ?></a>

			<?php } ?>
		</div>
	</div>
</div>
