<?php
/**
 * Helpers shared by the meeting page designs.
 *
 * @package SOVLIX\GOODMEET
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'goodmeet_resolve_recurring_occurrence' ) ) {
	/**
	 * Which occurrence of a repeating meeting the page should talk about.
	 *
	 * `next_occurrence` is the first start at or after now, so while a session
	 * is running it already points at the following one. The page used to take
	 * it as is and never mark it as scheduled, so a weekly class read "Meeting
	 * is running" all week. A session on now wins; otherwise the next start is
	 * scheduled when it is still ahead.
	 *
	 * @param array $recurrence_data  { next_occurrence, all_occurrences } from the recurrence filter.
	 * @param int   $duration_minutes Meeting length in minutes.
	 * @return array { occurrence: ISO 8601 string, is_schedule: bool }.
	 */
	function goodmeet_resolve_recurring_occurrence( $recurrence_data, $duration_minutes ) {
		$now    = time();
		$length = max( 1, (int) $duration_minutes ? (int) $duration_minutes : 60 ) * MINUTE_IN_SECONDS;
		$next   = (string) $recurrence_data['next_occurrence'];

		$all = isset( $recurrence_data['all_occurrences'] ) && is_array( $recurrence_data['all_occurrences'] ) ? $recurrence_data['all_occurrences'] : array();

		foreach ( $all as $occurrence ) {
			$iso   = is_array( $occurrence ) ? (string) reset( $occurrence ) : (string) $occurrence;
			$start = $iso ? strtotime( $iso ) : false;

			if ( $start && $start <= $now && $now < $start + $length ) {
				return array(
					'occurrence'  => $iso,
					'is_schedule' => false,
				);
			}
		}

		$start = strtotime( $next );

		return array(
			'occurrence'  => $next,
			'is_schedule' => $start && $start > $now,
		);
	}
}

if ( ! function_exists( 'goodmeet_get_meeting_schedule' ) ) {
	/**
	 * Resolve when a meeting starts next, including recurring meetings.
	 *
	 * @param string|int $meeting_id     Google event ID meta value.
	 * @param int        $post_id        Meeting post ID.
	 * @param array      $options        Unserialized meeting settings.
	 * @param int        $gmt_offset_val Offset in seconds for the meeting time zone.
	 * @return array {
	 *     @type bool   $is_schedule       True while the start is still ahead.
	 *     @type string $next_meeting_time Next start as an ISO 8601 UTC string.
	 *     @type string $start_time        Start in the meeting time zone, ISO 8601.
	 *     @type int    $gmt_offset_val    Offset in seconds (recurring meetings may change it).
	 *     @type mixed  $recurrence_data   Recurrence data from Pro, or null.
	 *     @type string $recurrence_info   Readable recurrence rule, or ''.
	 * }
	 */
	function goodmeet_get_meeting_schedule( $meeting_id, $post_id, $options, $gmt_offset_val ) {
		/**
		 * Filters the resolved recurrence schedule for a meeting.
		 *
		 * Shared hook with Goodmeet_Shortcodes.php's shortcode-render variant.
		 *
		 * @param array $recurrence { recurrence_data, recurrence_info }
		 * @param int   $meeting_id Google Meet event ID meta value.
		 * @param int   $post_id    Meeting post ID.
		 * @param array $options    Unserialized meeting settings.
		 */
		$recurrence = apply_filters(
			'goodmeet_meeting_recurrence_schedule',
			array(
				'recurrence_data' => null,
				'recurrence_info' => '',
			),
			$meeting_id,
			$post_id,
			$options
		);

		$schedule = array(
			'is_schedule'       => false,
			'next_meeting_time' => '',
			'start_time'        => '',
			'gmt_offset_val'    => $gmt_offset_val,
			'recurrence_data'   => $recurrence['recurrence_data'],
			'recurrence_info'   => $recurrence['recurrence_info'],
		);

		$recurrence_data = $recurrence['recurrence_data'];

		if ( ! empty( $options['enable_recurring_meeting'] ) && ! empty( $recurrence_data ) && ! empty( $recurrence_data['next_occurrence'] ) ) {
			$occurrence = goodmeet_resolve_recurring_occurrence( $recurrence_data, (int) get_post_meta( $post_id, 'goodmeet_google_meeting_duration', true ) );
			$datetime   = new \DateTime( $occurrence['occurrence'] );

			$schedule['start_time']        = $datetime->format( 'Y-m-d\TH:i:s.v\Z' );
			$schedule['next_meeting_time'] = $occurrence['occurrence'];
			$schedule['gmt_offset_val']    = $recurrence_data['recurring_gmt_offset_val'];
			$schedule['is_schedule']       = $occurrence['is_schedule'];
		} else {
			// A start without a UTC offset (older WooCommerce Bookings meetings) is read in the meeting's timezone.
			$schedule['start_time'] = gmdate( 'Y-m-d\TH:i:s.v\Z', goodmeet_meeting_start_timestamp( $options ) + $gmt_offset_val );

			if ( ( strtotime( gmdate( 'Y-m-d H:i:s' ) ) + $gmt_offset_val ) - strtotime( $schedule['start_time'] ) <= 0 ) {
				$schedule['next_meeting_time'] = gmdate( 'Y-m-d\TH:i:s.v\Z', strtotime( $schedule['start_time'] ) - $gmt_offset_val );
				$schedule['is_schedule']       = true;
			} else {
				$schedule['next_meeting_time'] = gmdate( 'Y-m-d\TH:i:s.v\Z', strtotime( $schedule['start_time'] ) );
			}
		}

		return $schedule;
	}
}

