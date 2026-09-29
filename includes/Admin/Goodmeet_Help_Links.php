<?php
/**
 * File: Goodmeet_Help_Links.php
 *
 * The Tutorials / Docs / Support strip, shown at the top of every GoodMeet
 * admin screen.
 *
 * Rendered in PHP rather than in React because every GoodMeet screen is a bare
 * mount point that a React app takes ownership of, so anything printed inside
 * one is wiped on the next render. `in_admin_header` fires before those mount
 * points exist, which puts the strip out of their reach, and one hook reaches
 * every screen, including screens added later.
 *
 * Ported from MeetingHub's Mhub_Help_Links, without its header upgrade button:
 * that button is an upsell, and adding a new one is a product decision rather
 * than part of a restyle.
 *
 * @package SOVLIX\GOODMEET
 * @since   1.3.0
 */

namespace SOVLIX\GOODMEET\Admin;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( __NAMESPACE__ . '\\Goodmeet_Help_Links' ) ) {

	/**
	 * Prints the help strip at the top of GoodMeet's admin screens.
	 *
	 * @since 1.3.0
	 */
	class Goodmeet_Help_Links {

		/**
		 * Screens that already make these links their main offer.
		 *
		 * Get Started devotes a whole section to documentation, tutorials and
		 * support, and opens with a full-bleed hero the strip would cut across.
		 *
		 * @var string[]
		 */
		const EXCLUDED_PAGES = array(
			'goodmeet-get-started',
		);

		/**
		 * Register hooks.
		 */
		public function __construct() {
			add_action( 'in_admin_header', array( $this, 'render' ) );
			add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
		}

		/**
		 * Whether the strip belongs on the current screen.
		 *
		 * @return bool
		 */
		private function should_render() {
			if ( ! function_exists( 'get_current_screen' ) ) {
				return false;
			}

			$screen = get_current_screen();

			if ( ! $screen || false === strpos( $screen->id, 'goodmeet' ) ) {
				return false;
			}

			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only page-slug check, no state change.
			$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';

			if ( in_array( $page, self::EXCLUDED_PAGES, true ) ) {
				return false;
			}

			return current_user_can( 'manage_options' );
		}

		/**
		 * Enqueue the strip's stylesheet on the screens that print it.
		 */
		public function enqueue_assets() {
			if ( ! $this->should_render() ) {
				return;
			}

			$path = GOODMEET_PATH . '/assets/css/help-links.css';
			$ver  = file_exists( $path ) ? (string) filemtime( $path ) : GOODMEET_VERSION;

			wp_enqueue_style( 'goodmeet-help-links', GOODMEET_ASSETS . '/css/help-links.css', array(), $ver );
		}

		/**
		 * The three destinations, each with an outlined 24-unit icon.
		 *
		 * @return array[]
		 */
		private function links() {
			return array(
				array(
					'label' => __( 'Tutorials', 'goodmeet' ),
					'url'   => 'https://www.youtube.com/@Sovlix/',
					'icon'  => '<path d="M2 17a24.1 24.1 0 0 1 0-10 2.1 2.1 0 0 1 1.5-1.5 49.6 49.6 0 0 1 17 0A2.1 2.1 0 0 1 22 7a24.1 24.1 0 0 1 0 10 2.1 2.1 0 0 1-1.5 1.5 49.6 49.6 0 0 1-17 0A2.1 2.1 0 0 1 2 17Z" /><path d="m10.2 9.2 4.9 2.8-4.9 2.8Z" fill="currentColor" stroke="none" />',
				),
				array(
					'label' => __( 'Docs', 'goodmeet' ),
					'url'   => 'https://sovlix.com/docs/',
					'icon'  => '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />',
				),
				array(
					'label' => __( 'Support', 'goodmeet' ),
					'url'   => 'https://sovlix.com/support/',
					'icon'  => '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />',
				),
			);
		}

		/**
		 * Print the strip.
		 */
		public function render() {
			if ( ! $this->should_render() ) {
				return;
			}
			?>
			<div class="gmt-help-links">
				<nav class="gmt-help-links__inner" aria-label="<?php esc_attr_e( 'GoodMeet help', 'goodmeet' ); ?>">
					<?php foreach ( $this->links() as $link ) : ?>
						<a
							class="gmt-help-links__item"
							href="<?php echo esc_url( $link['url'] ); ?>"
							target="_blank"
							rel="noopener noreferrer"
						>
							<span class="gmt-help-links__icon" aria-hidden="true">
								<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" focusable="false">
									<?php
									echo $link['icon']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- hardcoded SVG path data from self::links(), no external input.
									?>
								</svg>
							</span>
							<span class="gmt-help-links__label"><?php echo esc_html( $link['label'] ); ?></span>
							<span class="screen-reader-text"><?php esc_html_e( '(opens in a new tab)', 'goodmeet' ); ?></span>
						</a>
					<?php endforeach; ?>
				</nav>
			</div>
			<?php
		}
	}
}
