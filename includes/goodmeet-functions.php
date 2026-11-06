<?php
/**
 * GoodMeet Functions
 *
 * @package Goodme
 * @version 1.0.0
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'goodmeet_delete_meeting' ) ) {
	/**
	 * Delete Meeting
	 *
	 * @param int $id Delete Id.
	 *
	 * @return int|boolean
	 *
	 * @since 1.0.0
	 */
	function goodmeet_delete_meeting( $id ) {
		delete_post_meta( $id, 'goodmeet__meeting_settings', null );
		$deleted = wp_delete_post( $id );
		return $deleted;
	}
}


if ( ! function_exists( 'goodmeet_can_create_meetings' ) ) {
	/**
	 * Whether the current user may create meetings and manage their own.
	 *
	 * Creating a meeting makes a live event on the site owner's Google account
	 * and publishes a public page, so it asks for publish_posts, which WordPress
	 * does not give Contributors. A site grants it to anyone else with the
	 * goodmeet_create_meetings capability, or through the filter (instructors,
	 * vendors, chosen roles).
	 *
	 * @since 2.2.0
	 *
	 * @return bool
	 */
	function goodmeet_can_create_meetings() {
		// phpcs:ignore WordPress.WP.Capabilities.Unknown -- a custom capability site owners or role plugins grant; GoodMeet never registers it itself.
		$can = current_user_can( 'publish_posts' ) || current_user_can( 'goodmeet_create_meetings' );

		/**
		 * Filters whether the current user may create meetings.
		 *
		 * @since 2.2.0
		 *
		 * @param bool $can Whether the user may create meetings.
		 */
		return (bool) apply_filters( 'goodmeet_can_create_meetings', $can );
	}
}

if ( ! function_exists( 'goodmeet_can_manage_others_meetings' ) ) {
	/**
	 * Whether the current user may manage meetings other people own.
	 *
	 * Mirrors WordPress roles: administrators and editors (edit_others_posts).
	 *
	 * @since 2.2.0
	 *
	 * @return bool
	 */
	function goodmeet_can_manage_others_meetings() {
		$can = current_user_can( 'manage_options' ) || current_user_can( 'edit_others_posts' );

		/**
		 * Filters whether the current user may manage other people's meetings.
		 *
		 * @since 2.2.0
		 *
		 * @param bool $can Whether the user may manage every meeting.
		 */
		return (bool) apply_filters( 'goodmeet_can_manage_others_meetings', $can );
	}
}

if ( ! function_exists( 'goodmeet_can_manage_meeting' ) ) {
	/**
	 * Whether the current user may edit or delete one meeting.
	 *
	 * Its owner (the post author) may, and so may anyone who manages others'
	 * meetings.
	 *
	 * @since 2.2.0
	 *
	 * @param int $post_id Meeting post ID.
	 * @return bool
	 */
	function goodmeet_can_manage_meeting( $post_id ) {
		$post = get_post( (int) $post_id );

		if ( ! $post || 'goodmeet_meeting' !== $post->post_type ) {
			return false;
		}

		if ( goodmeet_can_manage_others_meetings() ) {
			return true;
		}

		$user_id = get_current_user_id();

		return $user_id > 0 && (int) $post->post_author === $user_id;
	}
}

if ( ! function_exists( 'goodmeet_meetings' ) ) {
	/**
	 * Fetch the meetings the current user manages, with their full settings.
	 *
	 * For management screens only. Public lists use goodmeet_public_meetings().
	 *
	 * @return array
	 *
	 * @since 1.0.0
	 */
	function goodmeet_meetings() {

		$user_id = get_current_user_id();

		// A visitor manages no meetings. WP_Query ignores author 0, which used
		// to hand every meeting's settings to logged-out callers.
		if ( $user_id <= 0 ) {
			return array();
		}

		$args = array(
			'post_type'      => 'goodmeet_meeting',
			'post_status'    => 'publish',
			'posts_per_page' => -1,
		);

		// Only administrators and editors see other people's meetings.
		if ( ! goodmeet_can_manage_others_meetings() ) {
			$args['author'] = $user_id;
		}

		$wp_query = new \WP_Query( $args );
		$results  = $wp_query->posts;

		$meetings = array();

		foreach ( $results as $result ) {
			$meeting  = array();
			$settings = get_post_meta( $result->ID, 'goodmeet__meeting_settings', true );
			$settings = maybe_unserialize( $settings );
			$settings = is_array( $settings ) ? $settings : array();

			// The password guards the join link; only people who can edit the meeting see it.
			if ( ! current_user_can( 'edit_post', $result->ID ) ) {
				unset( $settings['password'] );
			}

			$settings['url'] = get_permalink( $result->ID );

			$meeting['id']       = $result->ID;
			$meeting['title']    = $result->post_title;
			$meeting['settings'] = $settings;
			$meeting['date']     = $result->post_date;
			$meetings[]          = $meeting;

		}

		wp_reset_postdata();

		return $meetings;
	}

}