if ( ! function_exists( 'goodmeet_format_duration' ) ) {
	/**
	 * Readable meeting length, e.g. "1 hour 40 minutes".
	 *
	 * @param int $minutes Length in minutes.
	 * @return string
	 */
	function goodmeet_format_duration( $minutes ) {
		$minutes = (int) $minutes;
		$hours   = (int) floor( $minutes / 60 );
		$rest    = $minutes % 60;
		$parts   = array();

		if ( $hours > 0 ) {
			/* translators: %s: number of hours. */
			$parts[] = sprintf( _n( '%s hour', '%s hours', $hours, 'goodmeet' ), number_format_i18n( $hours ) );
		}
		if ( $rest > 0 || 0 === $hours ) {
			/* translators: %s: number of minutes. */
			$parts[] = sprintf( _n( '%s minute', '%s minutes', $rest, 'goodmeet' ), number_format_i18n( $rest ) );
		}

		return implode( ' ', $parts );
	}
}

if ( ! function_exists( 'goodmeet_meeting_time_is_over' ) ) {
	/**
	 * Whether a started meeting's scheduled time has passed.
	 *
	 * The page only knew "ended" when the host pressed End meeting, so a
	 * meeting nobody closed read "Meeting is running" for good, while course
	 * pages already called it ended. Same length rule as there: the saved
	 * duration, at least 15 minutes, an hour when none is set.
	 *
	 * @param array $schedule Result of goodmeet_get_meeting_schedule().
	 * @param int   $duration Length in minutes.
	 * @return bool
	 */
	function goodmeet_meeting_time_is_over( $schedule, $duration ) {
		if ( ! empty( $schedule['is_schedule'] ) || empty( $schedule['next_meeting_time'] ) ) {
			return false;
		}

		$start = strtotime( (string) $schedule['next_meeting_time'] );

		return $start && $start + max( 15, (int) $duration ? (int) $duration : 60 ) * MINUTE_IN_SECONDS <= time();
	}
}

