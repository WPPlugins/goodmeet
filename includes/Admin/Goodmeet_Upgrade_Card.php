<?php
/**
 * File: Goodmeet_Upgrade_Card.php
 *
 * The GoodMeet Pro band, shown at the foot of every GoodMeet admin screen
 * while the free plugin is the one running.
 *
 * Rendered in PHP rather than in React, and that is the whole design decision.
 * Every other GoodMeet screen - All Meetings, Platform Settings, Frontend
 * Meetings, Integrations - is drawn by assets/dist/main.build.js, a single
 * 2.4MB bundle shared by all of them. Putting the band on every page from there
 * would mean editing that bundle's source, rebuilding all of it, and doing so
 * while other work is in flight in the same files. One PHP hook reaches every
 * screen, including any screen added later, and touches nothing else.
 *
 * The markup and the styles are a port of assets/src/get-started/UpgradeBand.js,
 * which is itself a port of DriveHub's UpgradeCard. Values are matched, so the
 * two render identically.
 *
 * @package SOVLIX\GOODMEET
 * @since   2.0.0
 */

namespace SOVLIX\GOODMEET\Admin;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( __NAMESPACE__ . '\\Goodmeet_Upgrade_Card' ) ) {

	/**
	 * Prints the Pro band at the foot of GoodMeet's admin screens.
	 *
	 * @since 2.0.0
	 */
	class Goodmeet_Upgrade_Card {

		/**
		 * Screens that already carry the band, or where selling would be wrong.
		 *
		 * Get Started renders its own copy inside the React app, at the foot of
		 * two of its three tabs, so printing a second one here would stack them.
		 * The pricing screen is the checkout - an advert for the thing somebody
		 * is already buying is noise.
		 *
		 * Frontend Meetings is the third case: on the free plugin its entire
		 * body is a single locked state whose only control is "Upgrade to
		 * unlock". Printing the band under it asks for the same thing twice on a
		 * screen that has nothing else on it, and the second ask is the weaker
		 * one - it names no feature and sits below the fold.
		 *
		 * The exclusion is unconditional because the band is too: it only prints
		 * on the free plugin, and on the free plugin that screen is always the
		 * locked state. Screens that merely gate part of themselves - Settings
		 * locks its Pro rows and leaves the rest working - keep the
		 * band, because there the page is not the advert.
		 *
		 * @var string[]
		 */
		const EXCLUDED_PAGES = array(
			'goodmeet-get-started',
			'goodmeet-pricing',
			'goodmeet-frontend-meetings',
		);

		/**
		 * Wire up the band.
		 *
		 * `in_admin_footer` fires inside `#wpfooter`, immediately before the
		 * "Thank you for creating with WordPress" line, which is exactly where
		 * this belongs: after everything the page had to say and before the
		 * furniture. It also means the band never lands inside the mount point
		 * of a React app, so nothing it does can be wiped by a re-render.
		 */
		public function __construct() {
			add_action( 'in_admin_footer', array( $this, 'render' ) );
			add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
		}

		/**
		 * Should the band appear on this request?
		 *
		 * Four gates: a GoodMeet screen, not one of the excluded ones, the
		 * free plugin rather than Pro, and a user who could act on it. Somebody
		 * without `manage_options` cannot reach checkout, so selling to them is
		 * only clutter.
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

			if ( ! current_user_can( 'manage_options' ) ) {
				return false;
			}

			/*
			 * Gone once Pro is running on a live licence, and only then.
			 *
			 * This used to ask `is_premium()`, which meant the band also
			 * disappeared for somebody running Pro with no licence at all - a
			 * locked plugin, and the band that would have told them why was the
			 * first thing to hide itself. See goodmeet_pro_state(). A licensed
			 * Pro too old for this GoodMeet keeps the band, which asks for the
			 * update (goodmeet_pro_cta()'s `update` state).
			 */
			if ( goodmeet_pro_ready() ) {
				return false;
			}

			/**
			 * Filters whether the Pro band is printed on this screen.
			 *
			 * Gives a site owner a way to switch it off without editing the
			 * plugin, which is the polite thing to offer for anything that
			 * appears on every screen.
			 *
			 * @since 2.0.0
			 *
			 * @param bool $show Whether to print the band.
			 */
			return (bool) apply_filters( 'goodmeet_show_upgrade_card', true );
		}

