<?php
/**
 * Meeting page part: end / reopen control for the host.
 *
 * Keeps the `.goodmeet-meeting-status` contract that assets/js/frontend.js
 * listens to.
 *
 * @package goodmeet
 *
 * @var array $view View data.
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Nothing to end or reopen once the scheduled time has passed.
if ( empty( $view['is_host'] ) || ( isset( $view['ended_by'] ) && 'time' === $view['ended_by'] ) ) {
	return;
}

$goodmeet_is_ended = 'ended' === $view['status'];
?>
<div class="gm-host">
	<button type="button" class="goodmeet-meeting-status gm-btn gm-btn-wide gm-btn-sm<?php echo $goodmeet_is_ended ? ' gm-btn-ghost' : ''; ?>" data-meeting-status="<?php echo esc_attr( $goodmeet_is_ended ? 'resume' : 'end' ); ?>" data-post-id="<?php echo esc_attr( $view['post_id'] ); ?>" data-meeting-id="<?php echo esc_attr( $view['meeting_id'] ); ?>">
		<?php echo $goodmeet_is_ended ? esc_html__( 'Reopen meeting?', 'goodmeet' ) : esc_html__( 'End meeting?', 'goodmeet' ); ?>
	</button>
	<p><?php esc_html_e( 'You are seeing this because you are the author of this meeting', 'goodmeet' ); ?></p>
</div>