if ( ! function_exists( 'goodmeet_meeting' ) ) {

	/**
	 * Fetch a single meeting from the DB
	 *
	 * @param int $id Meeting Id.
	 *
	 * @return object
	 *
	 * @since 1.0.0
	 */
	function goodmeet_meeting( $id ) {
		$meeting = array();

		$post                = get_post( $id );
		$settings            = get_post_meta( $id, 'goodmeet__meeting_settings', true );
		$meeting_description = get_post_meta( $id, 'meeting_description', true );

		$meeting['id']                  = $post->ID;
		$meeting['title']               = $post->post_title;
		$meeting['settings']            = maybe_unserialize( $settings );
		$meeting['meeting_description'] = $meeting_description;
		$meeting['date']                = $post->post_date;

		return $meeting;
	}
}


if ( ! function_exists( 'goodmeet_timezone_offset' ) ) {
	/**
	 * Retrieve the timezone offset in hours and minutes.
	 *
	 * This function fetches the timezone offset from WordPress options. If the offset is empty,
	 * it defaults to 'UTC'. The offset is returned in the format specified by WordPress options.
	 *
	 * @return string The timezone offset in hours and minutes.
	 */
	function goodmeet_timezone_offset() {
		$fetched_offset = get_option( 'timezone_string' );
		$offset         = empty( $fetched_offset ) ? 'UTC' : $fetched_offset;
		return $offset;
	}

}

if ( ! function_exists( 'goodmeet_convert_to_minutes' ) ) {
	/**
	 * Convert hours and minutes to minutes.
	 *
	 * This function takes the given hour and minute values and converts them into minutes.
	 * It multiplies the hour value by 60 and adds the minute value to get the total minutes.
	 *
	 * @param int $hour The hour value to be converted.
	 * @param int $minute The minute value to be converted.
	 * @return int The total minutes calculated from the provided hour and minute values.
	 */
	function goodmeet_convert_to_minutes( $hour, $minute ) {
		$hour   = $hour * 60;
		$result = $hour + $minute;
		return $result;
	}
}

if ( ! function_exists( 'goodmeet_pro_plugin_exists' ) ) {
	/**
	 * Checks if the MeetingHub Pro plugin is installed.
	 *
	 * @return bool True if MeetingHub Pro plugin exists, false otherwise.
	 */
	function goodmeet_pro_plugin_exists() {
		return file_exists( WP_PLUGIN_DIR . '/goodmeet-pro/goodmeet-pro.php' );
	}
}


if ( ! function_exists( 'goodmeet_insert_meeting' ) ) {
	/**
	 * Inserts a new meeting post into the database.
	 *
	 * @param string $title              The title of the meeting.
	 * @param array  $meeting_settings   The settings for the meeting.
	 * @param string $meeting_description The description of the meeting.
	 *
	 * @return int|WP_Error The ID of the inserted meeting post on success, or a WP_Error object on failure.
	 */
	function goodmeet_insert_meeting( $title, $meeting_settings, $meeting_description ) {
		$un_meeting_settings       = maybe_unserialize( $meeting_settings );
		$meeting_description_array = json_decode( $meeting_description, true );
		$meeting_description       = isset( $meeting_description_array['content'] ) ? wp_kses_post( $meeting_description_array['content'] ) : '';

		$new_meeting = array(
			'post_title'   => $title,
			'post_type'    => 'goodmeet_meeting',
			'post_status'  => 'publish',
			'post_content' => '',
			'meta_input'   => array(
				'goodmeet__meeting_settings' => $meeting_settings,
				'meeting_description'        => $meeting_description,
			),

		);

		$meeting_id = wp_insert_post( $new_meeting );

		$thumbnail_id = isset( $un_meeting_settings['image_id'] ) ? $un_meeting_settings['image_id'] : '';

		// Set post thumbnail.
		if ( ! empty( $thumbnail_id ) ) {
			set_post_thumbnail( $meeting_id, $thumbnail_id );
		}

		if ( is_wp_error( $meeting_id ) ) {
			$meeting_id->add_data( array( 'status' => 400 ) );
			return $meeting_id;
		}

		return $meeting_id;
	}

}

