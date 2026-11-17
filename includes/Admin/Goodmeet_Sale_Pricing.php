<?php
/**
 * Goodmeet_Sale_Pricing Class
 *
 * A sovlix.com campaign on the plugin's own Upgrade page. While a campaign
 * from the bundled calendar runs (Campaigns\Goodmeet_Campaigns) and carries
 * tiers, one coupon per plan and billing cycle, this class does three things:
 *
 *  - It opens the pricing table with a sale header: the campaign's name, its
 *    offer and its clock, in place of the thin sale bar on that page.
 *  - It draws the sale into Freemius' pricing table: the standard price struck
 *    through, the sale price in its place and the percent off. A small script
 *    does the drawing, because the table is Freemius' own React app and has no
 *    notion of a coupon.
 *  - It adds the matching coupon to the checkout a plan button opens, so the
 *    buyer types no code and the total is the price the table showed.
 *
 * No remote calls: every figure is in the plugin's own files (WordPress.org
 * guideline 7). Same audience as the sale bar: an admin on a site without Pro.
 * Nothing here runs without a live campaign, and no Freemius file is changed.
 *
 * Ported from MeetingHub (includes/Admin/Mhub_Sale_Pricing.php).
 *
 * @package SOVLIX\GOODMEET\Admin
 */

namespace SOVLIX\GOODMEET\Admin;

