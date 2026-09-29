import TimezoneList from '../../../common/fields/TimezoneList';
import { langString } from '../../../../Helpers';

/*
 * Google Meet's option lists, in one place.
 *
 * These were declared inside the component body of GoogleMeetForm.js and again
 * inside GoogleMeeEditForm.js - rebuilt on every render of both, including the
 * four `for` loops - and read only by the `options` prop of a select. Same move,
 * and same reason, as `zoom/options.js` and `jitsi/options.js`.
 *
 * Only the create side reads this so far. GoogleMeeEditForm still carries its
 * own copies, because it also still carries its own copy of the field markup -
 * it has not been moved onto `GoogleMeetFields.js` the way ZoomEditForm was
 * onto ZoomFields. Until it is, the duplication above is only half removed.
 *
 * A function rather than exported constants, because every label runs through
 * `langString`, which reads a global the admin bootstrap puts on the page. At
 * module scope they would resolve before that global exists and freeze the
 * English fallbacks into every locale.
 */
export default function googleMeetOptions() {
	const range = ( to ) => {
		const out = [];

		for ( let i = 1; i <= to; i++ ) {
			out.push( { value: String( i ), label: String( i ) } );
		}

		return out;
	};

	return {
		timezones: TimezoneList(),

		reminder: [
			{ value: '1', label: langString( 'minutes_before_1' ) },
			{ value: '5', label: langString( 'minutes_before_5' ) },
			{ value: '15', label: langString( 'minutes_before_15' ) },
			{ value: '30', label: langString( 'minutes_before_30' ) },
		],

		eventStatus: [
			{ value: 'confirmed', label: langString( 'confirmed' ) },
			{ value: 'tentative', label: langString( 'tentative' ) },
		],

		sendUpdates: [
			{ value: 'all', label: langString( 'all' ) },
			{ value: 'externalOnly', label: langString( 'external_only' ) },
			{ value: 'none', label: langString( 'none' ) },
		],

		transparency: [
			{ value: 'opaque', label: langString( 'opaque_block' ) },
			{ value: 'transparent', label: langString( 'transparent_not_block' ) },
		],

		visibility: [
			{ value: 'default', label: langString( 'default' ) },
			{ value: 'public', label: langString( 'public' ) },
			{ value: 'private', label: langString( 'private' ) },
		],

		recurrence: [
			{ value: '1', label: langString( 'daily' ) },
			{ value: '2', label: langString( 'weekly' ) },
			{ value: '3', label: langString( 'monthly' ) },
			{ value: '4', label: langString( 'yearly' ) },
		],

		monthOrder: [
			{ value: 1, label: langString( 'first_week' ) },
			{ value: 2, label: langString( 'second_week' ) },
			{ value: 3, label: langString( 'third_week' ) },
			{ value: 4, label: langString( 'fourth_week' ) },
			{ value: -1, label: langString( 'last_week' ) },
		],

		monthlyWeekdays: [
			{ value: 'MO', label: langString( 'monday' ) },
			{ value: 'TU', label: langString( 'tuesday' ) },
			{ value: 'WE', label: langString( 'wednesday' ) },
			{ value: 'TH', label: langString( 'thursday' ) },
			{ value: 'FR', label: langString( 'friday' ) },
			{ value: 'SA', label: langString( 'saturday' ) },
			{ value: 'SU', label: langString( 'sunday' ) },
		],

		endType: [
			{ value: 'date', label: langString( 'by_date' ) },
			{ value: 'occurrences', label: langString( 'by_occurrences' ) },
			{ value: 'never', label: langString( 'never' ) },
		],

		occursMonthly: [
			{ value: 'day', label: langString( 'day' ) },
			{ value: 'weekdays', label: langString( 'weekdays' ) },
		],

		/* The originals: days 1-31, and 1-12 for the week, month and year
		   repeats. Occurrences ran to 20. */
		repeatDay: range( 31 ),
		repeatWeekly: range( 12 ),
		repeatMonthly: range( 12 ),
		repeatYear: range( 12 ),
		occurrences: range( 20 ),

		/* GoodMeet only. Values are exactly what the server stores. */
		cohostMode: [
			{ value: 'inherit', label: langString( 'cohost_inherit' ) },
			{ value: 'custom_extra', label: langString( 'cohost_custom_extra' ) },
			{ value: 'custom_only', label: langString( 'cohost_custom_only' ) },
		],
		meetingVisibility: [
			{ value: 'inherit', label: langString( 'visibility_inherit' ) },
			{ value: 'public', label: langString( 'public' ) },
			{ value: 'logged_in', label: langString( 'visibility_logged_in' ) },
			{ value: 'role_based', label: langString( 'visibility_role_based' ) },
		],
	};
}
