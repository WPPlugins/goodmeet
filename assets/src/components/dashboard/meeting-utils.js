/*
 * Shared helpers for the All Meetings screen.
 *
 * Row state is worked out here, in the browser, rather than being sent down
 * with each meeting. The list is fetched over REST and a meeting created in the
 * same session arrives without a page reload, so anything the server computed
 * would already be stale for the row that most needs to be right - the one just
 * made. Working from `settings.startDateTime` means every row is classified the
 * same way whether it came from the first paint or from a create call a moment
 * ago.
 *
 * Times are formatted with Intl pinned to the *site's* timezone, not the
 * reader's. An administrator in another country must see the meeting at the
 * time its attendees will see it, and `new Date().toLocaleString()` would
 * quietly shift every row by their own UTC offset.
 */

const { __, _n, sprintf } = wp.i18n;

const config = ( typeof window !== 'undefined' && window.goodmeetMeetingsData ) || {};

const TIMEZONE = config.site_timezone || 'UTC';
const HOUR12 = undefined === config.site_hour12 ? true : Boolean( config.site_hour12 );

/*
 * What the site's clock reads at a given instant.
 *
 * Built once. `Intl.DateTimeFormat` is expensive to construct and this runs per
 * meeting per render.
 */
const ZONE_CLOCK = new Intl.DateTimeFormat( 'en-US', {
	timeZone: TIMEZONE,
	hour12: false,
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit',
	second: '2-digit',
} );

/**
 * The site timezone's offset from UTC at a given instant, in milliseconds.
 *
 * Read from the formatter rather than from a table, so it follows whatever the
 * zone was actually doing on that date - including the two weekends a year when
 * the answer changes.
 *
 * @param {number} utcMs An instant.
 * @return {number} Offset in milliseconds, positive east of Greenwich.
 */
function zoneOffset( utcMs ) {
	const parts = {};

	for ( const part of ZONE_CLOCK.formatToParts( new Date( utcMs ) ) ) {
		if ( 'literal' !== part.type ) {
			parts[ part.type ] = Number( part.value );
		}
	}

	/*
	 * `% 24` because midnight comes back as hour 24 rather than 0 in some
	 * engines, which would otherwise put the offset a day out once a day.
	 */
	const asUtc = Date.UTC(
		parts.year,
		parts.month - 1,
		parts.day,
		parts.hour % 24,
		parts.minute,
		parts.second
	);

	return asUtc - utcMs;
}

/**
 * A wall-clock reading in the site's timezone, as an instant.
 *
 * @param {number} year   Full year.
 * @param {number} month  1-12.
 * @param {number} day    1-31.
 * @param {number} hour   0-23.
 * @param {number} minute 0-59.
 * @param {number} second 0-59.
 * @return {number} Milliseconds since the epoch.
 */
function wallClockToInstant( year, month, day, hour, minute, second ) {
	const guess = Date.UTC( year, month - 1, day, hour, minute, second );

	/*
	 * Applied twice. The first pass corrects by the offset in force at the
	 * wrong instant; the second corrects by the offset in force at the nearly
	 * right one, which is what settles the hour on either side of a clock
	 * change. A third pass never moves it again.
	 */
	return guess - zoneOffset( guess - zoneOffset( guess ) );
}

/* "2026-08-30 04:34:42" or "2026-08-30T04:34", with no zone of its own. */
const BARE_DATETIME = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/;

/**
 * A meeting's start as a timestamp in milliseconds, or null if it has none.
 *
 * `startDateTime` is stored either as an ISO string carrying an offset or as
 * bare wall-clock text. The first is unambiguous and `Date.parse` handles it.
 *
 * The second is the one that has to be read carefully, and reading it with
 * `Date.parse` was a bug: with no zone in the string, `Date` supplies the
 * *browser's*, so a 9am meeting on a UTC site became 9am in the reader's own
 * zone and the instant moved by their offset. Everything downstream moved with
 * it - the status a row was given, the countdown, the overlap detection, and
 * the relative "in 18 hours" - while the labels stayed pinned to the site's
 * timezone and so looked plausible. An administrator six hours east of their own
 * site saw a meeting in progress filed under Past.
 *
 * A stored time with no zone means the site's zone, because that is the clock
 * it was typed against and the one its attendees will arrive by.
 *
 * @param {Object} meeting A meeting from the REST collection.
 * @return {?number} Milliseconds since the epoch, or null.
 */