if ( ! function_exists( 'goodmeet_update_meeting' ) ) {
	/**
	 * Updates an existing meeting post in the database.
	 *
	 * @param string $title              The new title of the meeting.
	 * @param array  $meeting_settings   The new settings for the meeting.
	 * @param int    $meeting_id         The ID of the meeting post to update.
	 * @param string $meeting_description The new description of the meeting.
	 *
	 * @return int|WP_Error The number of affected rows on success, or a WP_Error object on failure.
	 */
	function goodmeet_update_meeting( $title, $meeting_settings, $meeting_id, $meeting_description ) {
		$un_meeting_settings       = maybe_unserialize( $meeting_settings );
		$meeting_description_array = json_decode( $meeting_description, true );
		$meeting_description       = isset( $meeting_description_array['content'] ) ? wp_kses_post( $meeting_description_array['content'] ) : '';

		$arg = array(
			'ID'           => $meeting_id,
			'post_title'   => $title,
			'post_type'    => 'goodmeet_meeting',
			'post_status'  => 'publish',
			'post_content' => '',
			'meta_input'   => array(
				'goodmeet__meeting_settings' => $meeting_settings,
				'meeting_description'        => $meeting_description,
			),
		);

		$updated = wp_update_post( $arg );

		$thumbnail_id = isset( $un_meeting_settings['image_id'] ) ? $un_meeting_settings['image_id'] : '';

		// Check if the image ID is empty and remove the thumbnail if it is.
		if ( empty( $thumbnail_id ) ) {
			delete_post_thumbnail( $meeting_id );
		} else {
			// Set the post thumbnail if the image ID is not empty.
			set_post_thumbnail( $meeting_id, $thumbnail_id );
		}

		if ( ! $updated ) {
			return new WP_Error(
				'rest_not_updated',
				__( 'Sorry, the address could not be updated.', 'goodmeet' ),
				array( 'status' => 400 )
			);
		}
	}
}

if ( ! function_exists( 'goodmeet_get_gmt_offset' ) ) {
	/**
	 * Get the GMT offset and its value for a given timezone.
	 *
	 * @param string $timezone The timezone identifier, e.g., 'Asia/Dhaka'.
	 *
	 * @return array An array containing the GMT offset string and its value.
	 */
	function goodmeet_get_gmt_offset( $timezone ) {
		// Fall back to the site timezone, then UTC, so an empty or invalid
		// timezone (for example a vendor who never picked one) cannot throw
		// a fatal DateInvalidTimeZoneException.
		if ( ! is_string( $timezone ) || '' === trim( $timezone ) || ! in_array( $timezone, timezone_identifiers_list(), true ) ) {
			$timezone = wp_timezone_string();
		}

		try {
			$dtz = new DateTimeZone( $timezone );
		} catch ( Exception $e ) {
			$dtz = new DateTimeZone( 'UTC' );
		}

		$offset_in_seconds = $dtz->getOffset( new DateTime() );
		$hours             = floor( abs( $offset_in_seconds ) / 3600 );
		$minutes           = floor( ( abs( $offset_in_seconds ) % 3600 ) / 60 );
		$gmt_offset        = ( $offset_in_seconds < 0 ? '-' : '+' ) . sprintf( '%02d:%02d', $hours, $minutes );

		list( $hours, $minutes ) = explode( ':', $gmt_offset );
		$gmt_offset_val          = ( $hours * 3600 ) + ( $minutes * 60 );

		return array(
			'gmt_offset'     => $gmt_offset,
			'gmt_offset_val' => $gmt_offset_val,
		);
	}
}

if ( ! function_exists( 'goodmeet_get_access_control_defaults' ) ) {
	/**
	 * Default values for the access control settings option.
	 *
	 * @return array
	 */
	function goodmeet_get_access_control_defaults() {
		return array(
			'meeting_visibility'    => 'public',
			'visibility_roles'      => array(),
			'default_cohost_users'  => array(),
			'default_cohost_emails' => array(),
		);
	}
}

if ( ! function_exists( 'goodmeet_get_access_control_settings' ) ) {
	/**
	 * Get global access control settings merged with defaults.
	 *
	 * @return array
	 */
	function goodmeet_get_access_control_settings() {
		$saved = get_option( 'goodmeet_access_control_settings', array() );
		if ( ! is_array( $saved ) ) {
			$saved = array();
		}
		return wp_parse_args( $saved, goodmeet_get_access_control_defaults() );
	}
}