if ( ! function_exists( 'goodmeet_get_meeting_view' ) ) {
	/**
	 * Everything a meeting page design needs, in one array.
	 *
	 * Built from the values goodmeet-single-meeting.php already resolved, so
	 * every design sees the same access, registration and schedule rules.
	 *
	 * @param array $context Values from the single meeting template: post_id,
	 *                       options, meeting_status, should_register,
	 *                       attendee_login, meeting_as_product, product_id,
	 *                       hide_sidebar, gmt_offset_val, thumbnail_html,
	 *                       description, host_name, login_status,
	 *                       integration_settings.
	 * @return array
	 */
	function goodmeet_get_meeting_view( $context ) {
		$post_id  = (int) $context['post_id'];
		$options  = is_array( $context['options'] ) ? $context['options'] : array();
		$author   = (int) get_post_field( 'post_author', $post_id );
		$duration = (int) get_post_meta( $post_id, 'goodmeet_google_meeting_duration', true );
		$event_id = get_post_meta( $post_id, 'goodmeet_google_meeting_id', true );
		$schedule = goodmeet_get_meeting_schedule( $event_id, $post_id, $options, $context['gmt_offset_val'] );
		$ended    = 'end' === $context['meeting_status'];
		$over     = ! $ended && goodmeet_meeting_time_is_over( $schedule, $duration );
		$is_admin = current_user_can( 'manage_options' );

		$can_join = ( $context['should_register'] && $context['attendee_login'] ) || $is_admin || ! $context['should_register'];
		$for_sale = ! empty( $context['product_id'] ) && 'yes' === $context['meeting_as_product'] && ! $is_admin;

		/**
		 * Filters whether the current visitor already holds a ticket for a paid meeting.
		 *
		 * When true, the page shows "You have a ticket" in place of the buy button.
		 * The shop integration that sells the meeting answers this.
		 *
		 * @param bool $has_ticket Default false.
		 * @param int  $product_id Product linked to the meeting.
		 * @param int  $post_id    Meeting post ID.
		 */
		$has_ticket = $for_sale && (bool) apply_filters( 'goodmeet_viewer_has_ticket', false, (int) $context['product_id'], $post_id );

		if ( ! empty( $options['enable_recurring_meeting'] ) ) {
			$type = 'recurring';
		} elseif ( ! empty( $context['product_id'] ) && 'yes' === $context['meeting_as_product'] ) {
			$type = 'paid';
		} elseif ( $context['should_register'] ) {
			$type = 'registration';
		} else {
			$type = 'standard';
		}

		$agenda = get_post_meta( $post_id, 'goodmeet_meeting_agenda', true );

		/**
		 * Filters the agenda shown on meeting page designs.
		 *
		 * @param array $agenda  Rows of array( 'time' => '00:25', 'title' => '...' ).
		 * @param int   $post_id Meeting post ID.
		 */
		$agenda = apply_filters( 'goodmeet_meeting_agenda', is_array( $agenda ) ? $agenda : array(), $post_id );

		$view = array(
			'post_id'              => $post_id,
			'title'                => get_the_title( $post_id ),
			'permalink'            => get_permalink( $post_id ),
			'description'          => $context['description'],
			'thumbnail_html'       => \SOVLIX\GOODMEET\Goodmeet_Meeting_Themes::shows_thumbnail() ? $context['thumbnail_html'] : '',
			'host_name'            => $context['host_name'],
			'host_avatar'          => $author ? get_avatar_url( $author, array( 'size' => 96 ) ) : '',
			'host_role'            => $author ? get_the_author_meta( 'description', $author ) : '',
			'options'              => $options,
			'timezone'             => isset( $options['meeting_timezone'] ) ? $options['meeting_timezone'] : 'UTC',
			'user_zone'            => isset( $options['display_time_user_zone'] ) ? $options['display_time_user_zone'] : '',
			'status'               => $ended || $over ? 'ended' : ( $schedule['is_schedule'] ? 'scheduled' : 'running' ),
			// 'host' after End meeting, 'time' once the scheduled time has passed.
			'ended_by'             => $ended ? 'host' : ( $over ? 'time' : '' ),
			'type'                 => $type,
			'is_schedule'          => $schedule['is_schedule'],
			'next_meeting_time'    => $schedule['next_meeting_time'],
			'start_time'           => $schedule['start_time'],
			'start_timestamp'      => strtotime( $schedule['start_time'] ),
			'gmt_offset_val'       => $schedule['gmt_offset_val'],
			'recurrence_info'      => ! empty( $options['enable_recurring_meeting'] ) ? $schedule['recurrence_info'] : '',
			'duration'             => $duration,
			'duration_label'       => goodmeet_format_duration( $duration ),
			'join_link'            => get_post_meta( $post_id, 'goodmeet_google_join_link', true ),
			'meeting_id'           => $event_id,
			'can_join'             => $can_join,
			'should_register'      => (bool) $context['should_register'],
			'login_status'         => $context['login_status'],
			'meeting_as_product'   => $context['meeting_as_product'],
			'product_id'           => ( 'yes' === $context['meeting_as_product'] ) ? (int) $context['product_id'] : 0,
			'product_link'         => ( $for_sale && ! $has_ticket ) ? get_permalink( $context['product_id'] ) : '',
			'has_ticket'           => $has_ticket,
			'hide_sidebar'         => (bool) $context['hide_sidebar'],
			'is_host'              => $is_admin,
			'agenda'               => $agenda,
			'integration_settings' => $context['integration_settings'],
		);

		/**
		 * Filters the data passed to meeting page designs.
		 *
		 * @param array $view    View data.
		 * @param array $context Raw values from the single meeting template.
		 */
		return apply_filters( 'goodmeet_meeting_view', $view, $context );
	}
}

