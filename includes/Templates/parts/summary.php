<?php
/**
 * Meeting page part: the meeting description.
 *
 * @package goodmeet
 *
 * @var array $view View data.
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( empty( $view['description'] ) ) {
	return;
}
?>
<div class="gm-summary">
	<?php echo wp_kses_post( $view['description'] ); ?>
</div>
