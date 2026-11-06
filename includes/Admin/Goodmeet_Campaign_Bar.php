<?php
/**
 * Goodmeet_Campaign_Bar Class
 *
 * The sovlix.com campaign bar at the top of GoodMeet's own screens, while a
 * campaign from the bundled calendar runs (Campaigns\Goodmeet_Campaigns). Only
 * for an admin on a site without Pro, only on this plugin's screens, closable
 * per campaign. No remote calls: everything it shows is in the plugin.
 *
 * PHP-rendered on `in_admin_header`, above the help strip, so a React root
 * cannot replace it. Ported from MeetingHub. The clock and the close button are a few lines of
 * plain script, no React, so the bar also works on screens with their own
 * bundle.
 *
 * @package SOVLIX\GOODMEET\Admin
 */

namespace SOVLIX\GOODMEET\Admin;

use SOVLIX\GOODMEET\Campaigns\Goodmeet_Campaigns;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'SOVLIX\GOODMEET\Admin\Goodmeet_Campaign_Bar' ) ) {
	/**
	 * Goodmeet_Campaign_Bar Class
	 */
	class Goodmeet_Campaign_Bar {

		/**
		 * AJAX action and nonce name of the close button.
		 *
		 * @var string
		 */
		const DISMISS_ACTION = 'goodmeet_dismiss_campaign';

		/**
		 * Wire up the bar.
		 */
		public function __construct() {
			add_action( 'in_admin_header', array( $this, 'render' ), 5 );
			add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
		}

		/**
		 * The bar's stylesheet and script, only where the bar will appear.
		 *
		 * @return void
		 */
		public function enqueue_assets() {
			if ( ! Goodmeet_Campaigns::bar_visible() ) {
				return;
			}

			foreach ( array( 'css/campaign-bar.css', 'js/campaign-bar.js' ) as $file ) {
				$path = GOODMEET_PATH . '/assets/' . $file;
				$ver  = file_exists( $path ) ? (string) filemtime( $path ) : GOODMEET_VERSION;

				if ( '.css' === substr( $file, -4 ) ) {
					wp_enqueue_style( 'goodmeet-campaign-bar', GOODMEET_ASSETS . '/' . $file, array(), $ver );
				} else {
					wp_enqueue_script( 'goodmeet-campaign-bar', GOODMEET_ASSETS . '/' . $file, array(), $ver, true );
				}
			}

			wp_localize_script(
				'goodmeet-campaign-bar',
				'goodmeetCampaignBar',
				array(
					'ajaxUrl'    => admin_url( 'admin-ajax.php' ),
					'action'     => self::DISMISS_ACTION,
					'nonce'      => wp_create_nonce( self::DISMISS_ACTION ),
					'finalHours' => Goodmeet_Campaigns::FINAL_HOURS,
					'endingSoon' => __( 'Ending soon', 'goodmeet' ),
				)
			);
		}

		/**
		 * Print the bar.
		 *
		 * @return void
		 */
		public function render() {
			if ( ! Goodmeet_Campaigns::bar_visible() ) {
				return;
			}

			$campaign = Goodmeet_Campaigns::for_current_user();
			$ends_iso = gmdate( 'Y-m-d\TH:i:s\Z', $campaign['ends'] );
			// The final stretch is a timer state, as on sovlix.com: with the timer off the bar keeps its date.
			$is_final = $campaign['showTimer'] && $campaign['ends'] - time() <= Goodmeet_Campaigns::FINAL_HOURS * HOUR_IN_SECONDS;
			$end_text = $is_final
				? __( 'Ending soon', 'goodmeet' )
				/* translators: %s: the campaign's last day, for example "Dec 10". */
				: sprintf( __( 'Ends %s', 'goodmeet' ), wp_date( 'M j', $campaign['ends'], new \DateTimeZone( 'UTC' ) ) );
			$classes = 'goodmeet-cbar goodmeet-cbar--' . $campaign['tone'] . ( $is_final ? ' is-final' : '' );
			?>
			<div class="<?php echo esc_attr( $classes ); ?>" role="region" aria-label="<?php echo esc_attr_x( 'Sale', 'screen reader name of the discount campaign bar', 'goodmeet' ); ?>" data-campaign="<?php echo esc_attr( $campaign['id'] ); ?>" data-ends="<?php echo esc_attr( $ends_iso ); ?>">
				<p class="goodmeet-cbar__msg">
					<img class="goodmeet-cbar__icon" src="<?php echo esc_url( GOODMEET_ASSETS . '/img/campaign-fire.png' ); ?>" width="18" height="18" alt="" />
					<span>
						<?php
						printf(
							/* translators: 1: campaign name, for example "Black Friday". 2: largest discount, a whole number. */
							esc_html__( '%1$s: up to %2$d%% off GoodMeet Pro', 'goodmeet' ),
							'<b>' . esc_html( $campaign['name'] ) . '</b>', // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped on this line.
							(int) $campaign['maxPercent']
						);
						?>
					</span>
					<span class="goodmeet-cbar__when">
						<span class="goodmeet-cbar__end"><?php echo esc_html( $end_text ); ?></span>
						<?php if ( $campaign['showTimer'] ) : ?>
							<span class="goodmeet-cbar__sep" aria-hidden="true">&middot;</span>
							<span class="goodmeet-cbar__clock" aria-hidden="true"></span>
						<?php endif; ?>
					</span>
				</p>
				<a class="goodmeet-cbar__cta" href="<?php echo esc_url( $campaign['url'] ); ?>"><?php esc_html_e( 'Get the deal', 'goodmeet' ); ?></a>
				<button type="button" class="goodmeet-cbar__close" aria-label="<?php esc_attr_e( 'Dismiss for this sale', 'goodmeet' ); ?>">
					<svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
				</button>
			</div>
			<?php
		}

		/**
		 * AJAX: remember that this user closed this campaign's bar.
		 *
		 * Stores the campaign id, not a flag, so the next campaign shows again.
		 *
		 * @return void
		 */
		public static function handle_dismiss() {
			check_ajax_referer( self::DISMISS_ACTION, 'nonce' );

			if ( ! current_user_can( 'manage_options' ) ) {
				wp_send_json_error( array( 'message' => 'Insufficient permissions' ), 403 );
			}

			$id       = isset( $_POST['campaign'] ) ? sanitize_key( wp_unslash( $_POST['campaign'] ) ) : '';
			$campaign = Goodmeet_Campaigns::active();

			if ( null === $campaign || $campaign['id'] !== $id ) {
				wp_send_json_error( array( 'message' => 'Unknown campaign' ), 400 );
			}

			Goodmeet_Campaigns::dismiss( $id );

			wp_send_json_success();
		}
	}
}
