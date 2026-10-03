import React, { useEffect, useState, useRef } from 'react';
import apiError from '../kit/apiError';
import Notice from '../kit/Notice';
import googleMeetGroups, { defaultEndDate, endsBeforeStart, endFollowsStart } from './GoogleMeetFields';
import useGoodmeetAccess from './useGoodmeetAccess';
import { classroomPayload } from './ClassroomCard';
import { lmsPayload, loadMeetingLinks } from './LmsCoursesCard';
import MeetingIdentity from '../kit/MeetingIdentity';
import StepCard from '../kit/StepCard';
import Wizard from '../kit/Wizard';
import zoneOf from '../kit/zone';
import RichText from '../kit/RichText';
import Datetime from 'react-datetime';
import 'react-datetime/css/react-datetime.css';
import DatePicker from 'react-datepicker';
import { useNavigate } from 'react-router-dom';
import Spinner from '../../../common/Spinner';
import MhInput from '../../../common/fields/MhInput';
import MhSelect from '../../../common/fields/MhSelect';
import MhSwitcher from '../../../common/fields/MhSwitcher';
import TimezoneList from '../../../common/fields/TimezoneList';
import MhDurationSelect from '../../../common/fields/MhDurationSelect';
import MhTextArea from '../../../common/fields/MhTextArea';
import MhCheckbox from '../../../common/fields/MhCheckbox';
import { isProActive } from '../../../../Helpers';
import { toast } from 'react-toastify';
const { __ } = wp.i18n;
import ImageUploader from '../../../common/ImageUploader';
import moment from 'moment-timezone';
import { langString } from '../../../../Helpers';