		/**
		 * Load the band's stylesheet, and only where the band will appear.
		 *
		 * @return void
		 */
		public function enqueue_assets() {
			if ( ! $this->should_render() ) {
				return;
			}

			$path = GOODMEET_PATH . '/assets/css/upgrade-card.css';
			$ver  = file_exists( $path ) ? (string) filemtime( $path ) : GOODMEET_VERSION;

			wp_enqueue_style( 'goodmeet-upgrade-card', GOODMEET_ASSETS . '/css/upgrade-card.css', array(), $ver );
		}

		/**
		 * The four things the band names.
		 *
		 * Four, not the full table. This is a glimpse, not a specification: the
		 * whole comparison is on the upgrade screen, and a band that reproduces
		 * it reads as something to work through rather than something to notice
		 * in passing.
		 *
		 * Named for what the site owner gets rather than what the integration is
		 * called - "WooCommerce Bookings" means something once you own the
		 * plugin, "Paid bookings" means something before you do. Every one is
		 * marked Pro in the upgrade page's own comparison table, and nothing
		 * marked "Upcoming" there is named here.
		 *
		 * @return string[]
		 */
		private function features() {
			return array(
				__( 'Recurring meetings', 'goodmeet' ),
				__( 'Paid bookings', 'goodmeet' ),
				__( 'Meetings inside courses', 'goodmeet' ),
				__( 'Co-hosts & registration', 'goodmeet' ),
			);
		}

		/**
		 * The seal: a crown struck on a double-ruled disc.
		 *
		 * Flat gold, no halo and no gradient. A seal is pressed into a surface,
		 * so it reads as authority through its edges and its symmetry; a glow
		 * behind it turns it back into a sticker.
		 *
		 * The milled edge is sixteen short teeth around the rim, generated
		 * rather than written out - that detail is what separates a struck seal
		 * from a circle with something inside it.
		 *
		 * @return string
		 */
		private function seal() {
			$teeth = '';

			for ( $i = 0; $i < 16; $i++ ) {
				$angle = ( $i / 16 ) * 2 * M_PI;

				$teeth .= sprintf(
					'<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#F0C25A" stroke-opacity="0.4" stroke-width="1.2" stroke-linecap="round" />',
					esc_attr( round( 33 + 28 * cos( $angle ), 3 ) ),
					esc_attr( round( 33 + 28 * sin( $angle ), 3 ) ),
					esc_attr( round( 33 + 31 * cos( $angle ), 3 ) ),
					esc_attr( round( 33 + 31 * sin( $angle ), 3 ) )
				);
			}

			return '<svg class="gmt-uc__seal" viewBox="0 0 66 66" aria-hidden="true" focusable="false">'
				. '<circle cx="33" cy="33" r="31" fill="none" stroke="#F0C25A" stroke-opacity="0.3" stroke-width="1" />'
				. '<circle cx="33" cy="33" r="26.5" fill="none" stroke="#F0C25A" stroke-opacity="0.75" stroke-width="1.5" />'
				. $teeth
				. '<path d="M21 37 L21 25 L27 31.5 L33 21.5 L39 31.5 L45 25 L45 37 Z" fill="#F0C25A" stroke-linejoin="round" />'
				. '<rect x="20.5" y="39" width="25" height="4.5" rx="1.5" fill="#F0C25A" />'
				. '<circle cx="21" cy="25" r="1.9" fill="#FDECB8" />'
				. '<circle cx="33" cy="21.5" r="2.3" fill="#FDECB8" />'
				. '<circle cx="45" cy="25" r="1.9" fill="#FDECB8" />'
				. '</svg>';
		}