export function startOf( meeting ) {
	/*
	 * A repeating meeting's stored start is its first session. `next_start`,
	 * when the REST list carries one, is the session on now or coming next,
	 * always with an offset, so grouping, sorting and the date shown follow it
	 * rather than filing a running series under Past.
	 */
	const next = meeting && meeting.next_start ? Date.parse( meeting.next_start ) : NaN;

	if ( ! Number.isNaN( next ) ) {
		return next;
	}

	const raw = meeting && meeting.settings ? meeting.settings.startDateTime : '';

	if ( ! raw ) {
		return null;
	}

	const bare = BARE_DATETIME.exec( String( raw ).trim() );

	if ( bare ) {
		return wallClockToInstant(
			Number( bare[ 1 ] ),
			Number( bare[ 2 ] ),
			Number( bare[ 3 ] ),
			Number( bare[ 4 ] ),
			Number( bare[ 5 ] ),
			Number( bare[ 6 ] || 0 )
		);
	}

	const parsed = Date.parse( raw );

	return Number.isNaN( parsed ) ? null : parsed;
}

/**
 * A meeting's scheduled length in minutes.
 *
 * @param {Object} meeting A meeting from the REST collection.
 * @return {number} Minutes, zero when unset.
 */
export function durationOf( meeting ) {
	const settings = ( meeting && meeting.settings ) || {};
	const hours = parseInt( settings.duration_hours, 10 ) || 0;
	const minutes = parseInt( settings.duration_minutes, 10 ) || 0;

	return hours * 60 + minutes;
}

/*
 * The platforms where a passcode is a real thing.
 *
 * Zoom and Webex take one in the payload their builders send, and Jitsi sets a
 * room password on the conference itself. The other two cannot:
 *
 *   msteams      has no passcode field anywhere in the plugin, and never
 *                stores one, so every future Teams meeting counted as
 *                "No password" with nothing on any screen able to clear it.
 *   google_meet  a Google Calendar event has no passcode. Nothing in
 *                `goodmeet_prepare_google_meet_data` sends one, and Google's API
 *                has nowhere to put it.
 *
 * A flag nobody can act on is not a warning, it is furniture. So the two that
 * cannot hold a passcode are not asked for one.
 */
const PASSCODE_PLATFORMS = [ 'zoom', 'webex', 'jitsi_meet' ];

/**
 * Can this meeting's platform hold a passcode at all?
 *
 * @param {Object} meeting A meeting from the REST collection.
 * @return {boolean} True when a passcode means something here.
 */
export function takesPasscode( meeting ) {
	const settings = ( meeting && meeting.settings ) || {};

	return PASSCODE_PLATFORMS.includes( settings.selected_platform );
}

/**
 * Is this a webinar rather than a meeting?
 *
 * @param {Object} meeting A meeting from the REST collection.
 * @return {boolean} True for a webinar.
 */
export function isWebinar( meeting ) {
	const settings = ( meeting && meeting.settings ) || {};

	return 'webinar' === settings.meeting_type;
}

/**
 * Does this meeting repeat?
 *
 * The flag is written by five different platform forms and read back through
 * `sanitize_text_field`, so it arrives as a real boolean, as the string "true",
 * as "1", or as "" - and an empty string, "0" and "false" all have to mean no.
 * A bare truthiness test would call the string "false" a recurring meeting.
 *
 * @param {Object} meeting A meeting from the REST collection.
 * @return {boolean} True when the meeting repeats.
 */