if ( ! function_exists( 'goodmeet_meeting_part' ) ) {
	/**
	 * Print a shared meeting page part.
	 *
	 * A theme can override a part with `goodmeet/parts/{name}.php`.
	 *
	 * @param string $name Part name: thumbnail, countdown, action, host-actions,
	 *                     details, agenda, summary.
	 * @param array  $view View data from goodmeet_get_meeting_view().
	 * @param array  $args Optional part arguments.
	 * @return void
	 */
	function goodmeet_meeting_part( $name, $view, $args = array() ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- $view and $args are read by the included part file.
		$name = sanitize_key( $name );
		$file = locate_template( 'goodmeet/parts/' . $name . '.php' );

		if ( ! $file ) {
			$file = GOODMEET_INCLUDES . '/Templates/parts/' . $name . '.php';
		}

		if ( file_exists( $file ) ) {
			include $file;
		}
	}
}

if ( ! function_exists( 'goodmeet_meeting_wrapper_attrs' ) ) {
	/**
	 * Data attributes the frontend scripts read from `.goodmeet-wrapper`.
	 *
	 * @param array $view View data.
	 * @return string Escaped attribute string.
	 */
	function goodmeet_meeting_wrapper_attrs( $view ) {
		$attrs = array(
			'data-goodmeet-starttime'        => $view['next_meeting_time'],
			'data-goodmeet_timezone'         => $view['timezone'],
			'data-goodmeet-title'            => $view['title'],
			'data-goodmeet-permalilk'        => $view['permalink'],
			'data-goodmeet-enable-user-zone' => $view['user_zone'],
			'data-gm-start-utc'              => gmdate( 'Y-m-d\TH:i:s\Z', (int) $view['start_timestamp'] - (int) $view['gmt_offset_val'] ),
		);
		$out   = '';

		foreach ( $attrs as $key => $value ) {
			$out .= ' ' . $key . '="' . ( 'data-goodmeet-permalilk' === $key ? esc_url( $value ) : esc_attr( $value ) ) . '"';
		}

		return $out;
	}
}

