<?php
/**
 * Meeting page part: the meeting's featured image.
 *
 * @package goodmeet
 *
 * @var array $view View data.
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( empty( $view['thumbnail_html'] ) ) {
	return;
}
?>
<div class="gm-thumb">
	<?php echo wp_kses_post( $view['thumbnail_html'] ); ?>
</div>
