import React, { useState, useEffect } from 'react';
import zoneOf from '../kit/zone';
import { PLUS } from '../kit/steps';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import moment from 'moment-timezone';

import googleMeetGroups, { defaultEndDate, endsBeforeStart, endFollowsStart } from './GoogleMeetFields';
import useGoodmeetAccess from './useGoodmeetAccess';
import { classroomPayload } from './ClassroomCard';
import { lmsPayload } from './LmsCoursesCard';
import Wizard from '../kit/Wizard';
import StepCard from '../kit/StepCard';
import Notice from '../kit/Notice';
import apiError from '../kit/apiError';
import { langString } from '../../../../Helpers';
import { defaultTitle } from '../kit/defaults';

/*
 * Create a Google Meet meeting.
 *
 * The fields live in GoogleMeetFields.js. This file keeps what is genuinely
 * its own: the defaults a new meeting starts from, and the POST.
 *
 * Two things went with the old shell rather than moving:
 *
 *   The floating duplicate of the primary button, which existed because the
 *   real one sat under a very long column. The wizard puts one Create in the
 *   sticky toolbar, reachable from every step, so a follower has nothing left
 *   to solve.
 *
 *   The on-load notice that said "configure Google Meet" whenever no account
 *   was connected. That is now the picker step own warning, which says the
 *   same thing beside the card you just chose and carries the button that
 *   fixes it. Printing it twice, in two shapes, on the same screen was the
 *   duplication this conversion is meant to remove.
 *
 * `errorMessage` stays for what it was actually needed for: a failed create.
 * It renders through the kit Notice, the same way Zoom, Webex and Teams do.
 */
