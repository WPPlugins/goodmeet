<?php
/**
 * Meeting page part: details list.
 *
 * `.mhbu-tm`, `.goodmeet-duration` and `.goodmeet-tz` are rewritten by
 * assets/js/frontend.js when "show in visitor's time zone" is on.
 *
 * @package goodmeet
 *
 * @var array $view View data.
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<dl class="gm-details">
	<dt><?php esc_html_e( 'Starts', 'goodmeet' ); ?></dt>
	<dd class="mhbu-tm"><?php echo esc_html( gmdate( 'l, F j, Y g:i A', $view['start_timestamp'] ) ); ?></dd>

	<dt><?php esc_html_e( 'Length', 'goodmeet' ); ?></dt>
	<dd class="goodmeet-duration"><?php echo esc_html( $view['duration_label'] ); ?></dd>

	<?php if ( ! empty( $view['recurrence_info'] ) ) : ?>
		<dt><?php esc_html_e( 'Repeats', 'goodmeet' ); ?></dt>
		<dd><?php echo esc_html( $view['recurrence_info'] ); ?></dd>
	<?php endif; ?>

	<dt><?php esc_html_e( 'Time zone', 'goodmeet' ); ?></dt>
	<dd class="goodmeet-tz"><?php echo esc_html( $view['timezone'] ); ?></dd>
</dl>
