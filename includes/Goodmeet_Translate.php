<?php
/**
 * Handles translatable strings for goodmeet.
 *
 * This class provides an array of commonly used time-related terms
 * that can be translated into different languages using WordPress internationalization functions.
 *
 * @since 1.20.4
 * @package SOVLIX\GOODMEET
 */

namespace SOVLIX\GOODMEET;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Goodmeet_Translate' ) ) {
	/**
	 * Provides translatable strings for time-related terms.
	 *
	 * @since 1.2.0
	 */
	class Goodmeet_Translate {

		/**
		 * Retrieves an array of translatable time-related terms.
		 *
		 * @since 1.2.0
		 * @return array List of translatable strings.
		 */
		public static function strings() {
			return array(
				'day'                            => __( 'Day', 'goodmeet' ),
				'days'                           => __( 'Days', 'goodmeet' ),
				'hour'                           => __( 'Hour', 'goodmeet' ),
				'hours'                          => __( 'Hours', 'goodmeet' ),
				'minute'                         => __( 'Minute', 'goodmeet' ),
				'minutes'                        => __( 'Minutes', 'goodmeet' ),
				'second'                         => __( 'Second', 'goodmeet' ),
				'seconds'                        => __( 'Seconds', 'goodmeet' ),
				'are_you_sure_you_want_to_end'   => __( 'Are you sure you want to end this meeting or webinar?', 'goodmeet' ),
				'are_you_sure_you_want_to_start' => __( 'Are you sure you want to Start this meeting?', 'goodmeet' ),
			);
		}
	}
}