use SOVLIX\GOODMEET\Campaigns\Goodmeet_Campaigns;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'SOVLIX\GOODMEET\Admin\Goodmeet_Sale_Pricing' ) ) {
	/**
	 * Goodmeet_Sale_Pricing Class
	 */
	class Goodmeet_Sale_Pricing {

		/**
		 * Wire up the Upgrade page.
		 */
		public function __construct() {
			/*
			 * One step ahead of the default priority, so the request is sent on
			 * with its coupon before anything else acts on a checkout request
			 * that is about to be replaced.
			 */
			add_action( 'admin_init', array( $this, 'maybe_apply_coupon' ), 9 );
			add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
			// Where the sale bar sits on the other screens (Goodmeet_Campaign_Bar), so a React root cannot replace it.
			add_action( 'in_admin_header', array( $this, 'render_header' ), 5 );
		}

		/**
		 * The coupon a checkout request should carry, or '' for none.
		 *
		 * Pure, so it can be tested without WordPress state. A plan button on
		 * the pricing table reloads the page with `checkout=true`, the price's id
		 * and the billing cycle; those two pick the tier. A request that already
		 * names a coupon keeps it, a free trial gets none, and anything that
		 * matches no tier is left as it is.
		 *
		 * @param array      $query    The request's query arguments, unslashed.
		 * @param array|null $campaign The live campaign for this user, or null.
		 * @return string A coupon code from the campaign's own tiers, or ''.
		 */
		public static function coupon_for_request( array $query, $campaign ) {
			if ( ! is_array( $campaign ) ) {
				return '';
			}

			$arg = static function ( $key ) use ( $query ) {
				return isset( $query[ $key ] ) && is_scalar( $query[ $key ] ) ? (string) $query[ $key ] : '';
			};

			if ( Goodmeet_Campaigns::PRICING_PAGE !== sanitize_key( $arg( 'page' ) ) || 'true' !== $arg( 'checkout' ) ) {
				return '';
			}

			if ( '' !== $arg( 'coupon' ) || Goodmeet_Campaigns::is_on( $arg( 'trial' ) ) ) {
				return '';
			}

			// Freemius' own way back from a payment made off-site: never sent anywhere else.
			if ( '' !== $arg( 'process_redirect' ) || '' !== $arg( 'redirect' ) ) {
				return '';
			}

			$tier = Goodmeet_Campaigns::tier_for( $campaign, sanitize_key( $arg( 'billing_cycle' ) ), absint( $arg( 'pricing_id' ) ) );

			return null === $tier ? '' : $tier['code'];
		}

		/**
		 * Send a checkout request on with the campaign's coupon in its address.
		 *
		 * A redirect, not a quiet change to the request: Freemius' checkout reads
		 * the page's own query arguments, and its `checkout/parameters` filter
		 * refuses any key outside a fixed list that does not include `coupon`.
		 * The redirect happens once, since the second request already carries
		 * the coupon.
		 *
		 * @return void
		 */
		public function maybe_apply_coupon() {
			if ( wp_doing_ajax() || ! is_admin() || ! current_user_can( 'manage_options' ) ) {
				return;
			}

			// A plan button is a plain link. Anything posted here is not one, and a redirect would drop its body.
			if ( isset( $_SERVER['REQUEST_METHOD'] ) && 'GET' !== strtoupper( sanitize_key( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) ) ) {
				return;
			}

			$query = array();

			foreach ( array( 'page', 'checkout', 'trial', 'coupon', 'billing_cycle', 'pricing_id', 'process_redirect', 'redirect' ) as $key ) {
				// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only GET navigation; the values only choose a coupon from the plugin's own file.
				if ( isset( $_GET[ $key ] ) && is_scalar( $_GET[ $key ] ) ) {
					// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- as above.
					$query[ $key ] = sanitize_text_field( wp_unslash( $_GET[ $key ] ) );
				}
			}

			// The cheap test first: most admin requests are not a checkout.
			if ( empty( $query['checkout'] ) ) {
				return;
			}

			$code = self::coupon_for_request( $query, Goodmeet_Campaigns::for_current_user() );

			if ( '' === $code ) {
				return;
			}

			wp_safe_redirect( add_query_arg( 'coupon', rawurlencode( $code ) ), 302 );
			exit;
		}

		/**
		 * The script and stylesheet that draw the sale into the pricing table,
		 * only on that table and only while a campaign with tiers runs.
		 *
		 * The page gets each tier's cycle, licence count and percent. Coupon
		 * codes stay on the server: maybe_apply_coupon() adds the right one when
		 * a plan is chosen.
		 *
		 * @return void
		 */
		public function enqueue_assets() {
			if ( ! Goodmeet_Campaigns::on_pricing_table() ) {
				return;
			}

			$campaign = Goodmeet_Campaigns::for_current_user();

			if ( ! Goodmeet_Campaigns::has_tiers( $campaign ) ) {
				return;
			}

			/*
			 * The sale bar's stylesheet carries each campaign tone's colours as
			 * variables (.goodmeet-cbar--ember and so on). The sale header takes
			 * its colours from them, so it always matches the bar and sovlix.com.
			 * The same handle and version the bar itself enqueues it with.
			 */
			$tones = GOODMEET_PATH . '/assets/css/campaign-bar.css';
			wp_enqueue_style( 'goodmeet-campaign-bar', GOODMEET_ASSETS . '/css/campaign-bar.css', array(), file_exists( $tones ) ? (string) filemtime( $tones ) : GOODMEET_VERSION );

			foreach ( array( 'css/sale-pricing.css', 'js/sale-pricing.js' ) as $file ) {
				$path = GOODMEET_PATH . '/assets/' . $file;
				$ver  = file_exists( $path ) ? (string) filemtime( $path ) : GOODMEET_VERSION;

				if ( '.css' === substr( $file, -4 ) ) {
					wp_enqueue_style( 'goodmeet-sale-pricing', GOODMEET_ASSETS . '/' . $file, array( 'goodmeet-campaign-bar' ), $ver );
				} else {
					wp_enqueue_script( 'goodmeet-sale-pricing', GOODMEET_ASSETS . '/' . $file, array(), $ver, true );
				}
			}

			$tiers = array();

			foreach ( $campaign['tiers'] as $tier ) {
				$tiers[] = array(
					'cycle'    => $tier['cycle'],
					'licenses' => $tier['licenses'],
					'percent'  => $tier['percent'],
				);
			}

			wp_localize_script(
				'goodmeet-sale-pricing',
				'goodmeetSalePricing',
				array(
					// Seconds left by this server's clock, the one that decides whether the coupon is still added.
					'left'  => max( 0, (int) $campaign['ends'] - time() ),
					'tiers' => $tiers,
					/* translators: Read by screen readers before the standard price, which is shown struck through: "Was $99.00". */
					'was'   => __( 'Was', 'goodmeet' ),
					/* translators: %s: the discount as a whole number, for example "35% off". */
					'off'   => sprintf( __( '%s%% off', 'goodmeet' ), '{n}' ),
					// The sale header's clock: sovlix.com's shared cycle, the same digits as the sale bar.
					'clock' => array(
						'cycle'  => (int) $campaign['cycleHours'],
						'anchor' => gmdate( 'Y-m-d\TH:i:s\Z', $campaign['anchor'] ),
						'units'  => array(
							__( 'Days', 'goodmeet' ),
							__( 'Hours', 'goodmeet' ),
							__( 'Mins', 'goodmeet' ),
							__( 'Secs', 'goodmeet' ),
						),
					),
				)
			);
		}

		/**
		 * Print the sale header above the pricing table: the campaign's name, its
		 * offer and its clock, in the campaign tone's colours.
		 *
		 * It is the page's own heading during a sale, not a notice, so it has no
		 * close control (Goodmeet_Campaigns::header_visible()). The sale bar does
		 * not show on this page, so a screen never carries two promotions.
		 *
		 * @return void
		 */
		public function render_header() {
			if ( ! Goodmeet_Campaigns::header_visible() ) {
				return;
			}

			$campaign = Goodmeet_Campaigns::for_current_user();
			$classes  = 'goodmeet-sale-header goodmeet-cbar--' . sanitize_html_class( $campaign['tone'] );
			?>
			<div class="<?php echo esc_attr( $classes ); ?>" role="region" aria-label="<?php echo esc_attr_x( 'Sale', 'screen reader name of the discount campaign bar', 'goodmeet' ); ?>">
				<p class="goodmeet-sale-header__name">
					<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
					<span>
						<?php
						printf(
							/* translators: %s: the sovlix.com campaign's name, for example "Black Friday". The popup's heading during the sale. */
							esc_html__( '%s Sale', 'goodmeet' ),
							'<em>' . esc_html( $campaign['name'] ) . '</em>' // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped on this line.
						);
						?>
					</span>
				</p>
				<p class="goodmeet-sale-header__deal">
					<?php
					printf(
						/* translators: %s: the sale's largest discount with its percent sign, for example "42%". */
						esc_html__( 'Save up to %s', 'goodmeet' ),
						'<b>' . esc_html( (int) $campaign['maxPercent'] . '%' ) . '</b>' // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped on this line.
					);
					echo ' ';
					/* translators: %s: the add-on's name. Follows "Save up to 42%"; hidden on phones. */
					echo esc_html( sprintf( __( 'on %s', 'goodmeet' ), 'GoodMeet Pro' ) );
					?>
				</p>
				<?php if ( $campaign['showTimer'] ) : ?>
					<div class="goodmeet-sale-header__clock" aria-hidden="true"></div>
				<?php endif; ?>
			</div>
			<?php
		}
	}
}