export function isRecurring( meeting ) {
	const value = ( ( meeting && meeting.settings ) || {} ).enable_recurring_meeting;

	if ( 'string' === typeof value ) {
		return '' !== value && '0' !== value && 'false' !== value;
	}

	return Boolean( value );
}

/**
 * Which bucket a meeting falls in right now.
 *
 * Five states, and the order they are tested in matters: a meeting that is
 * running is live even though its start is in the past, and one with no date
 * cannot be any of the others.
 *
 * @param {Object} meeting A meeting from the REST collection.
 * @param {number} now     Current time in milliseconds.
 * @return {string} One of live, today, upcoming, past, undated.
 */
export function statusOf( meeting, now ) {
	const start = startOf( meeting );

	if ( null === start ) {
		return 'undated';
	}

	/*
	 * A meeting with no stated length is assumed to run an hour.
	 *
	 * This was one minute, which is what `Math.max( duration, 1 )` means when
	 * the duration is zero, and it is a real number for exactly one platform:
	 * Jitsi saves no duration at all, because a Jitsi room has no scheduled
	 * end - it is open while people are in it. So a Jitsi meeting was "Live"
	 * for sixty seconds and "Past" from the second minute, which dropped it
	 * out of Upcoming - the filter this screen opens on - while the room was
	 * still running and joinable.
	 *
	 * An hour is the same assumption the other four platforms' own defaults
	 * make, and it is only ever used for meetings that stated nothing. It
	 * decides which bucket a row sits in, and nothing else: the row still
	 * says "No duration", because that is the truth about the meeting.
	 */
	const ASSUMED_MINUTES = 60;

	const end = start + ( durationOf( meeting ) || ASSUMED_MINUTES ) * 60000;

	if ( start <= now && now < end ) {
		return 'live';
	}

	if ( start < now ) {
		return 'past';
	}

	return isSameDay( start, now ) ? 'today' : 'upcoming';
}

/**
 * Are two timestamps on the same calendar day, in the site's timezone?
 *
 * Compared by the date the site would print, not by a 24-hour distance, so a
 * meeting at 23:50 tonight is today and one at 00:10 is tomorrow - which is how
 * a person reads their own calendar.
 *
 * @param {number} a First timestamp.
 * @param {number} b Second timestamp.
 * @return {boolean} True when both fall on the same day.
 */
export function isSameDay( a, b ) {
	return dayKey( a ) === dayKey( b );
}

/**
 * A sortable YYYY-MM-DD key for a timestamp, in the site's timezone.
 *
 * @param {number} timestamp Milliseconds since the epoch.
 * @return {string} The key.
 */
export function dayKey( timestamp ) {
	return new Intl.DateTimeFormat( 'en-CA', {
		timeZone: TIMEZONE,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
	} ).format( new Date( timestamp ) );
}

/**
 * The date a meeting starts, written the way the site writes dates.
 *
 * "Today" and "Tomorrow" replace the date where they apply, because that is
 * what a person is scanning the column for.
 *
 * @param {number} timestamp Milliseconds since the epoch.
 * @param {number} now       Current time in milliseconds.
 * @return {string} A date label.
 */
/**
 * Does this date already name itself in relative terms?
 *
 * True for the three days `dateLabel` returns a word for rather than a date.
 * The list uses it to decide whether a relative caption underneath would be
 * saying anything: "in 5 hours" under "Tue, 2 Sep" is information, the same
 * caption under "Today" is the same fact written twice.
 *
 * @param {number} timestamp The meeting's start.
 * @param {number} now       Current time in milliseconds.
 * @return {boolean} True when the label is Today, Tomorrow or Yesterday.
 */
export function isNamedDay( timestamp, now ) {
	const key = dayKey( timestamp );

	return key === dayKey( now ) || key === dayKey( now + 86400000 ) || key === dayKey( now - 86400000 );
}