const GoogleMeetForm = ({ platformStep, platformInfo }) => {
	const [errorMessage, setErrorMessage] = useState('');
	const [isSaving, setIsSaving] = useState(false);
	const [showErrors, setShowErrors] = useState(false);
	const navigate = useNavigate();
	var goodmeet_google_meet_settings = goodmeetMeetingsData.goodmeet_google_meet_settings;
	/* Per-user starting values, from the goodmeet_meeting_form_defaults filter. */
	const userDefaults = ( goodmeetMeetingsData.form_defaults && 'object' === typeof goodmeetMeetingsData.form_defaults ) ? goodmeetMeetingsData.form_defaults : {};
	const defaultTimezone = userDefaults.meeting_timezone || ( goodmeet_google_meet_settings ? goodmeet_google_meet_settings.meeting_timezone : goodmeetMeetingsData.goodmeet_timezone );

	const [meetingDescription, setMeetingDescription] = useState('');
	const [imageUrl, setImageUrl] = useState('');
	const [imageId, setImageID] = useState('');

	function handleMeetingDescription(e) {
		setMeetingDescription(e.target.value);
	}

	const handleWeekdays = (updatedOptions) => {
		// Extract the names of checked weekdays
		const checkedWeekdays = updatedOptions
			.filter(option => option.checked)
			.map(option => option.label.toLowerCase()); // Convert labels to lowercase

		// Update the formData state with the checked weekdays
		setFormData(prevState => ({
			...prevState,
			weekdays: updatedOptions
		}));
	};

	const weekdays = [
		{ label: langString('sunday'), value: 1, checked: false },
		{ label: langString('monday') , value: 2, checked: false },
		{ label: langString('tuesday'), value: 3, checked: false },
		{ label: langString('wednesday'), value: 4, checked: false },
		{ label: langString('thursday'), value: 5, checked: false },
		{ label: langString('friday') , value: 6, checked: false },
		{ label: langString('saturday'), value: 7, checked: false },
	];

	const [formData, setFormData] = useState({
		// Opens on the signed-in user's name, so the first press of Create
		// works. Always 'meeting': this platform cannot make a webinar, so it
		// is never handed the format. See kit/defaults.
		title: defaultTitle( 'meeting' ),
		startDateTime: moment.tz(new Date(), zoneOf(defaultTimezone)).format(),
		/* A month after the start, never today: see defaultEndDate. */
		end_date_time: defaultEndDate( new Date(), defaultTimezone ),
		password: goodmeetMeetingsData.goodmeet_password,
		/* defaultTimezone, not the site timezone. See the note in WebexForm:
		   the setting was read above, used for the start time, then ignored
		   here. */
		meeting_timezone: defaultTimezone,
		meeting_summary: '',
		duration_hours: 1,
		duration_minutes: 0,
		reminder_time: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.reminder_time : 1,
		event_status: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.event_status : 'tentative',
		send_updates: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.send_updates : 'none',
		transparency: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.transparency : 'transparent',
		event_visibility: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.event_visibility : 'default',
		hide_sidebar: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.hide_sidebar : false,
		hide_header_footer: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.hide_header_footer : false,
		/* Empty follows Settings → Meeting themes. */
		meeting_theme: '',
		enable_should_register: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.enable_should_register : false,
		enable_recurring_meeting: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.enable_recurring_meeting : false,
		recurrence_option: 1,
		end_type: 'date',
		set_number_of_occurrences: 1,
		repeat_day: 1,
		repeat_year: 1,
		repeat_weekly: 1,
		repeat_monthly: 1,
		weekdays: weekdays,
		occurs_on_monthly: 'day',
		set_month_order: 1,
		/* A BYDAY code, as the Weekday options store it. */
		set_monthly_weekday: 'MO',
		display_time_user_zone: 1,
		/* GoodMeet only. See useGoodmeetAccess. */
		meeting_visibility: 'inherit',
		visibility_roles_custom: [],
		cohost_mode: 'inherit',
		cohost_users_custom: [],
		cohost_emails_custom: [],
		/* The "Add to a course" card; sent only when it shows. */
		lms_links: [],
		lms_access: 'students',
		...userDefaults,
	});

	const lookups = useGoodmeetAccess( formData, setFormData );

	useEffect(() => {
		if (formData.meeting_timezone) {
			setFormData((prev) => ({
				...prev,
				startDateTime: moment.tz(prev.startDateTime, zoneOf(prev.meeting_timezone)).tz(zoneOf(formData.meeting_timezone)).format(),
				end_date_time: moment.tz(prev.end_date_time, zoneOf(prev.meeting_timezone)).tz(zoneOf(formData.meeting_timezone)).format(),
			}));
		}
	}, [formData.meeting_timezone]);


	const handleChange = (name, value) => {
		let updatedValue = value;
		
		// Convert only `startDateTime` to the specified timezone
		if (name === 'startDateTime') {
			// Keep the same local time but assign the timezone
			updatedValue = moment.tz(value, zoneOf(formData.meeting_timezone)).format();

			// Keep "Ends on" on or after the new start.
			setFormData({ ...formData, [name]: updatedValue, ...endFollowsStart( formData, updatedValue ) });
			return;
		}

		/* From the latest state: two changes in one click (a duration preset
		   sets hours, then minutes) would otherwise undo the first. */
		setFormData( ( prev ) => ( { ...prev, [ name ]: updatedValue } ) );
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		// The wizard catches this first; kept as a guard so no UNTIL before the first session is ever sent.
		if ( endsBeforeStart( formData ) ) {
			setShowErrors( true );
			return;
		}

		// Disable the button
		setIsSaving(true);

		try {
			// Make an API request using wp.apiFetch
			const response = await wp.apiFetch({
				path: 'goodmeet/v1/meetings',
				method: 'POST',
				data: {
					title: formData.title,
					startDateTime: formData.startDateTime,
					end_date_time: formData.end_date_time,
					meeting_timezone: formData.meeting_timezone,
					duration_hours: formData.duration_hours,
					meeting_summary: formData.meeting_summary,
					duration_minutes: formData.duration_minutes,
					reminder_time: formData.reminder_time,
					event_status: formData.event_status,
					send_updates: formData.send_updates,
					transparency: formData.transparency,
					event_visibility: formData.event_visibility,
					hide_sidebar: formData.hide_sidebar,
					hide_header_footer: formData.hide_header_footer,
					meeting_theme: formData.meeting_theme,
					password: formData.password,
					enable_should_register: formData.enable_should_register,
					enable_recurring_meeting: formData.enable_recurring_meeting,
					recurrence_option: formData.recurrence_option,
					repeat_day: formData.repeat_day,
					repeat_year: formData.repeat_year,
					end_type: formData.end_type,
					set_number_of_occurrences: formData.set_number_of_occurrences,
					repeat_weekly: formData.repeat_weekly,
					weekdays: formData.weekdays.filter(day => day.checked).map(day => day.value),
					repeat_monthly: formData.repeat_monthly,
					occurs_on_monthly: formData.occurs_on_monthly,
					set_month_order: formData.set_month_order,
					set_monthly_weekday: formData.set_monthly_weekday,
					meeting_description: JSON.stringify({ content: meetingDescription }),
					image_url: imageUrl,
					image_id: imageId,
					display_time_user_zone: formData.display_time_user_zone,
					meeting_visibility: formData.meeting_visibility,
					visibility_roles_custom: formData.visibility_roles_custom,
					cohost_mode: formData.cohost_mode,
					cohost_users_custom: formData.cohost_users_custom,
					cohost_emails_custom: formData.cohost_emails_custom,
					...classroomPayload( formData ),
					...lmsPayload( formData ),
				},
			});

			if (response.hasOwnProperty("id")) {
				toast.success(langString('meeting_created'));
				setErrorMessage('');
				navigate('/');
			}

			if (response && response.error ) {
				toast.error(langString('failed_create_meeting'));
				setErrorMessage(response.error);
			}

			if (!response) {
				toast.error(langString('failed_create_meeting'));
				setErrorMessage(langString('check_meet_settings') );
			}

		} catch (error) {
			// A refused REST call lands here. Show its reason rather than only logging it.
			console.error( langString('api_error'), error);
			toast.error(langString('failed_create_meeting'));
			setErrorMessage( ( error && error.message ) || langString('check_meet_settings') );
		} finally {
			// Enable the button after API request is complete (success or error)
			setIsSaving(false);
		}
	};



	const handleCloseError = () => {
		setErrorMessage('');
	};

	const groups = googleMeetGroups( {
		formData,
		handleChange,
		showErrors,
		meetingDescription,
		handleMeetingDescription,
		imageUrl,
		setImageUrl,
		setImageID,
		handleWeekdays,
		lookups,
	} );

	return (
		<div className="gmt-tw">
			{ errorMessage && (
				<Notice
					{ ...apiError( errorMessage, platformInfo ) }
					onDismiss={ handleCloseError }
				/>
			) }

			<Wizard
				title={ langString( 'add_new_meeting' ) }
				steps={ [
					{
						key: 'basics',
						content: (
							<StepCard
								title={ langString( 'cm_q_basics' ) }
								summary={ langString( 'cm_q_basics_sub' ) }
							>
								{ platformStep && platformStep.kind }
								{ groups.basicsRows }
								{ platformStep && platformStep.content }
								{ groups.basicsMore }
							</StepCard>
						),
						warn: platformStep && platformStep.warn,
						warnHint: platformStep && platformStep.warnHint,
					},
					{ key: 'schedule', content: groups.schedule },
					{
						/*
						 * The door and what happens through it, one step. Google Meet
						 * has no In meeting group, so this renders the one card - but it
						 * carries the same key and the same name as the other four
						 * platforms, because a rail that says People here and Access
						 * there would be describing the platform rather than the step.
						 */
						key: 'people',
						content: (
							<>
							{ groups.access }
							{ groups.inmeeting }
							</>
						),
					},
					{ key: 'page', content: groups.page },
				] }
				blocked={ platformStep && platformStep.blocked }
				onSubmit={ handleSubmit }
				onInvalid={ () => setShowErrors( true ) }
				isSaving={ isSaving }
				action={ langString( 'create_meeting' ) }
				actionIcon={ PLUS }
				savingLabel={ langString( 'creating' ) }
			/>
		</div>
	);
};

export default GoogleMeetForm;