if ( ! function_exists( 'goodmeet_user_has_any_role' ) ) {
	/**
	 * Check if a user has any of the given WP roles.
	 *
	 * @param int   $user_id WP user ID.
	 * @param array $roles   Role slugs.
	 * @return bool
	 */
	function goodmeet_user_has_any_role( $user_id, $roles ) {
		if ( empty( $user_id ) || empty( $roles ) || ! is_array( $roles ) ) {
			return false;
		}
		$user = get_userdata( $user_id );
		if ( ! $user || empty( $user->roles ) ) {
			return false;
		}
		return (bool) array_intersect( (array) $user->roles, $roles );
	}
}

if ( ! function_exists( 'goodmeet_get_meeting_settings_array' ) ) {
	/**
	 * Read unserialized meeting settings meta safely.
	 *
	 * @param int $post_id Meeting post ID.
	 * @return array
	 */
	function goodmeet_get_meeting_settings_array( $post_id ) {
		if ( empty( $post_id ) ) {
			return array();
		}
		$raw = get_post_meta( $post_id, 'goodmeet__meeting_settings', true );
		$arr = maybe_unserialize( $raw );
		return is_array( $arr ) ? $arr : array();
	}
}

if ( ! function_exists( 'goodmeet_check_meeting_visibility' ) ) {
	/**
	 * Resolve effective single-meeting-page visibility for a viewer.
	 *
	 * Host (settings.host) and site admins (manage_options) always pass.
	 *
	 * @param int $post_id Meeting post ID.
	 * @param int $user_id Viewer user ID (0 = guest).
	 * @return array { allowed: bool, reason: string }
	 */
	function goodmeet_check_meeting_visibility( $post_id, $user_id = 0 ) {
		$post_id = (int) $post_id;
		$user_id = (int) $user_id;

		$meeting_settings = goodmeet_get_meeting_settings_array( $post_id );

		// Host bypass.
		if ( $user_id > 0 && isset( $meeting_settings['host'] ) && (int) $meeting_settings['host'] === $user_id ) {
			return array(
				'allowed' => true,
				'reason'  => 'host_bypass',
			);
		}

		// Site admin bypass (for debugging / lockout recovery).
		if ( $user_id > 0 && user_can( $user_id, 'manage_options' ) ) {
			return array(
				'allowed' => true,
				'reason'  => 'admin_bypass',
			);
		}

		$per_meeting = isset( $meeting_settings['meeting_visibility'] ) ? $meeting_settings['meeting_visibility'] : 'inherit';
		$global      = goodmeet_get_access_control_settings();

		$effective_visibility = ( 'inherit' === $per_meeting || '' === $per_meeting )
			? $global['meeting_visibility']
			: $per_meeting;

		$effective_roles = ( 'inherit' === $per_meeting || '' === $per_meeting )
			? ( is_array( $global['visibility_roles'] ) ? $global['visibility_roles'] : array() )
			: ( isset( $meeting_settings['visibility_roles_custom'] ) && is_array( $meeting_settings['visibility_roles_custom'] ) ? $meeting_settings['visibility_roles_custom'] : array() );

		switch ( $effective_visibility ) {
			case 'logged_in':
				if ( $user_id <= 0 ) {
					return array(
						'allowed' => false,
						'reason'  => 'login_required',
					);
				}
				return array(
					'allowed' => true,
					'reason'  => 'logged_in_ok',
				);

			case 'role_based':
				if ( $user_id <= 0 ) {
					return array(
						'allowed' => false,
						'reason'  => 'login_required',
					);
				}
				if ( ! goodmeet_user_has_any_role( $user_id, $effective_roles ) ) {
					return array(
						'allowed' => false,
						'reason'  => 'role_denied',
					);
				}
				return array(
					'allowed' => true,
					'reason'  => 'role_ok',
				);

			case 'public':
			default:
				return array(
					'allowed' => true,
					'reason'  => 'public',
				);
		}
	}
}

