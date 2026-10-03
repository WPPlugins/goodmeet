<?php
/**
 * Goodmeet_Classroom Class
 *
 * Google Classroom: settings, access, and posting meetings to a class stream.
 *
 * @package SOVLIX\GOODMEET\Classroom
 */

namespace SOVLIX\GOODMEET\Classroom;

use SOVLIX\GOODMEET\Googlemeet\Goodmeet_Meet;
use WP_Error;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Goodmeet_Classroom' ) ) {
	/**
	 * Goodmeet_Classroom Class
	 *
	 * @since 2.1.0
	 */
	class Goodmeet_Classroom {

		/**
		 * Option holding the Classroom settings.
		 *
		 * @var string
		 */
		const OPTION = 'goodmeet_classroom_settings';

		/**
		 * Post meta holding the announcement posted for a meeting.
		 *
		 * @var string
		 */
		const POST_META = 'goodmeet_classroom_post';

		/**
		 * Meeting setting holding the linked class.
		 *
		 * @var string
		 */
		const MEETING_KEY = 'classroom_course_id';

		/**
		 * Nonce action and prefix of the OAuth state for Classroom consent.
		 *
		 * @var string
		 */
		const CONSENT_ACTION = 'goodmeet_classroom_consent';

		/**
		 * Scopes the Classroom features use.
		 *
		 * @var string[]
		 */
		const SCOPES = array(
			'https://www.googleapis.com/auth/classroom.courses.readonly',
			'https://www.googleapis.com/auth/classroom.rosters.readonly',
			'https://www.googleapis.com/auth/classroom.profile.emails',
			'https://www.googleapis.com/auth/classroom.announcements',
		);

		/**
		 * Constructor. Registers hooks.
		 */
		public function __construct() {
			add_filter( 'goodmeet_google_scopes', array( $this, 'add_scopes' ) );
			add_action( 'goodmeet_after_meeting_created', array( $this, 'on_meeting_saved' ), 10, 1 );
			add_action( 'goodmeet_after_meeting_updated', array( $this, 'on_meeting_saved' ), 10, 1 );
			add_action( 'goodmeet_before_meeting_deleted', array( $this, 'on_meeting_deleted' ), 10, 1 );
		}

		/**
		 * Saved settings with defaults.
		 *
		 * @return array
		 */
		public static function get_settings() {
			$saved = get_option( self::OPTION, array() );

			return wp_parse_args(
				is_array( $saved ) ? $saved : array(),
				array( 'enabled' => false )
			);
		}

		/**
		 * Save settings.
		 *
		 * @param array $data Raw settings.
		 * @return array Saved settings.
		 */
		public static function save_settings( $data ) {
			$settings = array(
				'enabled' => ! empty( $data['enabled'] ),
			);

			update_option( self::OPTION, $settings, false );

			return $settings;
		}

		/**
		 * Whether Classroom is switched on.
		 *
		 * @return bool
		 */
		public static function is_enabled() {
			$settings = self::get_settings();

			return (bool) $settings['enabled'];
		}

		/**
		 * Whether Google granted every Classroom scope to the stored token.
		 *
		 * @return bool
		 */
		public static function is_granted() {
			$granted = Goodmeet_Meet::get_instance()->get_granted_scopes();

			return ! array_diff( self::scopes(), $granted );
		}

		/**
		 * Scopes Classroom needs on this site.
		 *
		 * @return string[]
		 */
		public static function scopes() {
			/**
			 * Filters the Google scopes the Classroom features need.
			 *
			 * @param string[] $scopes Scope URLs.
			 */
			return array_values( array_unique( (array) apply_filters( 'goodmeet_classroom_scopes', self::SCOPES ) ) );
		}

		/**
		 * Consent screen URL asking for the Classroom scopes.
		 *
		 * @return string
		 */
		public static function consent_url() {
			return Goodmeet_Meet::get_instance()->get_consent_screen_url( 'goodmeet_classroom.' . wp_create_nonce( self::CONSENT_ACTION ) );
		}

		/**
		 * Whether an OAuth state came from this site's Classroom consent link.
		 *
		 * @param string $state State returned by Google.
		 * @return bool
		 */
		public static function is_consent_state( $state ) {
			if ( 0 !== strpos( (string) $state, 'goodmeet_classroom.' ) || ! current_user_can( 'manage_options' ) ) {
				return false;
			}

			$nonce = substr( (string) $state, strlen( 'goodmeet_classroom.' ) );

			return false !== wp_verify_nonce( $nonce, self::CONSENT_ACTION );
		}

		/**
		 * Add the Classroom scopes while Classroom is switched on.
		 *
		 * @param string[] $scopes Scopes.
		 * @return string[]
		 */
		public function add_scopes( $scopes ) {
			if ( self::is_enabled() ) {
				$scopes = array_merge( (array) $scopes, self::scopes() );
			}

			return $scopes;
		}

		/**
		 * API client authorized for a meeting.
		 *
		 * @param int $meeting_id Meeting post ID, 0 for site-level calls.
		 * @return Goodmeet_Classroom_Client
		 */
		public static function client( $meeting_id = 0 ) {
			/**
			 * Filters the access token used for Google Classroom calls.
			 *
			 * @param string $token      Access token of the connected Google account.
			 * @param int    $meeting_id Meeting post ID, 0 for site-level calls.
			 */
			$token = apply_filters( 'goodmeet_classroom_access_token', Goodmeet_Meet::get_instance()->get_access_token(), (int) $meeting_id );

			return new Goodmeet_Classroom_Client( $token );
		}

		/**
		 * Active classes, cached briefly.
		 *
		 * @param bool $refresh Skip the cache.
		 * @return array|WP_Error
		 */
		public static function get_courses( $refresh = false ) {
			$cached = get_transient( 'goodmeet_classroom_courses' );

			if ( ! $refresh && is_array( $cached ) ) {
				return $cached;
			}

			$courses = self::client()->list_courses();

			if ( is_wp_error( $courses ) ) {
				return $courses;
			}

			$courses = array_map(
				static function ( $course ) {
					return array(
						'id'      => isset( $course['id'] ) ? (string) $course['id'] : '',
						'name'    => isset( $course['name'] ) ? (string) $course['name'] : '',
						'section' => isset( $course['section'] ) ? (string) $course['section'] : '',
						'room'    => isset( $course['room'] ) ? (string) $course['room'] : '',
						'subject' => isset( $course['descriptionHeading'] ) ? (string) $course['descriptionHeading'] : '',
						'about'   => isset( $course['description'] ) ? (string) $course['description'] : '',
						'code'    => isset( $course['enrollmentCode'] ) ? (string) $course['enrollmentCode'] : '',
						'link'    => isset( $course['alternateLink'] ) ? esc_url_raw( $course['alternateLink'] ) : '',
						'updated' => isset( $course['updateTime'] ) ? (string) $course['updateTime'] : '',
						'state'   => isset( $course['courseState'] ) ? (string) $course['courseState'] : 'ACTIVE',
					);
				},
				$courses
			);

			set_transient( 'goodmeet_classroom_courses', $courses, 15 * MINUTE_IN_SECONDS );

			return $courses;
		}

		/**
		 * Students of a class, cached briefly.
		 *
		 * @param string $course_id Course ID.
		 * @param bool   $refresh   Skip the cache.
		 * @return array|WP_Error
		 */
		public static function get_students( $course_id, $refresh = false ) {
			$key    = 'goodmeet_classroom_students_' . md5( $course_id );
			$cached = get_transient( $key );

			if ( ! $refresh && is_array( $cached ) ) {
				return $cached;
			}

			$students = self::client()->list_students( $course_id );

			if ( is_wp_error( $students ) ) {
				return $students;
			}

			$students = array_map(
				static function ( $student ) {
					$profile = isset( $student['profile'] ) ? $student['profile'] : array();

					return array(
						'id'    => isset( $student['userId'] ) ? (string) $student['userId'] : '',
						'name'  => isset( $profile['name']['fullName'] ) ? (string) $profile['name']['fullName'] : '',
						'email' => isset( $profile['emailAddress'] ) ? sanitize_email( $profile['emailAddress'] ) : '',
						'photo' => isset( $profile['photoUrl'] ) ? esc_url_raw( $profile['photoUrl'] ) : '',
					);
				},
				$students
			);

			set_transient( $key, $students, 15 * MINUTE_IN_SECONDS );

			return $students;
		}

		/**
		 * Keep the class link on a meeting's settings, drop class keys this
		 * plugin does not handle.
		 *
		 * @param array $settings Meeting settings.
		 * @return array
		 */
		public static function sanitize_meeting_settings( $settings ) {
			$raw = $settings;

			$course_id = isset( $settings[ self::MEETING_KEY ] ) ? preg_replace( '/[^0-9]/', '', (string) $settings[ self::MEETING_KEY ] ) : '';

			foreach ( array_keys( $settings ) as $key ) {
				if ( 0 === strpos( (string) $key, 'classroom_' ) ) {
					unset( $settings[ $key ] );
				}
			}

			// The Classroom connection is the site's: only its admins link classes here.
			if ( '' !== $course_id && current_user_can( 'manage_options' ) ) {
				$settings[ self::MEETING_KEY ] = $course_id;
			}

			/**
			 * Filters a meeting's Classroom settings before they are saved.
			 *
			 * @param array $settings Settings with the class link kept.
			 * @param array $raw      Settings as posted.
			 */
			return apply_filters( 'goodmeet_classroom_meeting_meta', $settings, $raw );
		}

		/**
		 * Post or update the class announcement after a meeting is saved.
		 *
		 * @param int $meeting_id Meeting post ID.
		 * @return void
		 */
		public function on_meeting_saved( $meeting_id ) {
			if ( self::is_enabled() ) {
				self::sync_meeting( (int) $meeting_id );
			}
		}

		/**
		 * Remove the class announcement before a meeting is deleted.
		 *
		 * @param int $meeting_id Meeting post ID.
		 * @return void
		 */
		public function on_meeting_deleted( $meeting_id ) {
			$post = self::get_post_record( (int) $meeting_id );

			if ( ! empty( $post['course_id'] ) && ! empty( $post['announcement_id'] ) ) {
				self::client( $meeting_id )->delete_announcement( $post['course_id'], $post['announcement_id'] );
			}
		}

		/**
		 * The announcement record stored on a meeting.
		 *
		 * @param int $meeting_id Meeting post ID.
		 * @return array
		 */
		public static function get_post_record( $meeting_id ) {
			$record = get_post_meta( $meeting_id, self::POST_META, true );

			return wp_parse_args(
				is_array( $record ) ? $record : array(),
				array(
					'course_id'       => '',
					'announcement_id' => '',
					'status'          => '',
					'error'           => '',
					'link'            => '',
					'updated'         => 0,
				)
			);
		}

		/**
		 * Bring a meeting's class announcement in line with the meeting.
		 *
		 * @param int $meeting_id Meeting post ID.
		 * @return array The stored announcement record.
		 */
		public static function sync_meeting( $meeting_id ) {
			$settings = maybe_unserialize( get_post_meta( $meeting_id, 'goodmeet__meeting_settings', true ) );
			$settings = is_array( $settings ) ? $settings : array();

			/**
			 * Short-circuits posting a meeting to Classroom.
			 *
			 * Return a record array (the shape get_post_record() returns) to
			 * handle the posting elsewhere; null keeps the default below.
			 *
			 * @param array|null $record     Null by default.
			 * @param int        $meeting_id Meeting post ID.
			 * @param array      $settings   Meeting settings.
			 */
			$handled = apply_filters( 'goodmeet_classroom_pre_sync_meeting', null, $meeting_id, $settings );

			if ( is_array( $handled ) ) {
				return $handled;
			}

			$course_id = isset( $settings[ self::MEETING_KEY ] ) ? (string) $settings[ self::MEETING_KEY ] : '';
			$record    = self::get_post_record( $meeting_id );
			$client    = self::client( $meeting_id );

			// The class changed or was removed: take the old announcement down.
			if ( $record['announcement_id'] && $record['course_id'] !== $course_id ) {
				$client->delete_announcement( $record['course_id'], $record['announcement_id'] );
				$record['announcement_id'] = '';
				$record['link']            = '';
			}

			if ( '' === $course_id ) {
				delete_post_meta( $meeting_id, self::POST_META );
				return self::get_post_record( $meeting_id );
			}

			$text = self::announcement_text( $meeting_id, $settings );

			if ( $record['announcement_id'] ) {
				$result = $client->update_announcement_text( $course_id, $record['announcement_id'], $text );

				// Deleted in Classroom by hand: post a fresh one.
				if ( is_wp_error( $result ) && 404 === (int) self::error_status( $result ) ) {
					$record['announcement_id'] = '';
				}
			}

			if ( ! $record['announcement_id'] ) {
				/**
				 * Filters the announcement posted to a class for a meeting.
				 *
				 * @param array $announcement Announcement resource.
				 * @param int   $meeting_id   Meeting post ID.
				 * @param array $settings     Meeting settings.
				 */
				$announcement = apply_filters(
					'goodmeet_classroom_announcement',
					array(
						'text'      => $text,
						'state'     => 'PUBLISHED',
						'materials' => array(
							array( 'link' => array( 'url' => get_permalink( $meeting_id ) ) ),
						),
					),
					$meeting_id,
					$settings
				);

				$result = $client->create_announcement( $course_id, $announcement );
			}

			$record['course_id'] = $course_id;
			$record['updated']   = time();

			if ( is_wp_error( $result ) ) {
				$record['status'] = 'failed';
				$record['error']  = $result->get_error_message();
			} else {
				$record['status'] = 'posted';
				$record['error']  = '';

				if ( ! empty( $result['id'] ) ) {
					$record['announcement_id'] = (string) $result['id'];
				}

				if ( ! empty( $result['alternateLink'] ) ) {
					$record['link'] = esc_url_raw( $result['alternateLink'] );
				}
			}

			update_post_meta( $meeting_id, self::POST_META, $record );

			return $record;
		}

		/**
		 * The announcement text for a meeting.
		 *
		 * @param int   $meeting_id Meeting post ID.
		 * @param array $settings   Meeting settings.
		 * @return string
		 */
		public static function announcement_text( $meeting_id, $settings ) {
			$lines = array( get_the_title( $meeting_id ) );
			$when  = self::format_start( $settings, (int) get_post_meta( $meeting_id, 'goodmeet_google_meeting_duration', true ) );

			if ( $when ) {
				$lines[] = $when;
			}

			$summary = isset( $settings['meeting_summary'] ) ? trim( wp_strip_all_tags( (string) $settings['meeting_summary'] ) ) : '';

			if ( '' !== $summary ) {
				$lines[] = '';
				$lines[] = $summary;
			}

			$lines[] = '';
			/* translators: %s: meeting page URL. */
			$lines[] = sprintf( __( 'Join: %s', 'goodmeet' ), get_permalink( $meeting_id ) );

			return implode( "\n", $lines );
		}

		/**
		 * Start time, duration and time zone as one readable line.
		 *
		 * @param array $settings Meeting settings.
		 * @param int   $duration Duration in minutes.
		 * @return string
		 */
		private static function format_start( $settings, $duration ) {
			if ( empty( $settings['startDateTime'] ) ) {
				return '';
			}

			$zone = ! empty( $settings['meeting_timezone'] ) ? (string) $settings['meeting_timezone'] : wp_timezone_string();

			try {
				$tz    = new \DateTimeZone( $zone );
				$start = ( new \DateTimeImmutable( (string) $settings['startDateTime'] ) )->setTimezone( $tz );
			} catch ( \Exception $e ) {
				return '';
			}

			$line = wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $start->getTimestamp(), $tz ) . ' (' . $zone . ')';

			if ( $duration > 0 ) {
				/* translators: %d: duration in minutes. */
				$line .= ' · ' . sprintf( _n( '%d minute', '%d minutes', $duration, 'goodmeet' ), $duration );
			}

			return $line;
		}

		/**
		 * HTTP status carried by a client error.
		 *
		 * @param WP_Error $error Error.
		 * @return int
		 */
		private static function error_status( $error ) {
			$data = $error->get_error_data();

			return is_array( $data ) && isset( $data['status'] ) ? (int) $data['status'] : 0;
		}
	}
}
