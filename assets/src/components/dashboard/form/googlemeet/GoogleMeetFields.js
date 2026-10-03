import React from 'react';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';
import moment from 'moment-timezone';

import DescriptionEditor from '../kit/DescriptionEditor';
import ProLock from '../kit/ProLock';
import DateTimeField from '../kit/DateTimeField';
import zoneOf from '../kit/zone';
import Branch from '../kit/Branch';
import FormRow from '../kit/FormRow';
import Segmented, { fitsSegmented } from '../kit/Segmented';
import Presets from '../kit/Presets';
import StepCard from '../kit/StepCard';
import MoreRows from '../kit/MoreRows';
import ThumbnailPicker from '../kit/ThumbnailPicker';
import ClassroomCard from './ClassroomCard';
import LmsCoursesCard from './LmsCoursesCard';
import WeekdayPicker from '../kit/WeekdayPicker';
import googleMeetOptions from './options';
import selectStyles from '../kit/selectStyles';
import { RING } from '../../../common/tokens';
import { Select as KitSelect, Switch, TextArea, TextInput } from '../kit/controls';
import { isProActive, langString } from '../../../../Helpers';
import minuteOptions from '../../../common/fields/minuteOptions';

const { __, sprintf } = wp.i18n;

/**
 * A repeating meeting's default last day: one month after its start.
 *
 * The end date used to open on today, which is before the first session for
 * any meeting not starting today, and Google then receives an UNTIL that ends
 * the series before it begins.
 *
 * @param {string} start    The start, ISO.
 * @param {string} timezone The meeting's timezone.
 * @return {string} ISO string in the meeting's timezone.
 */
export function defaultEndDate( start, timezone ) {
	return moment.tz( start || undefined, zoneOf( timezone ) ).add( 1, 'month' ).format();
}

/**
 * True when "Ends on" is chosen and its day falls before the start's day.
 *
 * Compared by calendar day in the meeting's timezone, because the end is
 * picked as a day: ending on the day it starts is a valid one-session series.
 *
 * @param {Object} formData The form state.
 * @return {boolean}
 */
export function endsBeforeStart( formData ) {
	if ( ! formData.enable_recurring_meeting || 'date' !== formData.end_type || ! formData.end_date_time || ! formData.startDateTime ) {
		return false;
	}

	const zone = zoneOf( formData.meeting_timezone );

	return moment.tz( formData.end_date_time, zone ).isBefore( moment.tz( formData.startDateTime, zone ), 'day' );
}

/**
 * The extra field changes a new start brings: an end date that would now fall
 * before it moves to one month after it.
 *
 * @param {Object} formData The form state before the change.
 * @param {string} start    The new start, ISO.
 * @return {Object} Fields to merge, possibly empty.
 */
export function endFollowsStart( formData, start ) {
	if ( ! formData.end_date_time ) {
		return {};
	}

	const zone = zoneOf( formData.meeting_timezone );

	return moment.tz( formData.end_date_time, zone ).isBefore( moment.tz( start, zone ), 'day' )
		? { end_date_time: defaultEndDate( start, formData.meeting_timezone ) }
		: {};
}

/*
 * Every Google Meet field, once, sorted into the groups the create flow steps
 * through.
 *
 * A plain function returning an object of nodes, the same shape `zoomGroups`
 * and `jitsiGroups` have. The wizard puts each group behind a step; neither
 * shell owns the fields.
 *
 * NOTHING ABOUT THE PAYLOAD CHANGED IN THIS MOVE. Every field keeps its `name`,
 * its handler and its place in the submitted object. One field prints in a
 * different group, matching what the other platforms already do:
 *
 *   display_time_user_zone  Schedule -> Page. It changes what the meeting page
 *                           on the site prints, not when the meeting is.
 *
 * FOUR STEPS, NOT FIVE, and that is deliberate rather than an omission. Google
 * Meet has no in-meeting controls at all - no camera, no microphone, no
 * recording switch - so an "In meeting" step would be an empty room with a
 * label on the door. `inmeeting` is returned as null and the wizard drops it,
 * which is the same mechanism that already gives Teams four steps and this
 * platform now uses for the same honest reason.
 *
 * What Google Meet has instead is a handful of Google Calendar properties -
 * who gets told, how it shows on other people's calendars, whether it blocks
 * their time. Those are all answers to "who can see this and what are they
 * told", so they sit in Access with the passcode and the sign-up switch rather
 * than being given a step whose name would have to be invented.
 *
 * Every condition is the original, character for character - including the
 * numeric recurrence comparisons, which are loose on purpose because the values
 * arrive as strings from a select and as numbers from a saved meeting.
 *
 * @param {Object} props Everything the fields need, held by the form above.
 * @return {Object} `{ basicsRows, schedule, access, inmeeting, page }`.
 */