if ( ! function_exists( 'goodmeet_meeting_access' ) ) {
	/**
	 * Whether a viewer may see a meeting, by the same rule as its page.
	 *
	 * Runs goodmeet_check_meeting_visibility() through the
	 * goodmeet_meeting_visibility filter, as goodmeet-single-meeting.php does,
	 * so add-on rules (course students, class rosters) apply everywhere.
	 *
	 * @param int $post_id Meeting post ID.
	 * @param int $user_id Viewer user ID (0 = guest).
	 * @return array { allowed: bool, reason: string }
	 */
	function goodmeet_meeting_access( $post_id, $user_id = 0 ) {
		$post_id = (int) $post_id;
		$user_id = (int) $user_id;

		$check = goodmeet_check_meeting_visibility( $post_id, $user_id );

		/** This filter is documented in includes/Frontend/goodmeet-single-meeting.php */
		$check = apply_filters( 'goodmeet_meeting_visibility', $check, $post_id, $user_id );

		if ( ! is_array( $check ) || ! isset( $check['allowed'] ) ) {
			return array(
				'allowed' => false,
				'reason'  => 'denied',
			);
		}

		return $check;
	}
}

if ( ! function_exists( 'goodmeet_public_meetings' ) ) {
	/**
	 * Published meetings the current viewer may see, for the public meeting list.
	 *
	 * Carries only what the list shows. Never settings, passwords, co-hosts
	 * or attendees.
	 *
	 * @return array
	 */
	function goodmeet_public_meetings() {
		$user_id = get_current_user_id();

		$wp_query = new \WP_Query(
			array(
				'post_type'      => 'goodmeet_meeting',
				'post_status'    => 'publish',
				'posts_per_page' => -1,
				'no_found_rows'  => true,
			)
		);

		$meetings = array();

		foreach ( $wp_query->posts as $result ) {
			$access = goodmeet_meeting_access( $result->ID, $user_id );

			if ( empty( $access['allowed'] ) ) {
				continue;
			}

			$settings  = goodmeet_get_meeting_settings_array( $result->ID );
			$start     = isset( $settings['startDateTime'] ) ? (string) $settings['startDateTime'] : '';
			$timezone  = ! empty( $settings['meeting_timezone'] ) ? (string) $settings['meeting_timezone'] : wp_timezone_string();
			$permalink = get_permalink( $result->ID );
			$thumbnail = get_the_post_thumbnail_url( $result->ID, 'medium' );

			$meetings[] = array(
				'id'        => $result->ID,
				'title'     => $result->post_title,
				'date'      => $result->post_date,
				'permalink' => $permalink,
				'start'     => $start,
				'timezone'  => $timezone,
				'duration'  => (int) get_post_meta( $result->ID, 'goodmeet_google_meeting_duration', true ),
				'thumbnail' => $thumbnail ? $thumbnail : '',
				'status'    => 'end' === get_post_meta( $result->ID, 'goodmeet_meeting_status', true ) ? 'ended' : '',
				// The list app reads settings.startDateTime and settings.url.
				'settings'  => array(
					'startDateTime'    => $start,
					'meeting_timezone' => $timezone,
					'url'              => $permalink,
				),
			);
		}

		wp_reset_postdata();

		return $meetings;
	}
}

if ( ! function_exists( 'goodmeet_filter_meeting_settings' ) ) {
	/**
	 * Hold back the settings GoodMeet has no feature behind.
	 *
	 * Repeating schedules, registration, the attendee password, co-hosts, the
	 * Google Calendar event options and the site-wide "vendors use their own
	 * calendar" switch are taken as posted only when a plugin
	 * that handles them names them through `goodmeet_meeting_feature_switches`.
	 * Otherwise the stored value is kept, so saving without that plugin leaves
	 * an existing schedule or option alone, and something new stores the
	 * switches off and the rest not at all.
	 *
	 * Used for event settings and for the site-wide Google Meet settings.
	 *
	 * @param array $settings Settings about to be saved.
	 * @param array $stored   What is saved now, empty for something new.
	 *
	 * @return array
	 */
	function goodmeet_filter_meeting_settings( $settings, $stored = array() ) {
		if ( ! is_array( $settings ) ) {
			return $settings;
		}

		$switches = array( 'enable_recurring_meeting', 'enable_should_register', 'allow_vendor_own_calendar' );
		$keys     = array_merge(
			$switches,
			array(
				// The repeat rule.
				'recurrence_option',
				'end_type',
				'end_date_time',
				'set_number_of_occurrences',
				'repeat_day',
				'repeat_weekly',
				'repeat_monthly',
				'repeat_year',
				'weekdays',
				'occurs_on_monthly',
				'set_month_order',
				'set_monthly_weekday',
				// Registration.
				'password',
				// Co-hosts.
				'cohost_mode',
				'cohost_users_custom',
				'cohost_emails_custom',
				// Google Calendar event options.
				'reminder_time',
				'send_updates',
				'transparency',
				'event_visibility',
				'event_status',
			)
		);

		/**
		 * Filters the settings a plugin handles, so they are saved as posted.
		 *
		 * @param string[] $handled Setting keys. Default empty.
		 */
		$handled = (array) apply_filters( 'goodmeet_meeting_feature_switches', array() );

		foreach ( $keys as $key ) {
			if ( in_array( $key, $handled, true ) ) {
				continue;
			}

			if ( is_array( $stored ) && array_key_exists( $key, $stored ) ) {
				$settings[ $key ] = $stored[ $key ];
			} elseif ( in_array( $key, $switches, true ) ) {
				if ( isset( $settings[ $key ] ) ) {
					$settings[ $key ] = false;
				}
			} else {
				unset( $settings[ $key ] );
			}
		}

		return $settings;
	}
}