export function dateLabel( timestamp, now ) {
	const key = dayKey( timestamp );

	if ( key === dayKey( now ) ) {
		return __( 'Today', 'goodmeet' );
	}

	if ( key === dayKey( now + 86400000 ) ) {
		return __( 'Tomorrow', 'goodmeet' );
	}

	if ( key === dayKey( now - 86400000 ) ) {
		return __( 'Yesterday', 'goodmeet' );
	}

	const sameYear =
		new Intl.DateTimeFormat( 'en', { timeZone: TIMEZONE, year: 'numeric' } ).format( new Date( timestamp ) ) ===
		new Intl.DateTimeFormat( 'en', { timeZone: TIMEZONE, year: 'numeric' } ).format( new Date( now ) );

	return new Intl.DateTimeFormat( undefined, {
		timeZone: TIMEZONE,
		weekday: 'short',
		day: 'numeric',
		month: 'short',
		...( sameYear ? {} : { year: 'numeric' } ),
	} ).format( new Date( timestamp ) );
}

/**
 * The time of day a meeting starts, in the site's timezone and clock format.
 *
 * @param {number} timestamp Milliseconds since the epoch.
 * @return {string} A time label.
 */
export function timeLabel( timestamp ) {
	return new Intl.DateTimeFormat( undefined, {
		timeZone: TIMEZONE,
		hour: 'numeric',
		minute: '2-digit',
		hour12: HOUR12,
	} ).format( new Date( timestamp ) );
}

/**
 * A duration in minutes, written the way a person says it.
 *
 * @param {number} minutes Total minutes.
 * @return {string} Formatted duration, empty for nothing.
 */
export function duration( minutes ) {
	const total = Math.max( 0, Math.round( minutes || 0 ) );

	if ( total < 1 ) {
		return '';
	}

	const hours = Math.floor( total / 60 );
	const rest = total % 60;

	if ( hours < 1 ) {
		/* translators: %d: number of minutes. */
		return sprintf( __( '%dm', 'goodmeet' ), rest );
	}

	if ( rest < 1 ) {
		/* translators: %d: number of hours. */
		return sprintf( __( '%dh', 'goodmeet' ), hours );
	}

	/* translators: 1: hours, 2: minutes. */
	return sprintf( __( '%1$dh %2$dm', 'goodmeet' ), hours, rest );
}

/**
 * How far away a meeting is, in words.
 *
 * Granularity narrows as it approaches, because that is what a person needs:
 * days out, "in 6 days" is plenty; an hour out, minutes start to matter.
 *
 * @param {number} start Meeting start in milliseconds.
 * @param {number} now   Current time in milliseconds.
 * @return {string} A phrase.
 */
export function relativeLabel( start, now ) {
	const seconds = Math.round( ( start - now ) / 1000 );
	const ahead = seconds >= 0;
	const left = Math.abs( seconds );

	if ( left < 60 ) {
		return ahead ? __( 'starting now', 'goodmeet' ) : __( 'just finished', 'goodmeet' );
	}

	if ( left < 3600 ) {
		const minutes = Math.round( left / 60 );

		return ahead
			? /* translators: %s: a number of minutes. */
			sprintf( _n( 'in %s minute', 'in %s minutes', minutes, 'goodmeet' ), minutes )
			: /* translators: %s: a number of minutes. */
			sprintf( _n( '%s minute ago', '%s minutes ago', minutes, 'goodmeet' ), minutes );
	}

	if ( left < 86400 ) {
		const hours = Math.round( left / 3600 );

		return ahead
			? /* translators: %s: a number of hours. */
			sprintf( _n( 'in %s hour', 'in %s hours', hours, 'goodmeet' ), hours )
			: /* translators: %s: a number of hours. */
			sprintf( _n( '%s hour ago', '%s hours ago', hours, 'goodmeet' ), hours );
	}

	const days = Math.round( left / 86400 );

	return ahead
		? /* translators: %s: a number of days. */
		sprintf( _n( 'in %s day', 'in %s days', days, 'goodmeet' ), days )
		: /* translators: %s: a number of days. */
		sprintf( _n( '%s day ago', '%s days ago', days, 'goodmeet' ), days );
}

