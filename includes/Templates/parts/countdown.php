<?php
/**
 * Meeting page part: countdown, or the running / ended state.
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
	<div class="gm-state gm-state-ended">
		<b><?php esc_html_e( 'Meeting is finished', 'goodmeet' ); ?></b>
		<?php if ( isset( $view['ended_by'] ) && 'time' === $view['ended_by'] ) : ?>
			<span><?php esc_html_e( 'Its scheduled time has passed.', 'goodmeet' ); ?></span>
		<?php else : ?>
			<span><?php esc_html_e( 'This meeting has been ended by the host.', 'goodmeet' ); ?></span>
		<?php endif; ?>
	</div>
	<?php
	return;
}

if ( 'running' === $view['status'] ) {
	?>
	<div class="gm-state gm-state-live">
		<b class="gm-live"><i aria-hidden="true"></i><?php esc_html_e( 'Meeting is running', 'goodmeet' ); ?></b>
		<span><?php esc_html_e( 'The meeting is started and running', 'goodmeet' ); ?></span>
	</div>
	<?php
	return;
}

$goodmeet_units = array(
	'd' => __( 'Days', 'goodmeet' ),
	'h' => __( 'Hours', 'goodmeet' ),
	'm' => __( 'Min', 'goodmeet' ),
	's' => __( 'Sec', 'goodmeet' ),
);
?>
<div class="gm-countdown" data-gm-countdown data-gm-start="<?php echo esc_attr( $view['next_meeting_time'] ); ?>" role="timer" aria-label="<?php esc_attr_e( 'Time until the meeting starts', 'goodmeet' ); ?>">
	<?php foreach ( $goodmeet_units as $goodmeet_unit => $goodmeet_unit_label ) : ?>
		<div class="gm-unit">
			<span class="gm-num" data-gm-unit="<?php echo esc_attr( $goodmeet_unit ); ?>">00</span>
			<span class="gm-lbl"><?php echo esc_html( $goodmeet_unit_label ); ?></span>
		</div>
	<?php endforeach; ?>
</div>