if ( ! function_exists( 'goodmeet_meeting_start_timestamp' ) ) {
	/**
	 * When a meeting starts, as a Unix timestamp.
	 *
	 * The form sends the start with its UTC offset ("2026-12-01T10:00:00+06:00").
	 * A start without an offset is read in the meeting's timezone. Adding the
	 * timezone offset to strtotime() and labelling the result +00:00 sent
	 * Google Calendar an event that started late by the offset.
	 *
	 * @param array $meeting_settings Meeting settings with startDateTime and meeting_timezone.
	 * @return int
	 */
	function goodmeet_meeting_start_timestamp( $meeting_settings ) {
		$raw = isset( $meeting_settings['startDateTime'] ) ? (string) $meeting_settings['startDateTime'] : '';

		try {
			$zone = new DateTimeZone( isset( $meeting_settings['meeting_timezone'] ) ? (string) $meeting_settings['meeting_timezone'] : '' );
		} catch ( Exception $e ) {
			$zone = wp_timezone();
		}

		try {
			$start = new DateTime( '' === $raw ? 'now' : $raw, $zone );
		} catch ( Exception $e ) {
			$start = new DateTime( 'now', $zone );
		}

		return $start->getTimestamp();
	}
}

if ( ! function_exists( 'goodmeet_prepare_google_meet_data' ) ) {
	/**
	 * Prepares the Google Calendar event for a new meeting.
	 *
	 * Reminders, notifications, visibility, status and show-as are left to
	 * Google's defaults; GoodMeet Pro sets them through `goodmeet_google_meet_data`.
	 *
	 * @param string $title The title of the meeting.
	 * @param array  $meeting_settings Meeting settings including start time, agenda, password, and more.
	 * @param int    $duration The duration of the meeting in minutes.
	 *
	 * @return array Formatted event data for the Google Calendar API.
	 */
	function goodmeet_prepare_google_meet_data( $title, $meeting_settings, $duration ) {
		// Calculate timestamps.
		$start_timestamp    = goodmeet_meeting_start_timestamp( $meeting_settings );
		$iso_start_datetime = gmdate( 'Y-m-d\TH:i:sP', $start_timestamp );
		$duration_seconds   = $duration * 60;
		$end_timestamp      = $start_timestamp + $duration_seconds;
		$iso_end_datetime   = gmdate( 'Y-m-d\TH:i:sP', $end_timestamp );

		// Prepare meeting array.
		$meeting_arr = array(
			'summary'        => $title,
			'description'    => $meeting_settings['meeting_summary'],
			'start'          => array(
				'dateTime' => $iso_start_datetime,
				'timeZone' => $meeting_settings['meeting_timezone'],
			),
			'end'            => array(
				'dateTime' => $iso_end_datetime,
				'timeZone' => $meeting_settings['meeting_timezone'],
			),
			'timezone'       => $meeting_settings['meeting_timezone'],
			'attendees'      => isset( $meeting_settings['attendees'] ) ? $meeting_settings['attendees'] : array(),
			'conferenceData' => array(
				'createRequest' => array(
					'requestId' => 'meet_demo_' . microtime( true ),
				),
			),
		);

		return $meeting_arr;
	}

}

