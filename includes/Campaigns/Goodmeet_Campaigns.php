<?php
/**
 * Goodmeet_Campaigns Class
 *
 * The sovlix.com campaign calendar, bundled with the plugin as
 * `assets/campaigns.json`. The file is written by the sovlix-theme command
 * `npm run campaign:export` from exactly what the website shows, so the
 * popup and the top bar never say anything sovlix.com does not.
 *
 * A local file only: no request to any server, no cron, no remote asset
 * (WordPress.org guideline 7). A missing, broken or unknown file means no
 * campaign, never an error.
 *
 * Ported from MeetingHub (includes/Campaigns/Mhub_Campaigns.php). The
 * sale button links straight to where the sale is (button_url()): this
 * plugin keeps no click counts. The dismiss key stays shared with every
 * Sovlix plugin.
 *
 * @package SOVLIX\GOODMEET\Campaigns
 */

namespace SOVLIX\GOODMEET\Campaigns;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'SOVLIX\GOODMEET\Campaigns\Goodmeet_Campaigns' ) ) {
	/**
	 * Goodmeet_Campaigns Class
	 */
	final class Goodmeet_Campaigns {

		/**
		 * This plugin's product slug in the calendar.
		 *
		 * @var string
		 */
		const PRODUCT = 'goodmeet';

		/**
		 * The calendar format this code reads.
		 *
		 * @var int
		 */
		const SCHEMA = 1;

		/**
		 * User meta holding the id of the campaign whose bar the user closed.
		 * Shared by every Sovlix plugin, so one close covers them all.
		 *
		 * @var string
		 */
		const DISMISS_META = 'sovlix_campaign_dismissed';

		/**
		 * The sovlix.com campaign clock when the calendar names none: one shared
		 * cycle of this many hours, counted from CLOCK_ANCHOR, the same digits on
		 * sovlix.com and in every Sovlix plugin. It names no end; the real end only
		 * takes the sale away.
		 *
		 * @var int
		 */
		const CLOCK_HOURS = 72;

		/**
		 * The instant the campaign clock's cycles are counted from.
		 *
		 * @var string
		 */
		const CLOCK_ANCHOR = '2026-01-01T00:00:00Z';

		/**
		 * Where a campaign may send people: the product's pricing page, where the
		 * coupon applies.
		 *
		 * @var string
		 */
		const URL_PREFIX = 'https://sovlix.com/';

		/**
		 * Screens that never show the bar: Get Started opens with a full-bleed
		 * hero. The Upgrade page has its own rule, see on_plugin_screen().
		 *
		 * @var string[]
		 */
		const EXCLUDED_PAGES = array(
			'goodmeet-get-started',
		);

		/**
		 * The page slug of Freemius' Upgrade page: its pricing table, and its
		 * checkout once a plan is chosen.
		 *
		 * @var string
		 */
		const PRICING_PAGE = 'goodmeet-pricing';

		/**
		 * Most tiers read from one campaign. A product has one coupon per plan
		 * and billing cycle, so a real calendar stays far below this.
		 *
		 * @var int
		 */
		const MAX_TIERS = 24;

		/**
		 * Parsed entries, per request.
		 *
		 * @var array|null
		 */
		private static $entries = null;

