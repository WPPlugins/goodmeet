<?php
/**
 * Goodmeet_Upgrade_Notice Class
 *
 * Static, local, dismissible upgrade notice on the plugin's own admin pages.
 * No remote calls, no tracking - contrast with the removed Promo SDK.
 *
 * @package SOVLIX\GOODMEET\Admin
 */

namespace SOVLIX\GOODMEET\Admin;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Goodmeet_Upgrade_Notice' ) ) {
	/**
	 * Goodmeet_Upgrade_Notice Class
	 */
	class Goodmeet_Upgrade_Notice {

		/**
		 * User meta key used to remember dismissal.
		 *
		 * @var string
		 */
		const DISMISS_META_KEY = 'goodmeet_upgrade_notice_dismissed';

		/**
		 * Constructor.
		 */
		public function __construct() {
			add_action( 'admin_notices', array( $this, 'render' ) );
		}

		/**
		 * Render the notice, only on the plugin's own admin pages.
		 *
		 * @return void
		 */
		public function render() {
			$screen = get_current_screen();

			if ( ! $screen || false === strpos( $screen->id, 'goodmeet' ) ) {
				return;
			}

			if ( ! current_user_can( 'manage_options' ) ) {
				return;
			}

			// Nothing to sell once Pro is licensed and current; an outdated Pro has its own notice.
			$cta = goodmeet_pro_cta();
			if ( 'pro' === $cta['state'] || 'update' === $cta['state'] ) {
				return;
			}

			// A sovlix.com sale has its own bar; one promotion at a time.
			if ( \SOVLIX\GOODMEET\Campaigns\Goodmeet_Campaigns::promo_running() ) {
				return;
			}

			$user_id = get_current_user_id();
			if ( get_user_meta( $user_id, self::DISMISS_META_KEY, true ) ) {
				return;
			}
			?>
			<div class="notice notice-info is-dismissible goodmeet-upgrade-notice" data-nonce="<?php echo esc_attr( wp_create_nonce( 'goodmeet_dismiss_upgrade_notice' ) ); ?>">
				<p>
					<?php
					if ( 'buy' === $cta['state'] ) {
						printf(
							/* translators: %s: link to the GoodMeet Pro pricing page. */
							esc_html__( 'Need co-hosts, recurring meetings, or attendee registration? Check out %s.', 'goodmeet' ),
							'<a href="https://sovlix.com/goodmeet-pricing/" target="_blank" rel="noopener noreferrer">' . esc_html__( 'GoodMeet Pro', 'goodmeet' ) . '</a>'
						);
					} else {
						// Pro is on the site already: say what is missing and link the fix.
						printf(
							'%1$s. <a href="%2$s">%3$s</a>',
							esc_html( $cta['title'] ),
							esc_url( $cta['url'] ),
							esc_html( $cta['label'] )
						);
					}
					?>
				</p>
			</div>
			<?php
		}

		/**
		 * AJAX handler: remember the dismissal for the current user.
		 *
		 * @return void
		 */
		public static function handle_dismiss() {
			if ( ! isset( $_POST['nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['nonce'] ), 'goodmeet_dismiss_upgrade_notice' ) ) {
				wp_send_json_error( array( 'message' => 'Invalid nonce' ) );
				return;
			}

			if ( ! current_user_can( 'manage_options' ) ) {
				wp_send_json_error( array( 'message' => 'Insufficient permissions' ) );
				return;
			}

			update_user_meta( get_current_user_id(), self::DISMISS_META_KEY, time() );

			wp_send_json_success();
		}
	}
}