/**
 * A countdown as a clock face, for the live strip.
 *
 * @param {number} seconds Seconds remaining.
 * @return {string} MM:SS, or H:MM:SS past an hour.
 */
export function clock( seconds ) {
	const left = Math.max( 0, Math.round( seconds ) );
	const hours = Math.floor( left / 3600 );
	const minutes = Math.floor( ( left % 3600 ) / 60 );
	const secs = left % 60;
	const pad = ( value ) => String( value ).padStart( 2, '0' );

	if ( left >= 86400 ) {
		const days = Math.round( left / 86400 );

		/* translators: %s: a number of days. */
		return sprintf( _n( '%s day', '%s days', days, 'goodmeet' ), days );
	}

	if ( hours < 1 ) {
		return `${ pad( minutes ) }:${ pad( secs ) }`;
	}

	return `${ hours }:${ pad( minutes ) }:${ pad( secs ) }`;
}

/**
 * The shortcode for a meeting, matching what this plugin registers.
 *
 * One tag, because GoodMeet registers one: `goodmeet-google-meeting`. The
 * function ported from MeetingHub branched on `settings.selected_platform`
 * across five platforms, and GoodMeet's own form never stores that field -
 * there is nothing to choose between - so every real meeting fell through to
 * the last branch and copied a Jitsi shortcode that does not exist here.
 *
 * The form is exactly what the list copied before the revamp. `isPro` is kept
 * in the signature so callers do not change; Pro adds its calendar button
 * through the goodmeet_shortcode_attr_hide_calendar filter, not through an
 * attribute written here.
 *
 * @param {Object}  meeting A meeting from the REST collection.
 * @param {boolean} isPro   Whether the Pro plugin is active. Unused.
 * @return {string} The shortcode.
 */
// eslint-disable-next-line no-unused-vars
export function shortcodeFor( meeting, isPro ) {
	return `[goodmeet-google-meeting id="${ meeting.id }"/]`;
}

/**
 * Copy text to the clipboard, falling back for insecure origins.
 *
 * `navigator.clipboard` does not exist outside a secure context, and plenty of
 * wp-admin installs are served over plain http, so the textarea path is not a
 * legacy nicety - it is the only thing that works there.
 *
 * @param {string} text What to copy.
 * @return {Promise<boolean>} Whether it succeeded.
 */
export function copyText( text ) {
	const legacy = () => {
		const field = document.createElement( 'textarea' );
		field.value = text;
		field.setAttribute( 'readonly', '' );
		field.style.position = 'fixed';
		field.style.opacity = '0';
		document.body.appendChild( field );
		field.select();

		let ok = false;

		try {
			ok = document.execCommand( 'copy' );
		} catch ( error ) {
			ok = false;
		}

		document.body.removeChild( field );

		return ok;
	};

	if ( navigator.clipboard && navigator.clipboard.writeText ) {
		return navigator.clipboard
			.writeText( text )
			.then( () => true )
			.catch( () => legacy() );
	}

	return Promise.resolve( legacy() );
}

export const PLATFORM_LABELS = {
	zoom: 'Zoom',
	google_meet: 'Google Meet',
	msteams: 'Microsoft Teams',
	webex: 'Webex',
	jitsi_meet: 'Jitsi Meet',
};

/*
 * The last-used platform is no longer remembered, and there is nothing here to
 * read it any more.
 *
 * `rememberPlatform` wrote the platform of each successful create to
 * localStorage under `goodmeet_last_platform`, and the create screen opened on
 * whatever it found. The intent was sound - making meetings is a repeated job -
 * but it made the opening state of the plugin's main screen differ per browser
 * and impossible to reason about from the code: one machine opened on Zoom,
 * another on Jitsi, a cleared browser on something else again.
 *
 * The create screen now names its default instead. See `defaultPlatform` in
 * CreateMeeting.
 *
 * The old key is deliberately not cleaned up. It is a few bytes in a browser
 * nothing reads, and a migration that walks every visitor's localStorage to
 * delete it would cost more than it saves.
 */
