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
					'ajaxUrl' => admin_url( 'admin-ajax.php' ),
					'action'  => self::DISMISS_ACTION,
					'nonce'   => wp_create_nonce( self::DISMISS_ACTION ),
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
			$classes  = 'goodmeet-cbar goodmeet-cbar--' . sanitize_html_class( $campaign['tone'] );
			?>
			<div class="<?php echo esc_attr( $classes ); ?>" role="region" aria-label="<?php echo esc_attr_x( 'Sale', 'screen reader name of the discount campaign bar', 'goodmeet' ); ?>" data-campaign="<?php echo esc_attr( $campaign['id'] ); ?>" data-ends="<?php echo esc_attr( gmdate( 'Y-m-d\TH:i:s\Z', $campaign['ends'] ) ); ?>" data-cycle="<?php echo esc_attr( (string) $campaign['cycleHours'] ); ?>" data-anchor="<?php echo esc_attr( gmdate( 'Y-m-d\TH:i:s\Z', $campaign['anchor'] ) ); ?>">
				<p class="goodmeet-cbar__offer">
					<svg class="goodmeet-cbar__flame" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
					<span class="goodmeet-cbar__name"><?php echo esc_html( $campaign['name'] ); ?></span>
					<span class="goodmeet-cbar__dot" aria-hidden="true"></span>
					<span class="goodmeet-cbar__deal">
						<?php
						printf(
							/* translators: %s: the sale's largest discount with its percent sign, for example "42%". */
							esc_html__( 'Save up to %s', 'goodmeet' ),
							'<b>' . esc_html( (int) $campaign['maxPercent'] . '%' ) . '</b>' // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped on this line.
						);
						?>
						<span class="goodmeet-cbar__long">
							<?php
							/* translators: %s: the add-on's name. Follows "Save up to 42%"; hidden on phones. */
							echo esc_html( sprintf( __( 'on %s', 'goodmeet' ), 'GoodMeet Pro' ) );
							?>
						</span>
					</span>
				</p>
				<?php if ( $campaign['showTimer'] ) : ?>
					<div class="goodmeet-cbar__when">
						<span class="goodmeet-cbar__on"><?php echo esc_html( Goodmeet_Campaigns::countdown_words( $campaign ) ); ?></span>
						<span class="goodmeet-cbar__clock" aria-hidden="true"></span>
					</div>
				<?php endif; ?>
				<div class="goodmeet-cbar__end">
					<a class="goodmeet-cbar__cta" href="<?php echo esc_url( Goodmeet_Campaigns::button_url( $campaign ) ); ?>"><?php echo esc_html( Goodmeet_Campaigns::cta_words( $campaign ) ); ?><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
					<button type="button" class="goodmeet-cbar__close" aria-label="<?php esc_attr_e( 'Dismiss for this sale', 'goodmeet' ); ?>">
						<svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
					</button>
				</div>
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
