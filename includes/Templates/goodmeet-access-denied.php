<?php
/**
 * Goodmeet access-denied partial.
 *
 * Rendered inside theme header/footer when the visibility check denies a viewer.
 * Expects $goodmeet_visibility_check (array { allowed, reason }) in scope.
 *
 * @package goodmeet
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$goodmeet_reason = isset( $goodmeet_visibility_check['reason'] ) ? $goodmeet_visibility_check['reason'] : '';

if ( 'login_required' === $goodmeet_reason ) {
	$goodmeet_denied_title   = __( 'Login Required', 'goodmeet' );
	$goodmeet_denied_message = __( 'You must be logged in to access this meeting.', 'goodmeet' );
	$goodmeet_login_url      = wp_login_url( get_permalink() );
} else {
	$goodmeet_denied_title   = __( 'Access Denied', 'goodmeet' );
	$goodmeet_denied_message = __( 'You do not have permission to access this meeting.', 'goodmeet' );
	$goodmeet_login_url      = '';
}

/**
 * Filters the access-denied title and message on a meeting page.
 *
 * @param array  $goodmeet_denied_text { title, message }.
 * @param string $goodmeet_reason      Reason from the visibility check.
 */
$goodmeet_denied_text    = apply_filters(
	'goodmeet_access_denied_text',
	array(
		'title'   => $goodmeet_denied_title,
		'message' => $goodmeet_denied_message,
	),
	$goodmeet_reason
);
$goodmeet_denied_title   = isset( $goodmeet_denied_text['title'] ) ? $goodmeet_denied_text['title'] : $goodmeet_denied_title;
$goodmeet_denied_message = isset( $goodmeet_denied_text['message'] ) ? $goodmeet_denied_text['message'] : $goodmeet_denied_message;
?>

<div class="goodmeet-wrapper goodmeet-access-denied">
	<div class="goodmeet-access-denied__inner">
		<svg class="goodmeet-access-denied__art" width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true" focusable="false">
			<circle cx="36" cy="36" r="36" fill="#F0FAF3" />
			<rect x="18" y="22" width="36" height="26" rx="6" fill="#fff" stroke="#188038" stroke-width="2.5" />
			<path d="M54 30.5 62 26v18l-8-4.5" fill="#fff" stroke="#188038" stroke-width="2.5" stroke-linejoin="round" />
			<rect x="28" y="38" width="16" height="13" rx="3.5" fill="#188038" />
			<path d="M31 38v-3a5 5 0 0 1 10 0v3" stroke="#188038" stroke-width="2.5" stroke-linecap="round" />
			<circle cx="36" cy="44.5" r="1.8" fill="#fff" />
		</svg>
		<h2 class="goodmeet-access-denied__title"><?php echo esc_html( $goodmeet_denied_title ); ?></h2>
		<p class="goodmeet-access-denied__message"><?php echo esc_html( $goodmeet_denied_message ); ?></p>

		<?php if ( ! empty( $goodmeet_login_url ) ) : ?>
			<p class="goodmeet-access-denied__action">
				<a class="goodmeet-google-meet-button" href="<?php echo esc_url( $goodmeet_login_url ); ?>">
					<?php esc_html_e( 'Log in', 'goodmeet' ); ?>
				</a>
			</p>
		<?php endif; ?>

		<?php
		/**
		 * Fires after the access-denied message on a meeting page.
		 *
		 * @param string $goodmeet_reason Reason from the visibility check.
		 */
		do_action( 'goodmeet_access_denied_after', $goodmeet_reason );
		?>

		<?php if ( empty( $goodmeet_login_url ) && ! is_user_logged_in() ) : ?>
			<?php /* A logged-out visitor may already have access; give them a way in. */ ?>
			<p class="goodmeet-access-denied__login">
				<a href="<?php echo esc_url( wp_login_url( get_permalink() ) ); ?>"><?php esc_html_e( 'Already have access? Log in', 'goodmeet' ); ?></a>
			</p>
		<?php endif; ?>
	</div>
</div>
