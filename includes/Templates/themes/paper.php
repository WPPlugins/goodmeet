<?php
/**
 * Meeting page design: Paper.
 *
 * Thumbnail, host and details on one side; title, time, join and summary on
 * the other. Rendered from goodmeet-single-meeting.php with $goodmeet_view.
 *
 * @package goodmeet
 *
 * @var array $goodmeet_view View data from goodmeet_get_meeting_view().
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$goodmeet_classes = $goodmeet_view['root_classes'] . ( $goodmeet_view['hide_sidebar'] ? ' gm-no-sidebar' : '' );
?>
<div class="goodmeet-wrapper <?php echo esc_attr( $goodmeet_classes ); ?>"<?php echo goodmeet_meeting_wrapper_attrs( $goodmeet_view ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped inside the helper. ?>>
	<div class="gm-paper-grid">
		<?php if ( ! $goodmeet_view['hide_sidebar'] ) : ?>
			<aside class="gm-paper-side">
				<?php goodmeet_meeting_part( 'thumbnail', $goodmeet_view ); ?>

				<div class="gm-block">
					<span class="gm-label"><?php esc_html_e( 'Hosted by', 'goodmeet' ); ?></span>
					<div class="gm-person">
						<?php if ( $goodmeet_view['host_avatar'] ) : ?>
							<img class="gm-avatar" src="<?php echo esc_url( $goodmeet_view['host_avatar'] ); ?>" alt="" width="44" height="44" loading="lazy">
						<?php endif; ?>
						<b><?php echo esc_html( $goodmeet_view['host_name'] ); ?></b>
					</div>
				</div>

				<div class="gm-block">
					<span class="gm-label"><?php esc_html_e( 'Share this meeting', 'goodmeet' ); ?></span>
					<div class="gm-linkrow">
						<span><?php echo esc_html( preg_replace( '#^https?://#', '', $goodmeet_view['permalink'] ) ); ?></span>
						<button type="button" class="gm-copy" data-gm-copy="<?php echo esc_url( $goodmeet_view['permalink'] ); ?>"><?php esc_html_e( 'Copy', 'goodmeet' ); ?></button>
					</div>
				</div>

			</aside>
		<?php endif; ?>

		<div class="gm-paper-main">
			<?php
			if ( $goodmeet_view['hide_sidebar'] ) {
				goodmeet_meeting_part( 'thumbnail', $goodmeet_view );
			}
			?>

			<span class="gm-chip"><?php goodmeet_the_meeting_icon( 'recurring' === $goodmeet_view['type'] ? 'repeat' : 'video' ); ?><?php echo esc_html( goodmeet_meeting_type_label( $goodmeet_view ) ); ?></span>

			<h1 class="gm-title"><?php echo esc_html( $goodmeet_view['title'] ); ?></h1>

			<div class="gm-meta">
				<div class="gm-meta-row">
					<span class="gm-datetile" aria-hidden="true">
						<span class="gm-datetile-m"><?php goodmeet_the_meeting_time( $goodmeet_view, 'month' ); ?></span>
						<span class="gm-datetile-d"><?php goodmeet_the_meeting_time( $goodmeet_view, 'day' ); ?></span>
					</span>
					<span>
						<b><?php goodmeet_the_meeting_time( $goodmeet_view, 'date' ); ?></b>
						<span class="gm-muted"><?php goodmeet_the_meeting_time( $goodmeet_view, 'time' ); ?> &middot; <?php echo esc_html( $goodmeet_view['duration_label'] ); ?> &middot; <?php goodmeet_the_meeting_time( $goodmeet_view, 'tz' ); ?></span>
					</span>
				</div>
				<div class="gm-meta-row">
					<span class="gm-iconbox"><?php goodmeet_the_meeting_icon( 'video' ); ?></span>
					<span>
						<b><?php esc_html_e( 'Google Meet', 'goodmeet' ); ?></b>
						<span class="gm-muted"><?php esc_html_e( 'Opens in a new tab', 'goodmeet' ); ?></span>
					</span>
				</div>
			</div>

			<?php goodmeet_meeting_part( 'countdown', $goodmeet_view ); ?>

			<section class="gm-panel">
				<?php goodmeet_meeting_part( 'action', $goodmeet_view ); ?>
				<?php goodmeet_meeting_part( 'host-actions', $goodmeet_view ); ?>
			</section>

			<?php if ( ! empty( $goodmeet_view['description'] ) ) : ?>
				<div class="gm-block">
					<span class="gm-label"><?php esc_html_e( 'About this meeting', 'goodmeet' ); ?></span>
					<?php goodmeet_meeting_part( 'summary', $goodmeet_view ); ?>
				</div>
			<?php endif; ?>

			<?php if ( ! empty( $goodmeet_view['agenda'] ) ) : ?>
				<div class="gm-block">
					<span class="gm-label"><?php esc_html_e( 'Agenda', 'goodmeet' ); ?></span>
					<?php goodmeet_meeting_part( 'agenda', $goodmeet_view ); ?>
				</div>
			<?php endif; ?>

		</div>
	</div>
</div>
