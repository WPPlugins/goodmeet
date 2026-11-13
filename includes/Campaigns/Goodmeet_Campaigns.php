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
 * sale button links straight to the pricing page: this plugin keeps no
 * click counts. The dismiss key stays shared with every Sovlix plugin.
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
		 * hero, and the pricing page is the checkout itself.
		 *
		 * @var string[]
		 */
		const EXCLUDED_PAGES = array(
			'goodmeet-get-started',
			'goodmeet-pricing',
		);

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
			);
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

			return ! in_array( $page, self::EXCLUDED_PAGES, true );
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
			if ( ! self::on_plugin_screen() ) {
				return false;
			}

			$campaign = self::for_current_user();

			return null !== $campaign && ! in_array( $campaign['id'], self::dismissed_ids(), true );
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
				'url'        => $campaign['url'],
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