		/**
		 * Print the band.
		 *
		 * @return void
		 */
		public function render() {
			if ( ! $this->should_render() ) {
				return;
			}

			/*
			 * What this band offers depends on where the site stands with Pro -
			 * see goodmeet_pro_state(). In the buy state it is Freemius' own upgrade
			 * URL, which is the checkout inside wp-admin rather than the
			 * marketing site, so nobody is thrown out of the plugin
			 * mid-decision, tagged `footer` so a click from this band can be
			 * told apart from the same offer made elsewhere.
			 *
			 * In the other two states the band is not selling anything: Pro is
			 * already on the site, and the button switches it on or points at
			 * the licence screen. The feature run underneath stays as it is,
			 * because in those states it is no longer a pitch - it is what
			 * finishing the job gives back.
			 */
			$cta = goodmeet_pro_cta( __( 'Upgrade to Pro', 'goodmeet' ) );

			/*
			 * Integrations is the one screen with a sidebar.
			 *
			 * Its content is a grid - a 212px category rail, a 28px gap, then
			 * the cards - so a band drawn to the full width of the body runs
			 * underneath the rail and reads as part of it rather than as the
			 * end of the page. This modifier moves the band onto the cards'
			 * own column, so its left edge lines up with theirs. Every other
			 * GoodMeet screen is a single column and keeps the full width.
			 */
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only page-slug check, no state change.
			$page  = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';
			$inset = ( 'goodmeet-integrations' === $page ) ? ' gmt-uc-align--inset' : '';

			/*
			 * The features are set as one run of text with gold points between
			 * them, not as pills and not as ticked rows. Both of those are table
			 * shapes; a separated run is how a masthead lists what is inside,
			 * which is the register this wants.
			 *
			 * The spaces around each point are load-bearing: spans set directly
			 * against each other give the browser no place to break, so the
			 * whole run becomes one unbreakable word and overflows its column.
			 */
			$features = array();

			foreach ( $this->features() as $feature ) {
				$features[] = '<span class="gmt-uc__feature">' . esc_html( $feature ) . '</span>';
			}

			$run = implode( ' <span class="gmt-uc__dot" aria-hidden="true">&middot;</span> ', $features );

			?>
			<?php
			/*
			 * Two wrappers, and both are load-bearing.
			 *
			 * This prints inside #wpfooter, which is not the box the page content
			 * is measured from. #wpfooter carries `padding: 10px 20px` where
			 * #wpbody-content carries none, so a card laid out against the footer
			 * lands 24px left of the page content on one side and 4px right of it
			 * on the other - which is what it was doing.
			 *
			 *   .gmt-uc-fix   cancels the footer's right padding, so its box is
			 *                  exactly #wpbody-content's box.
			 *   .gmt-uc-align applies the rule every GoodMeet screen uses:
			 *                  capped at 1420px, centred, 24px gutters.
			 *
			 * Doing both on one element does not work: the negative margin that
			 * corrects the box and the auto margins that centre inside it are the
			 * same two properties, and they cannot both win.
			 */
			?>
			<div class="gmt-uc-fix">
			<div class="gmt-uc-align<?php echo esc_attr( $inset ); ?>">
			<aside class="gmt-uc">
				<span class="gmt-uc__rule" aria-hidden="true"></span>

				<div class="gmt-uc__row">
					<?php
					// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG built above, all values escaped at source.
					echo $this->seal();
					?>

					<span class="gmt-uc__divider" aria-hidden="true"></span>

					<div class="gmt-uc__text">
						<p class="gmt-uc__eyebrow"><?php esc_html_e( 'GoodMeet Pro', 'goodmeet' ); ?></p>
						<h2 class="gmt-uc__title"><?php echo esc_html( $cta['heading'] ); ?></h2>
						<p class="gmt-uc__features">
							<?php
							// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- feature names escaped individually above.
							echo $run;
							?>
						</p>
					</div>

					<div class="gmt-uc__action">
						<a
							class="gmt-uc__btn"
							href="<?php echo esc_url( $cta['url'] ); ?>"
							<?php if ( $cta['title'] ) : ?>
								title="<?php echo esc_attr( $cta['title'] ); ?>"
							<?php endif; ?>
						>
							<?php echo esc_html( $cta['label'] ); ?>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
								<path d="M5 12h14" />
								<path d="m12 5 7 7-7 7" />
							</svg>
						</a>
					</div>
				</div>
			</aside>
			</div>
			</div>
			<?php
		}
	}
}
