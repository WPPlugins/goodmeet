import moment from 'moment-timezone';

/*
 * A zone name moment-timezone can actually look up.
 *
 * Meetings saved by older versions of this plugin store an offset where the
 * form now writes an IANA name: `meeting_timezone` reads "+00:00" rather than
 * "UTC" or "Europe/Paris". An offset is not wrong, it is just not a zone - it
 * says what the clock reads and nothing about the place, so it cannot answer
 * daylight saving and moment will not pretend otherwise. What it does instead
 * is log
 *
 *     Moment Timezone has no data for +00:00
 *
 * to the console for every call, and hand back an invalid moment, which formats
 * as "Invalid date" wherever it lands.
 *
 * So every caller in the kit asks this first. The browser's own zone is the
 * fallback because the value being displayed is a wall-clock reading either
 * way, and showing it in the reader's zone is the least surprising thing to do
 * with a stored offset nobody can resolve.
 *
 * This does not rewrite what is saved. A meeting keeps the timezone it was
 * created with until somebody edits that row, which is the safe half: reading
 * an old value should never quietly change it.
 *
 * @param {string} name A timezone name, or an offset from an older save.
 * @return {string} A name moment-timezone knows.
 */
export default function zoneOf( name ) {
	return name && moment.tz.zone( name ) ? name : moment.tz.guess();
}