if ( ! function_exists( 'goodmeet_pro_state' ) ) {
	/**
	 * Where this site stands with GoodMeet Pro.
	 *
	 *   pro      Pro is running on a live licence. Nothing to offer.
	 *   license  Pro is running but not licensed, so it is locked.
	 *   activate Pro is installed but switched off.
	 *   install  A licence is active but Pro is not installed.
	 *   buy      No Pro at all.
	 *
	 * @since 2.0.0
	 *
	 * @return string
	 */
	function goodmeet_pro_state() {
		$running  = defined( 'GOODMEET_PRO_VERSION' );
		$licensed = function_exists( 'goodmeet_fs' ) && goodmeet_fs()->can_use_premium_code();

		if ( $running ) {
			return $licensed ? 'pro' : 'license';
		}

		if ( goodmeet_pro_plugin_exists() ) {
			return 'activate';
		}

		return $licensed ? 'install' : 'buy';
	}
}

if ( ! function_exists( 'goodmeet_upgrade_url' ) ) {
	/**
	 * Where Upgrade goes: Freemius' own checkout when it is available.
	 *
	 * Freemius' get_upgrade_url() returns the in-admin pricing page whether or not
	 * Freemius registered it, and it registers it only while the pricing page
	 * is visible (not with a licence held, not under white-label). An
	 * unregistered admin page answers "Sorry, you are not allowed to access
	 * this page", so the public pricing page stands in then.
	 *
	 * @since 2.0.0
	 *
	 * @return string
	 */
	function goodmeet_upgrade_url() {
		$public = 'https://sovlix.com/goodmeet-pricing/';

		if ( ! function_exists( 'goodmeet_fs' ) ) {
			return $public;
		}

		$fs = goodmeet_fs();

		if ( ! method_exists( $fs, 'is_pricing_page_visible' ) || ! $fs->is_pricing_page_visible() ) {
			return $public;
		}

		if ( method_exists( $fs, 'is_whitelabeled' ) && $fs->is_whitelabeled() ) {
			return $public;
		}

		return $fs->get_upgrade_url();
	}
}

if ( ! function_exists( 'goodmeet_pro_plugins_screen_url' ) ) {
	/**
	 * The Plugins screen filtered to GoodMeet Pro's row.
	 *
	 * The Plugins search matches header values only, never the folder name, so
	 * it searches by the plugin's own Name.
	 *
	 * @since 2.2.0
	 *
	 * @return string
	 */
	function goodmeet_pro_plugins_screen_url() {
		$name = 'GoodMeet Pro';
		$file = WP_PLUGIN_DIR . '/goodmeet-pro/goodmeet-pro.php';

		if ( file_exists( $file ) ) {
			if ( ! function_exists( 'get_plugin_data' ) ) {
				require_once ABSPATH . 'wp-admin/includes/plugin.php';
			}

			$data = get_plugin_data( $file, false, false );
			$name = ! empty( $data['Name'] ) ? $data['Name'] : $name;
		}

		return admin_url( 'plugins.php?s=' . rawurlencode( $name ) );
	}
}

if ( ! function_exists( 'goodmeet_pro_license_url' ) ) {
	/**
	 * Where a site running GoodMeet Pro without a licence enters its key.
	 *
	 * A connected site manages its licence on the Account screen. A site that
	 * skipped the opt-in is in Freemius' anonymous mode, where the activation
	 * URL is only the plugin's own screen; the reconnect URL leaves anonymous
	 * mode and opens the screen that asks for the licence key.
	 *
	 * @since 2.2.0
	 *
	 * @return string
	 */
	function goodmeet_pro_license_url() {
		if ( ! function_exists( 'goodmeet_fs' ) ) {
			return admin_url( 'admin.php?page=goodmeet-account' );
		}

		$fs = goodmeet_fs();

		if ( $fs->is_registered() ) {
			return $fs->get_account_url();
		}

		if ( $fs->is_anonymous() && method_exists( $fs, 'get_reconnect_url' ) ) {
			return $fs->get_reconnect_url();
		}

		return $fs->get_activation_url();
	}
}