if ( ! function_exists( 'goodmeet_the_meeting_icon' ) ) {
	/**
	 * Print a small outline icon used by the meeting page designs.
	 *
	 * @param string $name Icon name: video, calendar, clock, repeat, user, ticket, check, globe.
	 * @return void
	 */
	function goodmeet_the_meeting_icon( $name ) {
		$paths = array(
			'video'     => '<path d="M15.5 10 21 6.5v11L15.5 14"/><rect x="2.5" y="6" width="13" height="12" rx="2.5"/>',
			'calendar'  => '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
			'clock'     => '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
			'repeat'    => '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7"/><path d="M20 4v4.7h-4.7"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.3"/><path d="M4 20v-4.7h4.7"/>',
			'user'      => '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
			'ticket'    => '<path d="M3 7.5V6h18v1.5a2.5 2.5 0 0 0 0 5V18H3v-5.5a2.5 2.5 0 0 0 0-5Z"/><path d="M14.5 6v12"/>',
			'check'     => '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.4 2.4 4.6-5"/>',
			'globe'     => '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
			'hourglass' => '<path d="M6.5 3h11M6.5 21h11M8 3v3.5a4 4 0 0 0 1.6 3.2L12 12l2.4-2.3A4 4 0 0 0 16 6.5V3M8 21v-3.5a4 4 0 0 1 1.6-3.2L12 12l2.4 2.3a4 4 0 0 1 1.6 3.2V21"/>',
		);

		if ( ! isset( $paths[ $name ] ) ) {
			return;
		}

		$svg = '<svg class="gm-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . $paths[ $name ] . '</svg>';

		$shape   = array(
			'd'  => true,
			'x'  => true,
			'y'  => true,
			'cx' => true,
			'cy' => true,
			'r'  => true,
			'rx' => true,
		);
		$allowed = array(
			'svg'    => array(
				'class'           => true,
				'viewbox'         => true,
				'width'           => true,
				'height'          => true,
				'fill'            => true,
				'stroke'          => true,
				'stroke-width'    => true,
				'stroke-linecap'  => true,
				'stroke-linejoin' => true,
				'aria-hidden'     => true,
				'focusable'       => true,
			),
			'path'   => $shape,
			'rect'   => array_merge(
				$shape,
				array(
					'width'  => true,
					'height' => true,
				)
			),
			'circle' => $shape,
		);

		echo wp_kses( $svg, $allowed );
	}
}

if ( ! function_exists( 'goodmeet_meeting_type_label' ) ) {
	/**
	 * Short label for the meeting type badge.
	 *
	 * @param array $view View data.
	 * @return string
	 */
	function goodmeet_meeting_type_label( $view ) {
		$labels = array(
			'recurring'    => __( 'Recurring meeting', 'goodmeet' ),
			'registration' => __( 'Registration required', 'goodmeet' ),
			'paid'         => __( 'Paid meeting', 'goodmeet' ),
			'standard'     => __( 'Google Meet', 'goodmeet' ),
		);

		return isset( $labels[ $view['type'] ] ) ? $labels[ $view['type'] ] : $labels['standard'];
	}
}

if ( ! function_exists( 'goodmeet_meeting_date' ) ) {
	/**
	 * Format a meeting start that is already shifted into the meeting time zone.
	 *
	 * Uses UTC so the site time zone is not applied a second time, while still
	 * translating month and day names.
	 *
	 * @param string $format    PHP date format.
	 * @param int    $timestamp Start timestamp from goodmeet_get_meeting_view().
	 * @return string
	 */
	function goodmeet_meeting_date( $format, $timestamp ) {
		return (string) wp_date( $format, $timestamp, new DateTimeZone( 'UTC' ) );
	}
}

if ( ! function_exists( 'goodmeet_the_meeting_time' ) ) {
	/**
	 * Print part of the meeting start time.
	 *
	 * The span carries `data-gm-local`, so assets/js/meeting-themes.js can
	 * rewrite it in the visitor's time zone when the meeting shows times that
	 * way. Without JavaScript the meeting time zone value stays.
	 *
	 * @param array  $view View data.
	 * @param string $kind date, time, short, dateshort, month, day or tz.
	 * @return void
	 */
	function goodmeet_the_meeting_time( $view, $kind ) {
		$formats = array(
			'date'      => 'l, F j',
			'time'      => 'g:i A',
			'short'     => 'D, M j · g:i A',
			'dateshort' => 'D, M j',
			'month'     => 'M',
			'day'       => 'j',
		);

		if ( 'tz' === $kind ) {
			$text = $view['timezone'];
		} elseif ( isset( $formats[ $kind ] ) ) {
			$text = goodmeet_meeting_date( $formats[ $kind ], $view['start_timestamp'] );
		} else {
			return;
		}

		printf( '<span data-gm-local="%1$s">%2$s</span>', esc_attr( $kind ), esc_html( $text ) );
	}
}
