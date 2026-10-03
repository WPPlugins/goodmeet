<?php
/**
 * Meeting page part: agenda rows, when the meeting has any.
 *
 * @package goodmeet
 *
 * @var array $view View data.
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( empty( $view['agenda'] ) ) {
	return;
}
?>
<ol class="gm-agenda">
	<?php foreach ( $view['agenda'] as $goodmeet_row ) : ?>
		<?php
		if ( ! is_array( $goodmeet_row ) || empty( $goodmeet_row['title'] ) ) {
			continue;
		}
		?>
		<li>
			<span class="gm-agenda-time"><?php echo esc_html( isset( $goodmeet_row['time'] ) ? $goodmeet_row['time'] : '' ); ?></span>
			<span><?php echo esc_html( $goodmeet_row['title'] ); ?></span>
		</li>
	<?php endforeach; ?>
</ol>