if ( ! function_exists( 'goodmeet_pro_cta' ) ) {
	/**
	 * What the Pro control on a screen should say, and where it goes.
	 *
	 * The states are goodmeet_pro_state()'s, plus `update`: Pro is licensed but
	 * older than this GoodMeet needs (see goodmeet_pro_ready()), so its
	 * screens stay locked until it is updated.
	 *
	 * `line` is the Get Pro popup's sentence under the title: what to do next.
	 * Only the license, activate and install states have one.
	 *
	 * @since 2.0.0
	 *
	 * @param string $buy_label Optional label for the buy state.
	 * @return array{state:string,heading:string,label:string,title:string,line?:string,url:string}
	 */
	function goodmeet_pro_cta( $buy_label = '' ) {
		$state = goodmeet_pro_state();

		if ( 'pro' === $state && ! goodmeet_pro_ready() ) {
			return array(
				'state'   => 'update',
				'heading' => __( 'Update GoodMeet Pro', 'goodmeet' ),
				'label'   => __( 'Update Pro', 'goodmeet' ),
				'title'   => __( 'This version of GoodMeet needs GoodMeet Pro 2.2.0 or later', 'goodmeet' ),
				'url'     => goodmeet_pro_plugins_screen_url(),
			);
		}

		if ( 'pro' === $state ) {
			return array(
				'state'   => $state,
				'heading' => '',
				'label'   => '',
				'title'   => '',
				'url'     => '',
			);
		}

		if ( 'license' === $state ) {
			return array(
				'state'   => $state,
				'heading' => __( 'Activate your license', 'goodmeet' ),
				'label'   => __( 'Activate license', 'goodmeet' ),
				'title'   => __( 'GoodMeet Pro is active but has no license', 'goodmeet' ),
				/* translators: the Get Pro popup's line under "GoodMeet Pro is active but has no license". */
				'line'    => __( 'Add your license key to switch on every Pro feature.', 'goodmeet' ),
				'url'     => goodmeet_pro_license_url(),
			);
		}

		if ( 'activate' === $state ) {
			return array(
				'state'   => $state,
				'heading' => __( 'Turn Pro on', 'goodmeet' ),
				'label'   => __( 'Activate Pro', 'goodmeet' ),
				'title'   => __( 'GoodMeet Pro is installed but not active', 'goodmeet' ),
				/* translators: the Get Pro popup's line under "GoodMeet Pro is installed but not active". */
				'line'    => __( 'Switch it on from the Plugins screen to use every Pro feature.', 'goodmeet' ),
				'url'     => goodmeet_pro_plugins_screen_url(),
			);
		}

		if ( 'install' === $state ) {
			return array(
				'state'   => $state,
				'heading' => __( 'Install Pro', 'goodmeet' ),
				'label'   => __( 'Download Pro', 'goodmeet' ),
				'title'   => __( 'Your license is active, but Pro is not installed', 'goodmeet' ),
				/* translators: the Get Pro popup's line under "Your license is active, but Pro is not installed". */
				'line'    => __( 'Download it from your account and install it like any plugin.', 'goodmeet' ),
				'url'     => goodmeet_fs()->get_account_url(),
			);
		}

		return array(
			'state'   => $state,
			'heading' => __( 'Unlock all features', 'goodmeet' ),
			'label'   => $buy_label ? $buy_label : __( 'Upgrade', 'goodmeet' ),
			'title'   => '',
			'url'     => goodmeet_upgrade_url(),
		);
	}
}

require_once __DIR__ . '/goodmeet-theme-functions.php';

if ( ! function_exists( 'goodmeet_pro_ready' ) ) {
	/**
	 * Whether GoodMeet Pro is running, licensed and new enough for this version.
	 *
	 * GoodMeet 2.2.0 moved the Pro server code into GoodMeet Pro 2.2.0. An older
	 * Pro does not carry it, so the Pro screens stay locked until Pro is
	 * updated rather than open onto routes that do not exist.
	 *
	 * @return bool
	 */
	function goodmeet_pro_ready() {
		return 'pro' === goodmeet_pro_state() && version_compare( GOODMEET_PRO_VERSION, '2.2.0', '>=' );
	}
}

if ( ! function_exists( 'goodmeet_pro_update_notice' ) ) {
	/**
	 * Ask for a GoodMeet Pro update on GoodMeet's own screens when Pro is too old.
	 *
	 * @return void
	 */
	function goodmeet_pro_update_notice() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- reads the screen slug only.
		$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';

		if ( 0 !== strpos( $page, 'goodmeet' ) || ! current_user_can( 'update_plugins' ) ) {
			return;
		}

		if ( 'pro' !== goodmeet_pro_state() || goodmeet_pro_ready() ) {
			return;
		}

		printf(
			'<div class="notice notice-warning is-dismissible"><p>%s</p></div>',
			esc_html__( 'Update GoodMeet Pro to version 2.2.0 or later to use its features with this version of GoodMeet.', 'goodmeet' )
		);
	}

	add_action( 'admin_notices', 'goodmeet_pro_update_notice' );
}
