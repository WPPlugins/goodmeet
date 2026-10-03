<?php
/**
 * Meeting page part: the main action (join, register, buy, or ended).
 *
 * @package goodmeet
 *
 * @var array $view View data.
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( 'ended' === $view['status'] ) {
	?>
	<div class="gm-action gm-action-ended">
		<p class="gm-action-title"><?php esc_html_e( 'This meeting has ended', 'goodmeet' ); ?></p>
		<?php if ( isset( $view['ended_by'] ) && 'time' === $view['ended_by'] ) : ?>
			<p class="gm-muted"><?php esc_html_e( 'Its scheduled time has passed.', 'goodmeet' ); ?></p>
		<?php else : ?>
			<p class="gm-muted"><?php esc_html_e( 'The meeting has ended by the host.', 'goodmeet' ); ?></p>
		<?php endif; ?>
	</div>
	<?php
	return;
}
?>
<div class="gm-action">
	<?php if ( $view['can_join'] ) : ?>
		<?php if ( ! empty( $view['join_link'] ) ) : ?>
			<a class="gm-btn gm-btn-wide goodmeet-google-meet-join-link" href="<?php echo esc_url( $view['join_link'] ); ?>" target="_blank" rel="noopener noreferrer">
				<?php goodmeet_the_meeting_icon( 'video' ); ?>
				<?php esc_html_e( 'Join Google Meet', 'goodmeet' ); ?>
			</a>
			<div class="gm-linkrow">
				<span><?php echo esc_html( preg_replace( '#^https?://#', '', $view['join_link'] ) ); ?></span>
				<button type="button" class="gm-copy" data-gm-copy="<?php echo esc_url( $view['join_link'] ); ?>"><?php esc_html_e( 'Copy', 'goodmeet' ); ?></button>
			</div>
		<?php endif; ?>
		<?php
		/** This action is documented in includes/Templates/sidebars/goodmeet-google-meet-sidebar.php */
		do_action( 'goodmeet_render_meeting_calendar_sidebar_widget', $view['is_schedule'], $view['next_meeting_time'], $view['options'], $view['post_id'], $view['integration_settings'] );
		?>
	<?php else : ?>
		<div class="gm-register">
			<?php
			/** This action is documented in includes/Templates/goodmeet-google-meet-singal-meeting.php */
			do_action( 'goodmeet_render_meeting_registration_form', $view['post_id'], $view['options'], $view['login_status'], $view['meeting_as_product'] );
			?>
		</div>
	<?php endif; ?>

	<?php if ( ! empty( $view['product_link'] ) ) : ?>
		<a class="gm-btn gm-btn-ghost gm-btn-wide goodmeet-buy-button" href="<?php echo esc_url( $view['product_link'] ); ?>" target="_blank" rel="noopener noreferrer">
			<?php goodmeet_the_meeting_icon( 'ticket' ); ?>
			<?php esc_html_e( 'Buy now', 'goodmeet' ); ?>
		</a>
	<?php elseif ( ! empty( $view['has_ticket'] ) ) : ?>
		<p class="gm-muted gm-has-ticket"><?php esc_html_e( 'You have a ticket for this meeting.', 'goodmeet' ); ?></p>
	<?php endif; ?>
</div>
