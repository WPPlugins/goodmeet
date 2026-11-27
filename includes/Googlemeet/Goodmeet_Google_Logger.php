<?php
/**
 * File: Goodmeet_Google_Logger.php
 *
 * A logger for the Google API client that writes nothing, so the client never
 * builds its default Monolog logger.
 *
 * @package SOVLIX\GOODMEET
 */

namespace SOVLIX\GOODMEET\Googlemeet;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class Goodmeet_Google_Logger
 *
 * Without a logger the Google client creates a Monolog 3 logger on every token
 * refresh. Monolog 3 needs psr/log 3, and another plugin often loads psr/log 1
 * first, which is a fatal error nothing can catch. The signatures below (an
 * untyped message and a void return) fit psr/log 1, 2 and 3, so this class
 * loads with whichever version another plugin brought.
 *
 * Attach it with Goodmeet_Meet::set_own_logger(), which checks the interface first.
 */
class Goodmeet_Google_Logger implements \Psr\Log\LoggerInterface {

	/**
	 * System is unusable.
	 *
	 * @param string|\Stringable $message Message.
	 * @param array              $context Context.
	 */
	public function emergency( $message, array $context = array() ): void {}

	/**
	 * Action must be taken immediately.
	 *
	 * @param string|\Stringable $message Message.
	 * @param array              $context Context.
	 */
	public function alert( $message, array $context = array() ): void {}

	/**
	 * Critical conditions.
	 *
	 * @param string|\Stringable $message Message.
	 * @param array              $context Context.
	 */
	public function critical( $message, array $context = array() ): void {}

	/**
	 * Runtime errors.
	 *
	 * @param string|\Stringable $message Message.
	 * @param array              $context Context.
	 */
	public function error( $message, array $context = array() ): void {}

	/**
	 * Exceptional occurrences that are not errors.
	 *
	 * @param string|\Stringable $message Message.
	 * @param array              $context Context.
	 */
	public function warning( $message, array $context = array() ): void {}

	/**
	 * Normal but significant events.
	 *
	 * @param string|\Stringable $message Message.
	 * @param array              $context Context.
	 */
	public function notice( $message, array $context = array() ): void {}

	/**
	 * Interesting events.
	 *
	 * @param string|\Stringable $message Message.
	 * @param array              $context Context.
	 */
	public function info( $message, array $context = array() ): void {}

	/**
	 * Detailed debug information.
	 *
	 * @param string|\Stringable $message Message.
	 * @param array              $context Context.
	 */
	public function debug( $message, array $context = array() ): void {}

	/**
	 * Logs with an arbitrary level.
	 *
	 * @param mixed              $level   Level.
	 * @param string|\Stringable $message Message.
	 * @param array              $context Context.
	 */
	public function log( $level, $message, array $context = array() ): void {}
}