		/**
		 * Every valid entry in the bundled calendar.
		 *
		 * @return array[]
		 */
		public static function all() {
			if ( null !== self::$entries ) {
				return self::$entries;
			}

			self::$entries = array();

			/**
			 * Filters the path of the bundled campaign calendar.
			 *
			 * @since 2.2.4
			 *
			 * @param string $file Absolute path to campaigns.json.
			 */
			$file = (string) apply_filters( 'goodmeet_campaign_file', GOODMEET_PATH . '/assets/campaigns.json' );

			if ( ! is_readable( $file ) ) {
				return self::$entries;
			}

			$json = json_decode( (string) file_get_contents( $file ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- A local file shipped with the plugin.

			if ( ! is_array( $json ) || ! isset( $json['schema'] ) || self::SCHEMA !== (int) $json['schema'] || empty( $json['campaigns'] ) || ! is_array( $json['campaigns'] ) ) {
				return self::$entries;
			}

			foreach ( $json['campaigns'] as $raw ) {
				$entry = self::clean( $raw );

				if ( null !== $entry ) {
					self::$entries[] = $entry;
				}
			}

			return self::$entries;
		}

		/**
		 * One calendar entry, checked field by field, or null.
		 *
		 * @param mixed $raw One item of the file's `campaigns` list.
		 * @return array|null
		 */
		public static function clean( $raw ) {
			if ( ! is_array( $raw ) ) {
				return null;
			}

			$id      = isset( $raw['id'] ) ? sanitize_key( $raw['id'] ) : '';
			$name    = isset( $raw['name'] ) ? sanitize_text_field( (string) $raw['name'] ) : '';
			$product = isset( $raw['product'] ) ? sanitize_key( $raw['product'] ) : '';
			$starts  = isset( $raw['startsAt'] ) ? self::utc( $raw['startsAt'] ) : 0;
			$ends    = isset( $raw['endsAt'] ) ? self::utc( $raw['endsAt'] ) : 0;
			$percent = isset( $raw['maxPercent'] ) && is_numeric( $raw['maxPercent'] ) ? (int) $raw['maxPercent'] : 0;
			$url     = isset( $raw['url'] ) ? esc_url_raw( (string) $raw['url'], array( 'https' ) ) : '';
			// Any tone the website names: the bar stylesheet, written by the same export, has its colours.
			$tone   = isset( $raw['tone'] ) && is_string( $raw['tone'] ) && '' !== sanitize_key( $raw['tone'] ) ? sanitize_key( $raw['tone'] ) : 'ember';
			$clock  = isset( $raw['clock'] ) && is_array( $raw['clock'] ) ? $raw['clock'] : array();
			$hours  = isset( $clock['cycleHours'] ) && is_numeric( $clock['cycleHours'] ) ? (int) $clock['cycleHours'] : self::CLOCK_HOURS;
			$anchor = isset( $clock['anchor'] ) ? self::utc( $clock['anchor'] ) : 0;
			$words  = isset( $raw['words'] ) && is_array( $raw['words'] ) ? $raw['words'] : array();

			if ( '' === $id || '' === $name || '' === $product || ! $starts || ! $ends || $starts >= $ends ) {
				return null;
			}

			if ( $percent < 1 || $percent > 99 || 0 !== strpos( $url, self::URL_PREFIX ) ) {
				return null;
			}

			return array(
				'id'         => $id,
				'name'       => $name,
				'product'    => $product,
				'starts'     => $starts,
				'ends'       => $ends,
				'maxPercent' => $percent,
				'showTimer'  => ! isset( $raw['showTimer'] ) || false !== $raw['showTimer'],
				'tone'       => $tone,
				'url'        => $url,
				'cycleHours' => $hours >= 1 && $hours <= 240 ? $hours : self::CLOCK_HOURS,
				'anchor'     => $anchor ? $anchor : self::utc( self::CLOCK_ANCHOR ),
				'countdown'  => self::word( $words, 'countdown' ),
				'cta'        => self::word( $words, 'cta' ),
				'tiers'      => self::clean_tiers( isset( $raw['tiers'] ) ? $raw['tiers'] : array() ),
			);
		}

		/**
		 * The campaign's tiers, each checked field by field: one coupon per plan
		 * and billing cycle, which the Upgrade page shows and its checkout applies
		 * (Admin\Goodmeet_Sale_Pricing). A bad tier is dropped and the rest are kept.
		 *
		 * A code is upper-case letters and digits only, the shape sovlix.com's
		 * tier coupons have, so nothing read from the file can carry markup or a
		 * second query argument into a URL.
		 *
		 * Freemius keeps one price per licence count and currency, so a tier
		 * lists every price id it covers: a percentage coupon follows the buyer
		 * into whichever currency they pick.
		 *
		 * @param mixed $raw The entry's `tiers`.
		 * @return array[] Each: cycle, licenses, pricingIds, code, percent.
		 */
		private static function clean_tiers( $raw ) {
			$tiers = array();

			if ( ! is_array( $raw ) ) {
				return $tiers;
			}

			foreach ( $raw as $item ) {
				if ( count( $tiers ) >= self::MAX_TIERS ) {
					break;
				}

				if ( ! is_array( $item ) ) {
					continue;
				}

				$cycle    = isset( $item['cycle'] ) && is_string( $item['cycle'] ) ? $item['cycle'] : '';
				$licenses = isset( $item['licenses'] ) && is_numeric( $item['licenses'] ) ? (int) $item['licenses'] : 0;
				$code     = isset( $item['code'] ) && is_string( $item['code'] ) ? $item['code'] : '';
				$percent  = isset( $item['percent'] ) && is_numeric( $item['percent'] ) ? (float) $item['percent'] : 0.0;
				$pricing  = array();

				if ( isset( $item['pricingIds'] ) && is_array( $item['pricingIds'] ) ) {
					foreach ( array_slice( $item['pricingIds'], 0, 12 ) as $id ) {
						if ( is_numeric( $id ) && (int) $id > 0 ) {
							$pricing[] = (int) $id;
						}
					}

					$pricing = array_values( array_unique( $pricing ) );
				}

				if ( ! in_array( $cycle, array( 'annual', 'lifetime' ), true ) || $licenses < 1 || empty( $pricing ) ) {
					continue;
				}

				// Under 1% there is nothing a "N% off" label could honestly say.
				if ( ! preg_match( '/^[A-Z0-9]{6,40}$/', $code ) || $percent < 1 || $percent >= 100 ) {
					continue;
				}

				$tiers[] = array(
					'cycle'      => $cycle,
					'licenses'   => $licenses,
					'pricingIds' => $pricing,
					'code'       => $code,
					'percent'    => $percent,
				);
			}

			return $tiers;
		}

		/**
		 * Does this campaign carry tiers? Without them the Upgrade page stays as
		 * Freemius draws it and the campaign buttons keep leading to sovlix.com.
		 *
		 * @param array|null $campaign A cleaned entry, or null.
		 * @return bool
		 */
		public static function has_tiers( $campaign ) {
			return is_array( $campaign ) && ! empty( $campaign['tiers'] );
		}

		/**
		 * The tier for one plan choice, or null.
		 *
		 * @param array  $campaign   A cleaned entry.
		 * @param string $cycle      `annual` or `lifetime`, as Freemius names it in the URL.
		 * @param int    $pricing_id Freemius' id of the price: one per licence count and currency.
		 * @return array|null
		 */
		public static function tier_for( array $campaign, $cycle, $pricing_id ) {
			if ( empty( $campaign['tiers'] ) || ! is_array( $campaign['tiers'] ) ) {
				return null;
			}

			foreach ( $campaign['tiers'] as $tier ) {
				if ( $tier['cycle'] === $cycle && in_array( (int) $pricing_id, $tier['pricingIds'], true ) ) {
					return $tier;
				}
			}

			return null;
		}

		/**
		 * One of the sale bar's words from the calendar (the website's own), as plain
		 * text, or '' when the file carries none and this plugin's wording applies.
		 *
		 * @param array  $words The entry's `words`.
		 * @param string $key   `countdown` or `cta`.
		 * @return string
		 */
		private static function word( $words, $key ) {
			$value = isset( $words[ $key ] ) && is_string( $words[ $key ] ) ? sanitize_text_field( $words[ $key ] ) : '';

			return function_exists( 'mb_substr' ) ? mb_substr( $value, 0, 40 ) : substr( $value, 0, 40 );
		}

		/**
		 * "2026-12-10T23:59:59Z" to a timestamp, 0 for anything else.
		 *
		 * @param mixed $value An ISO 8601 UTC instant.
		 * @return int
		 */
		public static function utc( $value ) {
			if ( ! is_string( $value ) || ! preg_match( '/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/', $value ) ) {
				return 0;
			}

			// The round trip rejects dates PHP would roll over, such as Feb 30.
			$date = \DateTimeImmutable::createFromFormat( '!Y-m-d\TH:i:s\Z', $value, new \DateTimeZone( 'UTC' ) );

			return $date && $date->format( 'Y-m-d\TH:i:s\Z' ) === $value ? $date->getTimestamp() : 0;
		}

		/**
		 * The campaign live for a product at a moment, the one ending first when
		 * two overlap. Pure, so it can be tested without WordPress state.
		 *
		 * @param array[] $entries Cleaned entries.
		 * @param string  $product Product slug.
		 * @param int     $now     Timestamp.
		 * @return array|null
		 */
		public static function pick( array $entries, $product, $now ) {
			$live = array();

			foreach ( $entries as $entry ) {
				if ( $product === $entry['product'] && $entry['starts'] <= $now && $now < $entry['ends'] ) {
					$live[] = $entry;
				}
			}

			if ( empty( $live ) ) {
				return null;
			}

			usort(
				$live,
				static function ( $a, $b ) {
					return $a['ends'] - $b['ends'];
				}
			);

			return $live[0];
		}

		/**
		 * Is campaign content switched off on this site?
		 *
		 * `define( 'SOVLIX_DISABLE_CAMPAIGNS', true );` in wp-config.php, for an
		 * agency that wants no sale content on a client's site. Covers every
		 * Sovlix plugin.
		 *
		 * @return bool
		 */
		public static function is_disabled() {
			return defined( 'SOVLIX_DISABLE_CAMPAIGNS' ) && SOVLIX_DISABLE_CAMPAIGNS;
		}

		/**
		 * The campaign live for this plugin now, or null.
		 *
		 * @return array|null
		 */
		public static function active() {
			$campaign = self::is_disabled() ? null : self::pick( self::all(), self::PRODUCT, time() );

			/**
			 * Filters the live campaign. Return null to show none.
			 *
			 * @since 2.2.4
			 *
			 * @param array|null $campaign The cleaned calendar entry, or null.
			 */
			$campaign = apply_filters( 'goodmeet_campaign', $campaign );

			if ( ! is_array( $campaign ) ) {
				return null;
			}

			// A filter may return anything: keep only a complete entry.
			foreach ( array( 'id', 'name', 'product', 'starts', 'ends', 'maxPercent', 'showTimer', 'tone', 'url' ) as $key ) {
				if ( ! isset( $campaign[ $key ] ) ) {
					return null;
				}
			}

			if ( ! is_numeric( $campaign['starts'] ) || ! is_numeric( $campaign['ends'] ) ) {
				return null;
			}

			// Back through the file's own checks, so a filtered entry obeys the same rules.
			return self::clean(
				array(
					'id'         => $campaign['id'],
					'name'       => $campaign['name'],
					'product'    => $campaign['product'],
					'startsAt'   => gmdate( 'Y-m-d\TH:i:s\Z', (int) $campaign['starts'] ),
					'endsAt'     => gmdate( 'Y-m-d\TH:i:s\Z', (int) $campaign['ends'] ),
					'maxPercent' => $campaign['maxPercent'],
					'showTimer'  => (bool) $campaign['showTimer'],
					'tone'       => $campaign['tone'],
					'url'        => $campaign['url'],
					'clock'      => array(
						'cycleHours' => isset( $campaign['cycleHours'] ) ? $campaign['cycleHours'] : self::CLOCK_HOURS,
						'anchor'     => isset( $campaign['anchor'] ) && is_numeric( $campaign['anchor'] ) ? gmdate( 'Y-m-d\TH:i:s\Z', (int) $campaign['anchor'] ) : self::CLOCK_ANCHOR,
					),
					'words'      => array(
						'countdown' => isset( $campaign['countdown'] ) ? $campaign['countdown'] : '',
						'cta'       => isset( $campaign['cta'] ) ? $campaign['cta'] : '',
					),
					'tiers'      => isset( $campaign['tiers'] ) ? $campaign['tiers'] : array(),
				)
			);
		}

		/**
		 * The campaign, for an admin on a site without Pro; null for everyone
		 * else. "Without Pro" is the existing `buy` state: no Pro on disk and no
		 * licence. An owner (Pro switched off, unlicensed or not installed)
		 * keeps the Activate, licence or Download card and never sees a sale.
		 *
		 * @return array|null
		 */
		public static function for_current_user() {
			if ( ! current_user_can( 'manage_options' ) || ! function_exists( 'goodmeet_pro_state' ) || 'buy' !== goodmeet_pro_state() ) {
				return null;
			}

			return self::active();
		}

		/**
		 * Is this request one of the plugin's own screens that may carry the bar?
		 *
		 * @return bool
		 */
		public static function on_plugin_screen() {
			$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;

			if ( ! $screen || false === strpos( $screen->id, 'goodmeet' ) ) {
				return false;
			}

			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only page-slug check, no state change.
			$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';

			/*
			 * The Upgrade page carries campaign content only over its pricing
			 * table, and only for a campaign with tiers: that is when the table
			 * shows the sale prices. There it is the sale header, not the bar
			 * (bar_visible(), header_visible()). Never over the checkout, and
			 * never for a campaign without tiers, which leaves the page alone.
			 */
			if ( self::PRICING_PAGE === $page ) {
				return self::on_pricing_table() && self::has_tiers( self::active() );
			}

			return ! in_array( $page, self::EXCLUDED_PAGES, true );
		}

		/**
		 * Is this request the Upgrade page's pricing table? Not its checkout
		 * step, and not the free-trial view of the table, which sells no plan.
		 *
		 * @return bool
		 */
		public static function on_pricing_table() {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only page-slug check, no state change.
			$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';

			/*
			 * Freemius decides the view from $_REQUEST: the checkout on exactly
			 * `checkout=true`, a trial on `true` or any number equal to 1. The
			 * same two tests here, so this never disagrees with the page drawn.
			 */
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only check of which view of the page this is.
			$checkout = isset( $_REQUEST['checkout'] ) && is_scalar( $_REQUEST['checkout'] ) ? sanitize_text_field( wp_unslash( (string) $_REQUEST['checkout'] ) ) : '';
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only check of which view of the page this is.
			$trial = isset( $_REQUEST['trial'] ) && is_scalar( $_REQUEST['trial'] ) ? sanitize_text_field( wp_unslash( (string) $_REQUEST['trial'] ) ) : '';

			return self::PRICING_PAGE === $page && 'true' !== $checkout && ! self::is_on( $trial );
		}

		/**
		 * Is a request flag switched on, the way Freemius reads one: the word
		 * `true` in any case, or a number equal to 1 (`1`, `01`, `1.0`).
		 *
		 * @param string $value The flag's raw value.
		 * @return bool
		 */
		public static function is_on( $value ) {
			$value = strtolower( trim( (string) $value ) );

			return 'true' === $value || ( is_numeric( $value ) && 1.0 === (float) $value );
		}

		/**
		 * Is a campaign running for this user on this screen, closed bar or not?
		 *
		 * The plugin's own upgrade notice steps aside for the whole campaign, not
		 * only while the bar shows: somebody who closed the sale bar should not be
		 * handed another promotion in its place.
		 *
		 * @return bool
		 */
		public static function promo_running() {
			return self::on_plugin_screen() && null !== self::for_current_user();
		}

		/**
		 * Campaign ids this user closed the bar for, newest last.
		 *
		 * A list, not one id, so closing an overlapping flash sale does not bring
		 * back a longer campaign closed before it, and another Sovlix plugin's
		 * close does not overwrite this one's.
		 *
		 * @return string[]
		 */
		public static function dismissed_ids() {
			$stored = get_user_meta( get_current_user_id(), self::DISMISS_META, true );

			if ( is_string( $stored ) && '' !== $stored ) {
				return array( $stored );
			}

			return is_array( $stored ) ? array_values( array_filter( $stored, 'is_string' ) ) : array();
		}

		/**
		 * Remember that this user closed the bar for a campaign. Keeps the last ten.
		 *
		 * @param string $id Campaign id.
		 * @return void
		 */
		public static function dismiss( $id ) {
			$ids   = array_diff( self::dismissed_ids(), array( $id ) );
			$ids[] = $id;

			update_user_meta( get_current_user_id(), self::DISMISS_META, array_slice( array_values( $ids ), -10 ) );
		}

		/**
		 * Should the top bar show on this request?
		 *
		 * @return bool
		 */
		public static function bar_visible() {
			// The Upgrade page's pricing table carries the sale header instead (header_visible()).
			if ( ! self::on_plugin_screen() || self::on_pricing_table() ) {
				return false;
			}

			$campaign = self::for_current_user();

			return null !== $campaign && ! in_array( $campaign['id'], self::dismissed_ids(), true );
		}

		/**
		 * Should the sale header show on this request?
		 *
		 * The header is the Upgrade page's own heading during a campaign with
		 * tiers: the campaign's name, its offer and its clock, above the table
		 * that shows the sale prices. It is part of that page, not a notice, so it
		 * has no close control and does not read the bar's dismissals: somebody
		 * who opens the pricing page is there to see what is on offer.
		 *
		 * @return bool
		 */
		public static function header_visible() {
			return self::on_pricing_table() && self::has_tiers( self::for_current_user() );
		}

		/**
		 * Where a campaign button leads: the sale bar's link and the Get Pro
		 * popup's button.
		 *
		 * The plugin's own Upgrade page when the campaign has tiers, since that
		 * page then shows the sale prices and its checkout applies the coupon
		 * (Admin\Goodmeet_Sale_Pricing). Only when Freemius registered that page:
		 * goodmeet_upgrade_url() makes that test (pricing page visible, not
		 * white-labelled) and answers with a public page otherwise, so its answer
		 * is used only when it is the Upgrade page itself. In every other case the
		 * campaign's own sovlix.com page, as before.
		 *
		 * Nothing is counted on the way: this plugin keeps no click counts.
		 *
		 * Returned raw. The popup reads it from wp_localize_script(), which does
		 * not decode entities inside a nested array, so escape it where it is
		 * printed (esc_url() in the bar).
		 *
		 * @param array $campaign The live campaign, a cleaned entry.
		 * @return string Unescaped URL.
		 */
		public static function button_url( array $campaign ) {
			$fallback = isset( $campaign['url'] ) ? (string) $campaign['url'] : '';

			if ( ! self::has_tiers( $campaign ) || ! function_exists( 'goodmeet_upgrade_url' ) ) {
				return $fallback;
			}

			// Until the opt-in screen is answered Freemius adds none of its submenu pages, and the bar sits above that screen.
			if ( function_exists( 'goodmeet_fs' ) ) {
				$fs = goodmeet_fs();

				if ( is_object( $fs ) && method_exists( $fs, 'is_activation_mode' ) && $fs->is_activation_mode() ) {
					return $fallback;
				}
			}

			$upgrade = (string) goodmeet_upgrade_url();

			return false !== strpos( $upgrade, 'page=' . self::PRICING_PAGE ) ? $upgrade : $fallback;
		}

		/**
		 * What the admin app needs (`goodmeetMeetingsData.campaign`), or null.
		 *
		 * @return array|null
		 */
		public static function for_js() {
			$campaign = self::for_current_user();

			if ( null === $campaign ) {
				return null;
			}

			return array(
				'id'         => $campaign['id'],
				'name'       => $campaign['name'],
				'endsAt'     => gmdate( 'Y-m-d\TH:i:s\Z', $campaign['ends'] ),
				'maxPercent' => $campaign['maxPercent'],
				'showTimer'  => $campaign['showTimer'],
				'tone'       => $campaign['tone'],
				'cycleHours' => $campaign['cycleHours'],
				'anchor'     => gmdate( 'Y-m-d\TH:i:s\Z', $campaign['anchor'] ),
				'countdown'  => self::countdown_words( $campaign ),
				'cta'        => self::cta_words( $campaign ),
				'url'        => self::button_url( $campaign ),
			);
		}

		/**
		 * "The Countdown Is On": words the website chose beside the clock, or this
		 * plugin's translation when they are the default (or missing), so a site in
		 * another language reads them in its own.
		 *
		 * @param array $campaign A cleaned entry.
		 * @return string
		 */
		public static function countdown_words( $campaign ) {
			return ! empty( $campaign['countdown'] ) && 'The Countdown Is On' !== $campaign['countdown'] ? $campaign['countdown'] : __( 'The Countdown Is On', 'goodmeet' );
		}

		/**
		 * "Get the deal": the sale bar's button, in the website's words when it chose
		 * others, else this plugin's translation.
		 *
		 * @param array $campaign A cleaned entry.
		 * @return string
		 */
		public static function cta_words( $campaign ) {
			return ! empty( $campaign['cta'] ) && 'Get the deal' !== $campaign['cta'] ? $campaign['cta'] : __( 'Get the deal', 'goodmeet' );
		}
	}
}