const GoogleMeeEditForm = ({ meetingId, meetingDetails }) => {
	const navigate = useNavigate();
	const [formData, setFormData] = useState({});
	const lookups = useGoodmeetAccess( formData, setFormData );
	/* True once somebody has pressed the primary with something missing. Until
	   then a blank required field is simply blank, not an error - the same rule
	   the create screen follows.

	   This declaration was missing while both `showErrors` and `setShowErrors`
	   were already being used below, so the component threw "showErrors is not
	   defined" on its first render and this screen was blank: no rail, no
	   fields, nothing. Editing a Google Meet meeting was not possible at all.
	   The other three edit shells each carry the same two lines. */
	const [ showErrors, setShowErrors ] = useState( false );
	const [errorMessage, setErrorMessage] = useState('');
	/* Why the saved course links could not be read; nothing is sent for them then. */
	const [ lmsLoadError, setLmsLoadError ] = useState( '' );
	const [loading, setLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);
	const hiddenSubmitRef = useRef(null);
	const [imageUrl, setImageUrl] = useState('');
	const [imageId, setImageID] = useState('');

	const [meetingDescription, setMeetingDescription] = useState('');

	function handleMeetingDescription(e) {
		setMeetingDescription(e.target.value);
	}

	// Define default weekdays array
	const defaultWeekdays = [
		{ label: langString('sunday'), value: 1, checked: false },
		{ label: langString('monday'), value: 2, checked: false },
		{ label: langString('tuesday'), value: 3, checked: false },
		{ label: langString('wednesday'), value: 4, checked: false },
		{ label: langString('thursday'), value: 5, checked: false },
		{ label: langString('friday'), value: 6, checked: false },
		{ label: langString('saturday'), value: 7, checked: false },
	];

	const handleWeekdays = (updatedOptions) => {
		// Update the formData state with the updated weekdays array
		setFormData(prevState => ({
			...prevState,
			weekdays: updatedOptions
		}));
	};

	const formatDate = (dateString, timezone) => {
		return dateString ? moment.tz(dateString, zoneOf(timezone)).format() : null;
	};

	useEffect(() => {
		if (meetingDetails) {

			// Initialize the weekdays array based on the meeting details
			let weekdaysData = [...defaultWeekdays];
			
			// If meeting details has weekdays as an array of values
			if (Array.isArray(meetingDetails.settings?.weekdays)) {
				// Convert the array of values [1, 3, 5, 7] to checked weekdays
				weekdaysData = defaultWeekdays.map(day => ({
					...day,
					checked: meetingDetails.settings.weekdays.includes(day.value)
				}));
			} 
			// If meeting details has weekdays as an array of objects
			else if (Array.isArray(meetingDetails.settings?.weekdays) && 
				typeof meetingDetails.settings?.weekdays[0] === 'object') {
				weekdaysData = meetingDetails.settings.weekdays;
			}

			setFormData({
				title: meetingDetails.title,
				selected_platform: meetingDetails.settings.selected_platform,
				startDateTime: formatDate(meetingDetails.settings.startDateTime, meetingDetails.settings.meeting_timezone),
				end_date_time: meetingDetails.settings?.end_date_time || defaultEndDate( meetingDetails.settings.startDateTime, meetingDetails.settings.meeting_timezone ),
				meeting_timezone: meetingDetails.settings.meeting_timezone,
				password: meetingDetails.settings.password,
				duration_hours: meetingDetails.settings.duration_hours,
				duration_minutes: meetingDetails.settings.duration_minutes,
				hide_sidebar: meetingDetails.settings.hide_sidebar,
				hide_header_footer: meetingDetails.settings.hide_header_footer,
				meeting_theme: meetingDetails.settings?.meeting_theme || '',
				enable_should_register: meetingDetails.settings.enable_should_register,
				enable_recurring_meeting: meetingDetails.settings.enable_recurring_meeting,
				recurrence_option: meetingDetails.settings?.recurrence_option || 1,
				end_type: meetingDetails.settings?.end_type || 'date',
				set_number_of_occurrences: meetingDetails.settings?.set_number_of_occurrences || 1,
				repeat_day: meetingDetails.settings?.repeat_day || 1,
				repeat_year: meetingDetails.settings?.repeat_year || 1,
				repeat_weekly: meetingDetails.settings?.repeat_weekly || 1,
				repeat_monthly: meetingDetails.settings?.repeat_monthly || 1,
				weekdays: weekdaysData,
				occurs_on_monthly: meetingDetails.settings?.occurs_on_monthly || 'day',
				set_month_order: meetingDetails.settings?.set_month_order || 1,
				/* Older meetings stored 1-7 (Sunday first); the options are BYDAY codes. */
				set_monthly_weekday: ( { 1: 'SU', 2: 'MO', 3: 'TU', 4: 'WE', 5: 'TH', 6: 'FR', 7: 'SA' } )[ String( meetingDetails.settings?.set_monthly_weekday ) ] || meetingDetails.settings?.set_monthly_weekday || 'MO',
				meeting_summary: meetingDetails.settings.meeting_summary,
				duration_minutes: meetingDetails.settings.duration_minutes,
				reminder_time: meetingDetails.settings.reminder_time,
				event_status: meetingDetails.settings.event_status,
				send_updates: meetingDetails.settings.send_updates,
				transparency: meetingDetails.settings.transparency,
				event_visibility: meetingDetails.settings.event_visibility,
				display_time_user_zone: meetingDetails.settings?.display_time_user_zone || 0,
				/* GoodMeet only. See useGoodmeetAccess. */
				meeting_visibility: meetingDetails.settings?.meeting_visibility || 'inherit',
				visibility_roles_custom: Array.isArray(meetingDetails.settings?.visibility_roles_custom)
					? meetingDetails.settings.visibility_roles_custom
					: [],
				classroom_course_id: meetingDetails.settings?.classroom_course_id || '',
				/* Every class, main one first; see ClassroomProFields. */
				classroom_course_ids: meetingDetails.settings?.classroom_course_id
					? [ String( meetingDetails.settings.classroom_course_id ), ...( Array.isArray( meetingDetails.settings?.classroom_course_ids ) ? meetingDetails.settings.classroom_course_ids.map( String ) : [] ) ]
					: undefined,
				classroom_topics: meetingDetails.settings?.classroom_topics || {},
				classroom_roster_only: !! meetingDetails.settings?.classroom_roster_only,
				cohost_mode: meetingDetails.settings?.cohost_mode || 'inherit',
				cohost_users_custom: Array.isArray(meetingDetails.settings?.cohost_users_custom)
					? meetingDetails.settings.cohost_users_custom.map((v) => parseInt(v, 10)).filter(Boolean)
					: [],
				cohost_emails_custom: Array.isArray(meetingDetails.settings?.cohost_emails_custom)
					? meetingDetails.settings.cohost_emails_custom
					: [],

			});

			setMeetingDescription(meetingDetails.meeting_description);
			setImageUrl(meetingDetails.settings.image_url);
			setImageID(meetingDetails.settings.image_id);
			setLoading(false);

			/* Where the meeting is attached, for the "Add to a course" card.
			   Merged in after the fields above, and only once it has loaded. */
			loadMeetingLinks( parseInt( meetingId, 10 ) || 0 )
				.then( ( saved ) => {
					if ( saved ) {
						setLmsLoadError( '' );
						setFormData( ( prev ) => ( { ...prev, lms_links: saved.links, lms_access: saved.access } ) );
					}
				} )
				.catch( ( error ) => setLmsLoadError( ( error && error.message ) || __( 'The request failed.', 'goodmeet' ) ) );
		}
	}, [meetingDetails]);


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
				path: `goodmeet/v1/meetings/${meetingId}`,
				method: 'PUT',
				data: {
					id: meetingId,
					title: formData.title,
					selected_platform: formData.selected_platform,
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
					...lmsPayload( formData, true ),
				},
			});

			if (response.hasOwnProperty("id")) {
				toast.success( langString('meeting_updated') );
				setErrorMessage('');
				navigate('/');
			}

			if (response && response.error ) {
				toast.error(langString('failed_update_meeting'));
				setErrorMessage(response.error);
			}

			if (!response) {
				toast.error(langString('failed_update_meeting'));
				setErrorMessage(langString('check_google_meet_settings') );
			}

		} catch (error) {
			// A refused REST call lands here. Show its reason rather than only logging it.
			console.error(langString('api_error'), error);
			toast.error(langString('failed_update_meeting'));
			setErrorMessage( ( error && error.message ) || langString('check_google_meet_settings') );
		} finally {
			// Enable the button after API request is complete (success or error)
			setIsSaving(false);
		}
	};

	const Timezones = TimezoneList();

	if (loading) {
		return <Spinner />;
	}

	const handleStickySaveClick = () => {
		// Trigger form submission by calling submit() method on the form
		hiddenSubmitRef.current.click();
	};

	const handleCloseError = () => {
		setErrorMessage('');
	};
	
	const defaultReminderOptions = [
		{ value: '1', label: langString('minutes_before_1') },
		{ value: '5', label: langString('minutes_before_5') },
		{ value: '15', label: langString('minutes_before_15')},
		{ value: '30', label: langString('minutes_before_30') },
	];

	const defaultEventStatusOptions = [
		{ value: 'confirmed', label: langString('confirmed') },
		{ value: 'tentative', label: langString('tentative') },
	];

	const sendStatusOptions = [
		{ value: 'all', label: langString('gc_send_all') },
		{ value: 'externalOnly', label: langString('external_only') },
		{ value: 'none', label: langString('gc_send_none') },
	];

	const transparencyOptions = [
		{ value: 'opaque', label: langString('opaque_block') },
		{ value: 'transparent', label: langString('transparent_not_block') },
	];

	const eventVisibilityOptions = [
		{ value: 'default', label: langString('gc_visibility_default') },
		{ value: 'public', label: langString('public') },
		{ value: 'private', label: langString('private') },
	];

	// Recurrence Options
	const recurrenceOptions = [
		{ value: '1', label: langString('daily') },
		{ value: '2', label: langString('weekly') },
		{ value: '3', label: langString('monthly') },
		{ value: '4', label: langString('yearly') },
	];

	// set_month_order
	const monthOrder = [
		{ value: 1, label: langString('first_week') },
		{ value: 2, label: langString('second_week') },
		{ value: 3, label: langString('third_week') },
		{ value: 4, label: langString('fourth_week') },
		{ value: -1, label: langString('last_week') },
	];

	// set_monthly_weekday
	const monthlyWeekdays = [
		{ value: 'MO', label: langString('monday') },
		{ value: 'TU', label: langString('tuesday') },
		{ value: 'WE', label: langString('wednesday') },
		{ value: 'TH', label: langString('thursday')},
		{ value: 'FR', label: langString('friday') },
		{ value: 'SA', label: langString('saturday') },
		{ value: 'SU', label: langString('sunday') },
	];

	// Repeat monthly
	const repeatMonthly = [];
	for (let i = 1; i <= 12; i++) {
		repeatMonthly.push({ value: String(i), label: String(i) });
	}


	// Repeat Day
	const repeatDay = [];
	for (let i = 1; i <= 31; i++) {
		repeatDay.push({ value: String(i), label: String(i) });
	}

	// Repeat Year
	const repeatYear = [];
	for (let i = 1; i <= 12; i++) {
		repeatYear.push({ value: String(i), label: String(i) });
	}

	// Number of Occurrences
	const numberOfOccurrences = [];
	for (let i = 1; i <= 20; i++) {
		numberOfOccurrences.push({ value: String(i), label: String(i) });
	}

	// End Type
	const endType = [
		{ value: 'date', label: langString('by_date') },
		{ value: 'occurrences', label: langString('by_occurrences') },
		{ value: 'never', label: langString('never')},
	];

	// Occurs Monthly
	const occursMonthly = [
		{ value: 'day', label: langString('day') },
		{ value: 'weekdays', label: langString('weekdays') },
	];

	// Repeat Weekly 
	const repeatWeekly = [];
	for (let i = 1; i <= 12; i++) {
		repeatWeekly.push({ value: String(i), label: String(i) });
	}

	/*
	 * The wizard, the same one Create walks and the same one the other three
	 * edit screens moved onto.
	 *
	 * What was here was the pre-kit form: every field written out again in
	 * `gmt-form-group` markup, a floating save button pinned to the corner and
	 * a second one at the foot, and its own copy of the option lists. The
	 * fields it drew and the fields `googleMeetGroups` draws are the same
	 * fields - that module is what the create screen has used since this
	 * platform moved - so this shell keeps its loading, its state and its
	 * submit, and stops drawing anything.
	 *
	 * One save button, in the bar, where the other four screens keep it.
	 */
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
		meetingId: parseInt( meetingId, 10 ) || 0,
		lmsLoadError,
	} );

	return (
		<div className="gmt-tw">
			{ errorMessage && (
				<Notice
					{ ...apiError( errorMessage, { label: langString( 'google_meet' ), settingsUrl: 'admin.php?page=goodmeet-settings#/connect' }, 'edit' ) }
					onDismiss={ handleCloseError }
				/>
			) }

			<Wizard
				title={ langString( 'edit_meeting' ) }
				action={ langString( 'update_meeting' ) }
				savingLabel={ langString( 'updating' ) }
				isSaving={ isSaving }
				onSubmit={ handleSubmit }
				onInvalid={ () => setShowErrors( true ) }
				steps={ [
					{
						key: 'basics',
						content: (
							<StepCard
								title={ langString( 'cm_q_basics' ) }
								summary={ langString( 'cm_q_basics_sub_edit' ) }
							>
								{ /*
								  * What it is and where it runs, both stated, neither
								  * changeable. See MeetingIdentity for why the rows are
								  * chips rather than controls.
								  */ }
								<MeetingIdentity
									platform="google_meet"
									isWebinar={ false }
								/>

								{ groups.basicsRows }

								{ groups.basicsMore }
							</StepCard>
						),
					},
					{ key: 'schedule', content: groups.schedule },
					{
						/*
						 * The door and what happens through it, one step, with
						 * both cards keeping their own headings - the same step
						 * in the same place as the create screen.
						 *
						 * These were two steps here. A meeting was made in four
						 * and changed in five, so the map you learn on the way
						 * in is not the map you get on the way back.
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
			/>
		</div>
	);
};

export default GoogleMeeEditForm;