export default function googleMeetGroups( {
	formData,
	handleChange,
	/* True once somebody has pressed Create with something missing. Until then
	   a blank required field is simply blank, not an error. */
	showErrors = false,
	meetingDescription,
	handleMeetingDescription,
	imageUrl,
	setImageUrl,
	setImageID,
	handleWeekdays,
	/* GoodMeet only: option lists for the co-host and visibility rows. */
	lookups = { roleOptions: [], userOptions: [] },
	/* Set on the edit screen, where the Classroom card shows the post status. */
	meetingId = 0,
	/* Edit screen only: why the saved course links could not be read. */
	lmsLoadError = '',
} ) {
	const options = googleMeetOptions();
	const pro = isProActive();
	const recurring = formData.enable_recurring_meeting && pro;

	const switchRow = ( { label, hint, name, checked, locked = false } ) => (
		<FormRow key={ name } label={ label } hint={ hint }>
			{ ( id ) => (
				<>
					<Switch
						id={ id }
						name={ name }
						checked={ checked }
						onChange={ handleChange }
						disabled={ locked }
					/>
					{ locked && <ProLock /> }
				</>
			) }
		</FormRow>
	);

	/*
	 * One call site, two controls, and the options decide which.
	 *
	 * Every one of these was a dropdown, including the ones offering Day or
	 * Weekdays. A closed menu for a two-word answer is recall where recognition
	 * would do, and it costs two clicks to say something the row could simply
	 * have shown: open the menu, read the options, pick one, and only then find
	 * out what the alternative was.
	 *
	 * `fitsSegmented` is the whole rule - two to four options that fit the
	 * control column - and it lives in the component rather than here so all
	 * five platforms answer it identically and no call site judges it by eye.
	 * Anything longer keeps the dropdown, which is the right control for a list
	 * you would rather have closed.
	 *
	 * `String()` on the way out because that is exactly what the select sent: a
	 * native `event.target.value` is always a string, whatever type the option
	 * list wrote. Without it a row backed by numeric options would start posting
	 * numbers the moment somebody touched it.
	 */
	const selectRow = ( { label, hint, name, value, opts, locked = false } ) => (
		fitsSegmented( opts )
			? (
				<FormRow key={ name } label={ label } hint={ hint } group>
					{ ( id ) => (
						<>
							<Segmented
								name={ name }
								labelledBy={ `${ id }-label` }
								value={ value }
								onChange={ ( next ) => handleChange( name, String( next ) ) }
								options={ opts }
								disabled={ locked }
							/>
							{ locked && <ProLock /> }
						</>
					) }
				</FormRow>
			)
			: (
				<FormRow key={ name } label={ label } hint={ hint }>
					{ ( id ) => (
						<>
							<KitSelect
								id={ id }
								name={ name }
								value={ value }
								onChange={ handleChange }
								options={ opts }
						disabled={ locked }
							/>
							{ locked && <ProLock /> }
						</>
					) }
				</FormRow>
			)
	);

	/*
	 * The three answers almost every meeting gives.
	 *
	 * Each keeps the time already chosen and moves only the day, so picking
	 * "Tomorrow" at 9:00 gives tomorrow at 9:00 rather than tomorrow at whatever
	 * o'clock it happens to be now.
	 */
	const startMoment = moment.tz( formData.startDateTime, zoneOf( formData.meeting_timezone ) );

	const dayFrom = ( days ) => moment.tz( zoneOf( formData.meeting_timezone ) )
		.add( days, 'day' )
		.hour( startMoment.hour() )
		.minute( startMoment.minute() )
		.second( 0 )
		.format();

	const sameDayAs = ( days ) => startMoment.isSame( moment.tz( zoneOf( formData.meeting_timezone ) ).add( days, 'day' ), 'day' );

	const startPresets = [
		{ label: langString( 'cm_today' ), value: dayFrom( 0 ), active: sameDayAs( 0 ) },
		{ label: langString( 'cm_tomorrow' ), value: dayFrom( 1 ), active: sameDayAs( 1 ) },
		{ label: langString( 'cm_next_week' ), value: dayFrom( 7 ), active: sameDayAs( 7 ) },
	];

	const durationPresets = [ 30, 45, 60 ].map( ( total ) => ( {
		label: 60 === total ? langString( 'cm_hour_short' ) : sprintf( langString( 'cm_min_short' ), total ),
		hours: Math.floor( total / 60 ),
		minutes: total % 60,
		active: ( Number( formData.duration_hours ) * 60 + Number( formData.duration_minutes ) ) === total,
	} ) );

	/* ------------------------------------------------------------- basics -- */

	/*
	 * The name, and then whatever else this platform asks for.
	 *
	 * Two exports because the shell renders the platform picker between
	 * them. The order on the card is type, name, platform: the type is asked
	 * first because it narrows the platforms, the name second because it is
	 * the one thing somebody always has in mind before anything else, and
	 * the platform after both because it is a decision about plumbing rather
	 * than about the thing being made.
	 *
	 * The label names a meeting, because this platform makes nothing else.
	 * Zoom and Webex are the two that can hold a webinar, and their label
	 * follows the type control on the card above.
	 */
	const basicsRows = (
		<>
			<FormRow
				label={ langString( 'meeting_name' ) }
				error={ showErrors && ! String( formData.title || '' ).trim() ? langString( 'err_name_required' ) : '' }
				required
			>
				{ ( id ) => (
					<TextInput
						id={ id }
						name="title"
						value={ formData.title }
						onChange={ handleChange }
						placeholder={ langString( 'meeting_name_placeholder' ) }
						invalid={ showErrors && ! String( formData.title || '' ).trim() }
						required
					/>
				) }
			</FormRow>
		</>
	);

	const basicsMore = (
		<>
			{ /* A textarea: the summary is the body of the calendar invite and often runs to a few lines. */ }
			<FormRow label={ langString( 'meeting_summary' ) } hint={ langString( 'meeting_summary_help' ) } wide>
				{ ( id ) => (
					/* Same width as the Meeting name field above it. */
					<div className="gmt-w-full gmt-max-w-[340px] max-[600px]:gmt-max-w-none">
						<TextArea
							id={ id }
							name="meeting_summary"
							placeholder={ langString( 'summary_placeholder' ) }
							value={ formData.meeting_summary }
							onChange={ handleChange }
						/>
					</div>
				) }
			</FormRow>
		</>
	);

	/* ----------------------------------------------------------- schedule -- */

	const schedule = (
		<StepCard title={ langString( 'cm_q_schedule' ) } summary={ langString( 'cm_q_schedule_sub' ) }>
			<FormRow label={ langString( 'start_datetime' ) } required>
				{ ( id ) => (
					<span className="gmt-w-full">
						<Presets
							label={ langString( 'start_datetime' ) }
							options={ startPresets }
							onPick={ ( option ) => handleChange( 'startDateTime', option.value ) }
						/>

						<DateTimeField
							id={ id }
							value={ formData.startDateTime }
							timezone={ formData.meeting_timezone }
							onChange={ ( next ) => handleChange( 'startDateTime', next ) }
							min={ moment().format() }
						/>
					</span>
				) }
			</FormRow>

			<FormRow label={ langString( 'duration' ) }>
				{ ( id ) => (
					<span className="gmt-w-full">
						<Presets
							label={ langString( 'duration' ) }
							options={ durationPresets }
							onPick={ ( option ) => {
								handleChange( 'duration_hours', option.hours );
								handleChange( 'duration_minutes', option.minutes );
							} }
						/>

						<span className="gmt-flex gmt-items-center gmt-gap-2">
{ /*
							  * The duration pair, on the kit's own dropdown.
							  *
							  * These were the last two native selects on the wizard, and they sit one
							  * row under the timezone, which is not - so the same card offered two
							  * different menus depending on which control you opened.
							  */ }
							<KitSelect
								id={ id }
								name="duration_hours"
								value={ formData.duration_hours }
								onChange={ handleChange }
								width={ 84 }
								ariaLabel={ langString( 'hours' ) }
								options={ [ ...Array( 25 ).keys() ].map( ( hour ) => ( { value: hour, label: String( hour ) } ) ) }
							/>

							<span className="gmt-text-[13px] gmt-text-slate-600">
								{ formData.duration_hours >= 0 && formData.duration_hours <= 1 ? langString( 'hour' ) : langString( 'hours' ) }
							</span>

<KitSelect
								name="duration_minutes"
								value={ formData.duration_minutes }
								onChange={ handleChange }
								width={ 84 }
								ariaLabel={ langString( 'minutes' ) }
								options={ minuteOptions( formData.duration_minutes ) }
							/>

							<span className="gmt-text-[13px] gmt-text-slate-600">
								{ formData.duration_minutes >= 0 && formData.duration_minutes <= 1 ? langString( 'minute' ) : langString( 'minutes' ) }
							</span>
						</span>
					</span>
				) }
			</FormRow>

			{ selectRow( {
				label: langString( 'timezone' ),
				name: 'meeting_timezone',
				value: formData.meeting_timezone,
				opts: options.timezones,
			} ) }

			{ selectRow( {
				label: langString( 'default_reminder_time' ),
				name: 'reminder_time',
				value: formData.reminder_time,
				opts: options.reminder,
				locked: ! pro,
			} ) }

			{ switchRow( {
				label: langString( 'recurring_meeting' ),
				name: 'enable_recurring_meeting',
				checked: formData.enable_recurring_meeting,
				locked: ! pro,
			} ) }

			{ recurring && (
				<Branch>
					{ selectRow( {
						label: langString( 'recurrence' ),
						name: 'recurrence_option',
						value: formData.recurrence_option,
						opts: options.recurrence,
					} ) }

					{ 1 == formData.recurrence_option && selectRow( {
						label: langString( 'repeat_every' ),
						hint: langString( 'repeat_every_help' ),
						name: 'repeat_day',
						value: formData.repeat_day,
						opts: options.repeatDay,
					} ) }

					{ 4 == formData.recurrence_option && selectRow( {
						label: langString( 'repeat_every' ),
						hint: langString( 'repeat_every_help' ),
						name: 'repeat_year',
						value: formData.repeat_year,
						opts: options.repeatYear,
					} ) }

					{ 2 == formData.recurrence_option && selectRow( {
						label: langString( 'repeat_every' ),
						hint: langString( 'repeat_every_help' ),
						name: 'repeat_weekly',
						value: formData.repeat_weekly,
						opts: options.repeatWeekly,
					} ) }

					{ 3 == formData.recurrence_option && selectRow( {
						label: langString( 'repeat_every' ),
						hint: langString( 'repeat_every_help' ),
						name: 'repeat_monthly',
						value: formData.repeat_monthly,
						opts: options.repeatMonthly,
					} ) }

					{ 3 == formData.recurrence_option && selectRow( {
						label: langString( 'occurs_on_monthly' ),
						hint: langString( 'select_occurs_type' ),
						name: 'occurs_on_monthly',
						value: formData.occurs_on_monthly,
						opts: options.occursMonthly,
					} ) }

					{ 3 == formData.recurrence_option && 'weekdays' == formData.occurs_on_monthly && selectRow( {
						label: langString( 'set_order' ),
						hint: langString( 'set_order_help' ),
						name: 'set_month_order',
						value: formData.set_month_order,
						opts: options.monthOrder,
					} ) }

					{ 3 == formData.recurrence_option && 'weekdays' == formData.occurs_on_monthly && selectRow( {
						label: langString( 'set_weekday' ),
						name: 'set_monthly_weekday',
						value: formData.set_monthly_weekday,
						opts: options.monthlyWeekdays,
					} ) }

					{ 2 == formData.recurrence_option && (
						<WeekdayPicker
							label={ langString( 'occurs_on' ) }
							hint={ langString( 'occurs_on_hint' ) }
							weekdays={ formData.weekdays || [] }
							onChange={ handleWeekdays }
						/>
					) }

					{ 5 != formData.recurrence_option && selectRow( {
						label: langString( 'ends' ),
						hint: langString( 'select_end_type' ),
						name: 'end_type',
						value: formData.end_type,
						opts: options.endType,
					} ) }

					{ 'occurrences' == formData.end_type && 5 != formData.recurrence_option && selectRow( {
						label: langString( 'set_num_occurrences' ),
						hint: langString( 'set_num_occurrences_help' ),
						name: 'set_number_of_occurrences',
						value: formData.set_number_of_occurrences,
						opts: options.occurrences,
					} ) }

					{ 'date' == formData.end_type && 5 != formData.recurrence_option && (
						<FormRow
							label={ langString( 'set_end_date' ) }
							hint={ langString( 'set_end_date_help' ) }
							error={ showErrors && endsBeforeStart( formData ) ? langString( 'err_end_before_start' ) : '' }
						>
							{ ( id ) => (
								<>
									<DateTimeField
										id={ id }
										value={ formData.end_date_time }
										timezone={ formData.meeting_timezone }
										onChange={ ( next ) => handleChange( 'end_date_time', next ) }
										min={ formData.startDateTime || moment().format() }
										withTime={ false }
									/>
									{ /*
									  * The wizard finds problems with `:invalid`, opens their
									  * step and focuses them. The day picker is a button, so
									  * this stand-in carries the state and hands focus on.
									  */ }
									{ endsBeforeStart( formData ) && (
										<input
											className="gmt-sr-only"
											type="text"
											value=""
											required
											tabIndex={ -1 }
											aria-hidden="true"
											onChange={ () => {} }
											onFocus={ () => {
												const day = document.getElementById( id );

												if ( day ) {
													day.focus();
												}
											} }
										/>
									) }
								</>
							) }
						</FormRow>
					) }
				</Branch>
			) }
		</StepCard>
	);

	/* ------------------------------------------------------------- access -- */

	const access = (
		<StepCard title={ langString( 'cm_q_access' ) } summary={ langString( 'cm_q_access_sub_calendar' ) }>
			{ /*
			  * The passcode row is gone, because a Google Calendar event has
			  * nowhere to put one.
			  *
			  * `goodmeet_prepare_google_meet_data` sends summary, description,
			  * start, end, timezone, attendees, reminders, sendUpdates,
			  * transparency, visibility, status and the conference request. No
			  * password, because Google's API has no field for it and Google
			  * Meet has no passcode - it admits people by knocking instead.
			  *
			  * So this input stored a string, showed a padlock over it, and
			  * changed nothing about who could join. Zoom, Webex and Jitsi
			  * keep theirs: all three actually apply it.
			  *
			  * The "No password" flag on All Meetings is platform-aware for
			  * the same reason. See `takesPasscode` in meeting-utils.
			  */ }
			{ switchRow( {
				label: langString( 'require_registration' ),
				hint: langString( 'should_register_help' ),
				name: 'enable_should_register',
				checked: formData.enable_should_register,
				locked: ! pro,
			} ) }

			{ /*
			  * Of the four Google Calendar choices only "Send updates" decides
			  * something people notice (who gets an email). The other three
			  * fold into "More options" at the foot of this card (Hick's law).
			  * Same fields, same names, still mounted, so the payload is unchanged.
			  */ }
			{ selectRow( {
				label: langString( 'send_updates' ),
				hint: langString( 'send_updates_hint' ),
				name: 'send_updates',
				value: formData.send_updates,
				opts: options.sendUpdates,
				locked: ! pro,
			} ) }

			{ /*
			  * GoodMeet keeps the password row that MeetingHub removed.
			  *
			  * MeetingHub dropped it because Google's API has no passcode field, and
			  * that is true of the Calendar request here too. But GoodMeet Pro reads
			  * the stored value itself: Goodmeet_Pro_Ajax compares it against the
			  * password a visitor types before revealing the join link, and the
			  * WooCommerce integration mails it to buyers. Removing the row would
			  * leave every new meeting with whatever the default happened to be.
			  */ }
			<FormRow key="password" label={ langString( 'password' ) } hint={ langString( 'password_hint_gm' ) }>
				{ ( id ) => (
					<>
						<TextInput
							id={ id }
							name="password"
							value={ formData.password }
							onChange={ handleChange }
							maxLength={ 10 }
							disabled={ ! pro }
						/>
						{ ! pro && <ProLock /> }
					</>
				) }
			</FormRow>

			{ selectRow( {
				label: langString( 'cohost_mode' ),
				hint: langString( 'cohost_mode_hint' ),
				name: 'cohost_mode',
				value: formData.cohost_mode,
				opts: options.cohostMode,
				locked: ! pro,
			} ) }

			{ ( 'custom_extra' === formData.cohost_mode || 'custom_only' === formData.cohost_mode ) && (
				<>
					<FormRow key="cohost_users_custom" label={ langString( 'cohost_users' ) } hint={ langString( 'cohost_users_hint' ) }>
						{ ( id ) => (
							<Select
								inputId={ id }
								isMulti
								isDisabled={ ! pro }
								options={ lookups.userOptions }
								value={ lookups.userOptions.filter( ( o ) => ( formData.cohost_users_custom || [] ).map( Number ).includes( Number( o.value ) ) ) }
								onChange={ ( picked ) => handleChange( 'cohost_users_custom', ( picked || [] ).map( ( o ) => o.value ) ) }
								className="gmt-w-full"
								classNamePrefix="gmt-rs"
								menuPortalTarget={ document.body }
								placeholder={ langString( 'select_users' ) }
								styles={ selectStyles() }
							/>
						) }
					</FormRow>

					<FormRow key="cohost_emails_custom" label={ langString( 'cohost_emails' ) } hint={ langString( 'cohost_emails_hint' ) }>
						{ ( id ) => (
							<CreatableSelect
								inputId={ id }
								isMulti
								isDisabled={ ! pro }
								value={ ( formData.cohost_emails_custom || [] ).map( ( e ) => ( { value: e, label: e } ) ) }
								onChange={ ( picked ) => handleChange( 'cohost_emails_custom', ( picked || [] ).map( ( o ) => o.value ) ) }
								className="gmt-w-full"
								classNamePrefix="gmt-rs"
								menuPortalTarget={ document.body }
								placeholder={ langString( 'type_email_enter' ) }
								styles={ selectStyles() }
							/>
						) }
					</FormRow>
				</>
			) }

			{ selectRow( {
				label: langString( 'meeting_visibility' ),
				hint: langString( 'meeting_visibility_hint' ),
				name: 'meeting_visibility',
				value: formData.meeting_visibility,
				opts: options.meetingVisibility,
				locked: ! pro,
			} ) }

			{ 'role_based' === formData.meeting_visibility && (
				<FormRow key="visibility_roles_custom" label={ langString( 'visibility_roles' ) }>
					{ ( id ) => (
						<Select
							inputId={ id }
							isMulti
							isDisabled={ ! pro }
							options={ lookups.roleOptions }
							value={ lookups.roleOptions.filter( ( o ) => ( formData.visibility_roles_custom || [] ).includes( o.value ) ) }
							onChange={ ( picked ) => handleChange( 'visibility_roles_custom', ( picked || [] ).map( ( o ) => o.value ) ) }
							className="gmt-w-full"
							classNamePrefix="gmt-rs"
							menuPortalTarget={ document.body }
							placeholder={ langString( 'select_roles' ) }
							styles={ selectStyles() }
						/>
					) }
				</FormRow>
			) }

			<MoreRows label={ __( 'More options', 'goodmeet' ) } summary={ __( 'Calendar visibility, status, show as', 'goodmeet' ) }>
				{ selectRow( {
					label: langString( 'visibility_on_calendar' ),
					hint: langString( 'google_visibility_hint' ),
					name: 'event_visibility',
					value: formData.event_visibility,
					opts: options.visibility,
					locked: ! pro,
				} ) }

				{ selectRow( {
					label: langString( 'default_event_status' ),
					hint: langString( 'event_status_hint' ),
					name: 'event_status',
					value: formData.event_status,
					opts: options.eventStatus,
					locked: ! pro,
				} ) }

				{ selectRow( {
					label: langString( 'transparency' ),
					hint: langString( 'transparency_hint' ),
					name: 'transparency',
					value: formData.transparency,
					opts: options.transparency,
					locked: ! pro,
				} ) }
			</MoreRows>
		</StepCard>
	);

	/* --------------------------------------------------------------- page -- */

	/*
	 * Empty follows Settings → Meeting themes, so changing the site default
	 * still moves this meeting. A saved theme that is no longer registered
	 * (its add-on is off) stays listed, so saving the form never drops it.
	 */
	/* Meetings saved before this field have no value and follow the default.
	   Missing or partial data (an older cached script, another plugin's
	   enqueue) still gives a working select. */
	const themes = ( window.goodmeetMeetingsData && window.goodmeetMeetingsData.meeting_themes ) || {};
	const themeChoices = Array.isArray( themes.choices ) ? themes.choices.filter( ( o ) => o && o.value ) : [];
	const themeValue = 'string' === typeof formData.meeting_theme ? formData.meeting_theme : '';
	const themeOptions = [
		{ value: '', label: sprintf( langString( 'meeting_theme_site_default' ), themes.default_label || langString( 'default' ) ) },
		...themeChoices,
	];
	if ( themeValue && ! themeChoices.some( ( o ) => o.value === themeValue ) ) {
		themeOptions.push( { value: themeValue, label: sprintf( langString( 'meeting_theme_unavailable' ), themeValue ) } );
	}
	const themeHint = themes.settings_url
		? (
			<>
				{ langString( 'meeting_theme_hint' ) }{ ' ' }
				<a
					className={ `gmt-font-medium gmt-text-brand gmt-underline gmt-underline-offset-2 hover:gmt-text-brand-hover ${ RING }` }
					href={ themes.settings_url }
					target="_blank"
					rel="noopener noreferrer"
				>
					{ langString( 'meeting_theme_customize' ) }
					<span className="gmt-sr-only">{ __( '(opens in a new tab)', 'goodmeet' ) }</span>
				</a>
			</>
		)
		: langString( 'meeting_theme_hint' );

	const page = (
		<StepCard title={ langString( 'cm_q_page' ) } summary={ langString( 'cm_q_page_sub' ) }>
			<FormRow label={ langString( 'meeting_theme' ) } hint={ themeHint }>
				{ ( id ) => (
					<KitSelect
						id={ id }
						name="meeting_theme"
						value={ themeValue }
						onChange={ handleChange }
						options={ themeOptions }
					/>
				) }
			</FormRow>

			<FormRow
				label={ langString( 'meeting_description' ) }
				hint={ langString( 'meeting_description_help' ) }
				stack
			>
				{ () => (
					<div className="gmt-w-full">
						<DescriptionEditor
							value={ meetingDescription }
							onChange={ handleMeetingDescription }
							placeholder={ langString( 'description_placeholder' ) }
						/>
					</div>
				) }
			</FormRow>

			<FormRow label={ langString( 'meeting_thumbnail' ) } hint={ langString( 'meeting_thumbnail_hint' ) }>
				{ () => (
					<ThumbnailPicker
						imageUrl={ imageUrl }
						setImageUrl={ setImageUrl }
						setImageID={ setImageID }
					/>
				) }
			</FormRow>

			{ switchRow( {
				label: langString( 'show_user_timezone' ),
				hint: langString( 'show_user_timezone_hint' ),
				name: 'display_time_user_zone',
				checked: formData.display_time_user_zone,
			} ) }

			{ switchRow( {
				label: langString( 'hide_sidebar' ),
				hint: langString( 'tip_hide_sidebar' ),
				name: 'hide_sidebar',
				checked: formData.hide_sidebar,
			} ) }

			{ switchRow( {
				label: langString( 'hide_header_footer' ),
				hint: langString( 'tip_hide_header_footer' ),
				name: 'hide_header_footer',
				checked: formData.hide_header_footer,
			} ) }
		</StepCard>
	);

	/* Null, not an empty card: the wizard drops a step with no content, so the
	   rail shows four rather than five with one of them blank. */
	const accessWithClassroom = (
		<>
			{ access }
			<ClassroomCard formData={ formData } handleChange={ handleChange } meetingId={ meetingId } />
			{ /* Renders only when an extension supplies course data; see LmsCoursesCard. */ }
			<LmsCoursesCard formData={ formData } handleChange={ handleChange } meetingId={ meetingId } loadError={ lmsLoadError } />
		</>
	);

	return { basicsRows, basicsMore, schedule, access: accessWithClassroom, inmeeting: null, page };
}
