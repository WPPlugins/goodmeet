import React, { useState, useRef, useEffect } from 'react';
import Datetime from 'react-datetime';
import 'react-datetime/css/react-datetime.css';
import DatePicker from 'react-datepicker';
import 'react-datetime/css/react-datetime.css';
import { useNavigate } from "react-router-dom";
import MhInput from '../../../common/fields/MhInput';
import MhSelect from '../../../common/fields/MhSelect';
import MhSwitcher from '../../../common/fields/MhSwitcher';
import TimezoneList from '../../../common/fields/TimezoneList';
import MhDurationSelect from '../../../common/fields/MhDurationSelect';
import { generateRandomRoom } from '../../RandomRoomGenerator';
import MhTextArea from '../../../common/fields/MhTextArea';
import MhCheckbox from '../../../common/fields/MhCheckbox';
import MhMultiSelect from '../../../common/fields/MhMultiSelect';
import MhCreatableSelect from '../../../common/fields/MhCreatableSelect';
import Editor from 'react-simple-wysiwyg';
import { isProActive } from '../../../../Helpers';
import { toast } from 'react-toastify';
const { __ } = wp.i18n;
import ImageUploader from '../../../common/ImageUploader';
import moment from 'moment-timezone';

const GoogleMeetForm = () => {
	const [errorMessage, setErrorMessage] = useState('');
	const [isSaving, setIsSaving] = useState(false);
	const navigate = useNavigate();
	const hiddenSubmitRef = useRef(null);
	var goodmeet_google_meet_settings = goodmeetMeetingsData.goodmeet_google_meet_settings;
	const defaultTimezone = goodmeet_google_meet_settings ? goodmeet_google_meet_settings.meeting_timezone : goodmeetMeetingsData.goodmeet_timezone;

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
		{ label: __('Sunday', 'goodmeet'), value: 1, checked: false },
		{ label: __('Monday', 'goodmeet'), value: 2, checked: false },
		{ label: __('Tuesday', 'goodmeet'), value: 3, checked: false },
		{ label: __('Wednesday', 'goodmeet'), value: 4, checked: false },
		{ label: __('Thursday', 'goodmeet'), value: 5, checked: false },
		{ label: __('Friday', 'goodmeet'), value: 6, checked: false },
		{ label: __('Saturday', 'goodmeet'), value: 7, checked: false },
	];

	const [formData, setFormData] = useState({
		title: generateRandomRoom(10),
		startDateTime: moment.tz(new Date(), defaultTimezone).format(),
		end_date_time: new Date(),
		password: goodmeetMeetingsData.goodmeet_password,
		meeting_timezone: goodmeetMeetingsData.goodmeet_timezone,
		meeting_summary: '',
		duration_hours: 1,
		duration_minutes: 40,
		reminder_time: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.reminder_time : 1,
		event_status: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.event_status : 'tentative',
		send_updates: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.send_updates : 'none',
		transparency: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.transparency : 'transparent',
		event_visibility: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.event_visibility : 'default',
		hide_sidebar: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.hide_sidebar : false,
		hide_header_footer: goodmeet_google_meet_settings ? goodmeet_google_meet_settings.hide_header_footer : false,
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
		set_monthly_weekday: 1,
		display_time_user_zone: 1,
		meeting_visibility: 'inherit',
		visibility_roles_custom: [],
		cohost_mode: 'inherit',
		cohost_users_custom: [],
		cohost_emails_custom: [],
	});

	const [roleOptions, setRoleOptions] = useState([]);
	const [userOptions, setUserOptions] = useState([]);
	const [globalCohostDefaults, setGlobalCohostDefaults] = useState({ user_ids: [], emails: [] });

	useEffect(() => {
		const fetchLookups = async () => {
			try {
				const [roles, users, defaults] = await Promise.all([
					wp.apiFetch({ path: 'goodmeet/v2/settings/roles', method: 'GET' }),
					wp.apiFetch({ path: 'goodmeet/v2/settings/users', method: 'GET' }),
					wp.apiFetch({ path: 'goodmeet/v2/settings/global_cohost_defaults', method: 'GET' }),
				]);
				if (Array.isArray(roles)) setRoleOptions(roles);
				if (Array.isArray(users)) setUserOptions(users);
				if (defaults && typeof defaults === 'object') {
					setGlobalCohostDefaults({
						user_ids: Array.isArray(defaults.user_ids) ? defaults.user_ids : [],
						emails: Array.isArray(defaults.emails) ? defaults.emails : [],
					});
				}
			} catch (error) {
				console.error('Roles/Users/Defaults fetch error:', error);
			}
		};
		fetchLookups();
	}, []);

	// Sync Custom Select2 fields with mode:
	//  - custom_extra: merge globals into custom lists (deduped).
	//  - custom_only:  strip global entries so only user-added extras remain.
	useEffect(() => {
		const globalUserIds = (globalCohostDefaults.user_ids || []).map((v) => parseInt(v, 10)).filter(Boolean);
		const globalEmails  = (globalCohostDefaults.emails || []).map((e) => String(e).toLowerCase());

		if (formData.cohost_mode === 'custom_extra') {
			const currentUsers  = (formData.cohost_users_custom || []).map((v) => parseInt(v, 10)).filter(Boolean);
			const currentEmails = (formData.cohost_emails_custom || []).map((e) => String(e).toLowerCase());
			const mergedUsers   = Array.from(new Set([...globalUserIds, ...currentUsers]));
			const mergedEmails  = Array.from(new Set([...globalEmails, ...currentEmails]));
			if (mergedUsers.length !== currentUsers.length || mergedEmails.length !== currentEmails.length) {
				setFormData((prev) => ({
					...prev,
					cohost_users_custom: mergedUsers,
					cohost_emails_custom: mergedEmails,
				}));
			}
			return;
		}

		if (formData.cohost_mode === 'custom_only') {
			const globalUserSet  = new Set(globalUserIds);
			const globalEmailSet = new Set(globalEmails);
			const filteredUsers  = (formData.cohost_users_custom || [])
				.map((v) => parseInt(v, 10))
				.filter((v) => v && !globalUserSet.has(v));
			const filteredEmails = (formData.cohost_emails_custom || [])
				.filter((e) => !globalEmailSet.has(String(e).toLowerCase()));
			if (filteredUsers.length !== (formData.cohost_users_custom || []).length ||
				filteredEmails.length !== (formData.cohost_emails_custom || []).length) {
				setFormData((prev) => ({
					...prev,
					cohost_users_custom: filteredUsers,
					cohost_emails_custom: filteredEmails,
				}));
			}
		}
	}, [formData.cohost_mode, globalCohostDefaults]);

	useEffect(() => {
		if (formData.meeting_timezone) {
			setFormData((prev) => ({
				...prev,
				startDateTime: moment.tz(prev.startDateTime, prev.meeting_timezone).tz(formData.meeting_timezone).format(),
				end_date_time: moment.tz(prev.end_date_time, prev.meeting_timezone).tz(formData.meeting_timezone).format(),
			}));
		}
	}, [formData.meeting_timezone]);

	const handleChange = (name, value) => {
		let updatedValue = value;
		
		// Convert only `startDateTime` to the specified timezone
		if (name === 'startDateTime') {
			// Keep the same local time but assign the timezone
			updatedValue = moment.tz(value, formData.meeting_timezone).format();
		}

		setFormData({ ...formData, [name]: updatedValue });
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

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
				},
			});

			if (response.hasOwnProperty("id")) {
				toast.success(__('Meeting Created Successfully.', 'goodmeet'));
				setErrorMessage('');
				navigate('/');
			}

			if (response && response.error ) {
				toast.error(__('Failed to Create Meeting!', 'goodmeet'));
				setErrorMessage(response.error);
			}

			if (!response) {
				toast.error(__('Failed to Create Meeting!', 'goodmeet'));
				setErrorMessage(__('Check your Google Meet settings and ensure your OAuth credentials are set up properly.', 'goodmeet'));
			}

		} catch (error) {
			// Handle errors
			console.error('API Error:', error);
		} finally {
			// Enable the button after API request is complete (success or error)
			setIsSaving(false);
		}
	};

	const Timezones = TimezoneList();

	const handleStickySaveClick = () => {
		// Trigger form submission by calling submit() method on the form
		hiddenSubmitRef.current.click();
	};

	const handleCloseError = () => {
		setErrorMessage('');
	};

	const defaultReminderOptions = [
		{ value: '1', label: __('1 Minutes Before', 'goodmeet') },
		{ value: '5', label: __('5 Minutes Before', 'goodmeet') },
		{ value: '15', label: __('15 Minutes Before', 'goodmeet') },
		{ value: '30', label: __('30 Minutes Before', 'goodmeet') },
	];

	const defaultEventStatusOptions = [
		{ value: 'confirmed', label: __('Confirmed', 'goodmeet') },
		{ value: 'tentative', label: __('Tentative', 'goodmeet') },
	];

	const sendStatusOptions = [
		{ value: 'all', label: __('All', 'goodmeet') },
		{ value: 'externalOnly', label: __('External Only', 'goodmeet') },
		{ value: 'none', label: __('None', 'goodmeet') },
	];

	const transparencyOptions = [
		{ value: 'opaque', label: __('Opaque, Blocks Time on the Calendar', 'goodmeet') },
		{ value: 'transparent', label: __('Transparent, does not Blocks Time', 'goodmeet') },
	];

	const eventVisibilityOptions = [
		{ value: 'default', label: __('Default', 'goodmeet') },
		{ value: 'public', label: __('Public', 'goodmeet') },
		{ value: 'private', label: __('Private', 'goodmeet') },
	];

	// Recurrence Options
	const recurrenceOptions = [
		{ value: '1', label: __('Daily', 'goodmeet') },
		{ value: '2', label: __('Weekly', 'goodmeet') },
		{ value: '3', label: __('Monthly', 'goodmeet') },
		{ value: '4', label: __('Yearly', 'goodmeet') },
	];

	// set_month_order
	const monthOrder = [
		{ value: 1, label: __('First week of the month', 'goodmeet') },
		{ value: 2, label: __('Second week of the month', 'goodmeet') },
		{ value: 3, label: __('Third week of the month', 'goodmeet') },
		{ value: 4, label: __('Fourth week of the month', 'goodmeet') },
		{ value: -1, label: __('Last week of the month', 'goodmeet') },
	];

	// set_monthly_weekday
	const monthlyWeekdays = [
		{ value: 'MO', label: __('Monday', 'goodmeet') },
		{ value: 'TU', label: __('Tuesday', 'goodmeet') },
		{ value: 'WE', label: __('Wednesday', 'goodmeet') },
		{ value: 'TH', label: __('Thursday', 'goodmeet') },
		{ value: 'FR', label: __('Friday', 'goodmeet') },
		{ value: 'SA', label: __('Saturday', 'goodmeet') },
		{ value: 'SU', label: __('Sunday', 'goodmeet') },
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
		{ value: 'date', label: __('By date', 'goodmeet') },
		{ value: 'occurrences', label: __('By occurrences', 'goodmeet') },
		{ value: 'never', label: __('Never', 'goodmeet') },
	];

	// Occurs Monthly
	const occursMonthly = [
		{ value: 'day', label: __('Day', 'goodmeet') },
		{ value: 'weekdays', label: __('Weekdays', 'goodmeet') },
	];

	// Repeat Weekly 
	const repeatWeekly = [];
	for (let i = 1; i <= 12; i++) {
		repeatWeekly.push({ value: String(i), label: String(i) });
	}

	useEffect(() => {
		const isVendor = !! ( goodmeetMeetingsData && goodmeetMeetingsData.is_vendor );
		if ( isVendor ) {
			if ( ! goodmeetMeetingsData.vendor_permitted ) {
				if ( goodmeetMeetingsData.allow_vendor_own_calendar ) {
					setErrorMessage(
						__('To enable Google Meet, please connect your Google account. ', 'goodmeet') +
						`<a href="${goodmeetMeetingsData.vendor_connect_url || '#'}">${__('Connect Google Meet', 'goodmeet')}</a>.`
					);
				} else {
					setErrorMessage(
						__('Google Meet is not configured yet. Please contact the site administrator to set up Google Meet integration.', 'goodmeet')
					);
				}
			}
		} else if ( 'connected' !== goodmeetMeetingsData.google_account && goodmeetMeetingsData.is_admin ) {
			setErrorMessage(
				__('To enable Google Meet, please set up its API settings. ', 'goodmeet') +
				`<a href="admin.php?page=goodmeet-settings">${__('Configure Google Meet', 'goodmeet')}</a>.`
			);
		}
	}, [goodmeetMeetingsData.google_account, goodmeetMeetingsData.is_admin, goodmeetMeetingsData.vendor_permitted]);


	return (
		<div>
			{errorMessage && (
				<div className="goodmeet-googlem_error error">
					<h3 dangerouslySetInnerHTML={{ __html: errorMessage }}></h3>
					<span className="close-icon" onClick={handleCloseError}>✕</span>
				</div>
			)}

			<div className="goodmeet-googlem-meeting-form">
				{ ! goodmeetMeetingsData.hide_floating_create_btn  && (
					<div className='goodmeet_col-lg-12'>
						<div className="goodmeet-form-actions sticky-save-btn">
							<button type="button" className="save-meeting" disabled={isSaving} onClick={handleStickySaveClick}>
								{isSaving ? __('Creating...', 'goodmeet') : __('Create Meeting', 'goodmeet')}
							</button>
						</div>
					</div>
				) }

				<div className="form-wrapper">
					<form className="form" onSubmit={handleSubmit}>
						<div className="goodmeet-col-lg-12">
							<MhInput
								label={__('Meeting Name', 'goodmeet')}
								description={__('Please enter the meeting name', 'goodmeet')}
								type="text"
								value={formData.title}
								onChange={(name, value) => handleChange(name, value)}
								name="title"
								required="yes"
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<div className="goodmeet-form-group">
								<label>Meeting Description<small className="description">Provide the details for your meeting here</small></label>
								<div className="editor-wrapper">
									<Editor
										value={meetingDescription}
										onChange={handleMeetingDescription}
										containerProps={{ style: { resize: 'both' } }}
									/>
								</div>
							</div>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhTextArea
								label={__('Meeting Summary', 'goodmeet')}
								description={__('Write summary for your meeting', 'goodmeet')}
								value={formData.meeting_summary}
								onChange={(name, value) => handleChange(name, value)}
								name="meeting_summary"
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<ImageUploader
								imageUrl={imageUrl}
								setImageUrl={setImageUrl}
								setImageID={setImageID}
								label={__('Meeting Thumbnail', 'goodmeet')}
								description={__('Upload an image to represent your meeting visually', 'goodmeet')}
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<div className="goodmeet-form-group">
								<label>
									{__('Start Date & Time', 'goodmeet')}
									<small className="description">{__('Starting date and time of the meeting', 'goodmeet')}</small>
								</label>

								<div className="input-wrapper">
									<Datetime
										value={moment.tz(formData.startDateTime, formData.meeting_timezone)}
										onChange={(date) => handleChange('startDateTime', date)}
										isValidDate={(current) => {
											return current.isAfter(moment().subtract(1, 'day'), 'day');
										}}
									/>
								</div>
							</div>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhDurationSelect
								label={__('Duration', 'goodmeet')}
								description={__('Select meeting duration.', 'goodmeet')}
								hours={formData.duration_hours}
								minutes={formData.duration_minutes}
								onChangeHours={(value) => handleChange('duration_hours', value)}
								onChangeMinutes={(value) => handleChange('duration_minutes', value)}
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhSwitcher
								label={__('Recurring Meeting', 'goodmeet')}
								description={__('Enable recurring meeting.', 'goodmeet')}
								checked={formData.enable_recurring_meeting}
								onChange={(name, value) => handleChange(name, value)}
								name="enable_recurring_meeting"
								disabled={!isProActive()}
								isLocked={!isProActive()}
								isProActive={isProActive()}
							/>
						</div>

						{
							formData.enable_recurring_meeting && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<MhSelect
										label={__('Recurrence', 'goodmeet')}
										description={__('Select recurrence option.', 'goodmeet')}
										options={recurrenceOptions}
										value={formData.recurrence_option}
										onChange={(name, value) => handleChange(name, value)}
										name="recurrence_option"
									/>
								</div>
							)
						}


						{
							formData.enable_recurring_meeting && 1 == formData.recurrence_option && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<MhSelect
										label={__('Repeat Every', 'goodmeet')}
										description={__('Define the interval at which the meeting/webinar should recur.', 'goodmeet')}
										options={repeatDay}
										value={formData.repeat_day}
										onChange={(name, value) => handleChange(name, value)}
										name="repeat_day"
										SelectClass="zoom-recurrence-repeat"
										rightLabel="Day"
									/>
								</div>

							)
						}

						{
							formData.enable_recurring_meeting && 4 == formData.recurrence_option && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<MhSelect
										label={__('Repeat Every', 'goodmeet')}
										description={__('Define the interval at which the meeting/webinar should recur.', 'goodmeet')}
										options={repeatYear}
										value={formData.repeat_year}
										onChange={(name, value) => handleChange(name, value)}
										name="repeat_year"
										SelectClass="zoom-recurrence-repeat"
										rightLabel="Years"
									/>
								</div>

							)
						}

						{
							formData.enable_recurring_meeting && 2 == formData.recurrence_option && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<MhSelect
										label={__('Repeat Every', 'goodmeet')}
										description={__('Define the interval at which the meeting/webinar should recur.', 'goodmeet')}
										options={repeatWeekly}
										value={formData.repeat_weekly}
										onChange={(name, value) => handleChange(name, value)}
										name="repeat_weekly"
										SelectClass="zoom-recurrence-repeat"
										rightLabel="Week"
									/>
								</div>

							)
						}

						{
							formData.enable_recurring_meeting && 3 == formData.recurrence_option && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<MhSelect
										label={__('Repeat Every', 'goodmeet')}
										description={__('Define the interval at which the meeting/webinar should recur.', 'goodmeet')}
										options={repeatMonthly}
										value={formData.repeat_monthly}
										onChange={(name, value) => handleChange(name, value)}
										name="repeat_monthly"
										SelectClass="zoom-recurrence-repeat"
										rightLabel="Month"
									/>
								</div>

							)
						}

						{
							formData.enable_recurring_meeting && 3 == formData.recurrence_option && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<MhSelect
										label={__('Occurs On', 'goodmeet')}
										description={__('Select Occurs type.', 'goodmeet')}
										options={occursMonthly}
										value={formData.occurs_on_monthly}
										onChange={(name, value) => handleChange(name, value)}
										name="occurs_on_monthly"
									/>
								</div>
							)
						}


						{
							formData.enable_recurring_meeting && 3 == formData.recurrence_option && 'weekdays' == formData.occurs_on_monthly && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<MhSelect
										label={__('Set Order', 'goodmeet')}
										description={__('Set Order for the month.', 'goodmeet')}
										options={monthOrder}
										value={formData.set_month_order}
										onChange={(name, value) => handleChange(name, value)}
										name="set_month_order"
									/>
								</div>
							)
						}

						{
							formData.enable_recurring_meeting && 3 == formData.recurrence_option && 'weekdays' == formData.occurs_on_monthly && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<MhSelect
										label={__('Set weekday', 'goodmeet')}
										description={__('Select weekday.', 'goodmeet')}
										options={monthlyWeekdays}
										value={formData.set_monthly_weekday}
										onChange={(name, value) => handleChange(name, value)}
										name="set_monthly_weekday"
									/>
								</div>
							)
						}

						{
							formData.enable_recurring_meeting && 2 == formData.recurrence_option && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<MhCheckbox
										label={__('Occurs On', 'goodmeet')}
										description={__('Select weekdays.', 'goodmeet')}
										options={formData.weekdays}
										onChange={handleWeekdays}
									/>
								</div>

							)
						}


						{
							formData.enable_recurring_meeting && 5 != formData.recurrence_option && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<MhSelect
										label={__('Ends', 'goodmeet')}
										description={__('Select end type.', 'goodmeet')}
										options={endType}
										value={formData.end_type}
										onChange={(name, value) => handleChange(name, value)}
										name="end_type"
									/>
								</div>

							)
						}

						{
							formData.enable_recurring_meeting && 'occurrences' == formData.end_type && 5 != formData.recurrence_option && isProActive() && (

								<div className="goodmeet-col-lg-12">
									<MhSelect
										label={__('Set Number Of Occurrences', 'goodmeet')}
										description={__('Select how many times the meeting/webinar should recur before it is canceled.', 'goodmeet')}
										options={numberOfOccurrences}
										value={formData.set_number_of_occurrences}
										onChange={(name, value) => handleChange(name, value)}
										name="set_number_of_occurrences"
									/>
								</div>

							)
						}

						{
							formData.enable_recurring_meeting && 'date' == formData.end_type && 5 != formData.recurrence_option && isProActive() && (
								<div className="goodmeet-col-lg-12">
									<div className="goodmeet-form-group">
										<label>
											{__('Set End Date', 'goodmeet')}
											<small className="description">{__('Select the final date on which meeting/webinar will recur before it is canceled.', 'goodmeet')}</small>
										</label>

										<div className="input-wrapper">
											<DatePicker
												selected={formData.end_date_time}
												onChange={(date) => handleChange('end_date_time', date)}
												dateFormat="MM/dd/yyyy"
												minDate={new Date()}
											/>
										</div>
									</div>
								</div>

							)
						}
						

						<div className="goodmeet-col-lg-12">
							<MhSelect
								label={__('Timezone', 'goodmeet')}
								description={__('Meeting Timezone.', 'goodmeet')}
								options={Timezones}
								value={formData.meeting_timezone}
								onChange={(name, value) => handleChange(name, value)}
								name="meeting_timezone"
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhSwitcher
								label={__('Show Event Time in User’s Timezone', 'goodmeet')}
								description={__('Enable this option to display meeting and webinar times in the user’s local timezone on the meeting page and within shortcodes.', 'goodmeet')}
								checked={formData.display_time_user_zone}
								onChange={(name, value) => handleChange(name, value)}
								name="display_time_user_zone"
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhSwitcher
								label={__('Should Register', 'goodmeet')}
								description={__('If user should be register to join the meeting', 'goodmeet')}
								checked={formData.enable_should_register}
								onChange={(name, value) => handleChange(name, value)}
								name="enable_should_register"
								disabled={!isProActive()}
								isLocked={!isProActive()}
								isProActive={isProActive()}
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhInput
								label={__('Password', 'goodmeet')}
								description={__('Set a password (max 10 characters, [a-zA-Z0-9])', 'goodmeet')}
								type="text"
								value={formData.password}
								onChange={(name, value) => handleChange(name, value)}
								name="password"
								required="no"
								maxLength={10}
								disabled={!isProActive()}
          						isLocked={ !isProActive()}
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhSelect
								label={__('Co-Host Mode', 'goodmeet')}
								description={__('How co-hosts are decided for this meeting (Google Meet co-host roles).', 'goodmeet')}
								options={[
									{ value: 'inherit', label: __('Inherit (use global defaults only)', 'goodmeet') },
									{ value: 'custom_extra', label: __('Custom + Global defaults', 'goodmeet') },
									{ value: 'custom_only', label: __('Custom only (ignore global defaults)', 'goodmeet') },
								]}
								value={formData.cohost_mode}
								onChange={(name, value) => handleChange(name, value)}
								name="cohost_mode"
								disabled={!isProActive()}
								isLocked={!isProActive()}
							/>
						</div>

						{(formData.cohost_mode === 'custom_extra' || formData.cohost_mode === 'custom_only') && (
							<>
								<div className="goodmeet-col-lg-12">
									<MhMultiSelect
										label={__('Co-Host Users (WP)', 'goodmeet')}
										description={__('Pick existing WordPress users; their account email is added as Google Meet co-host.', 'goodmeet')}
										options={userOptions}
										value={formData.cohost_users_custom}
										onChange={(name, value) => handleChange(name, value)}
										name="cohost_users_custom"
										placeholder={__('Select users…', 'goodmeet')}
										disabled={!isProActive()}
										isLocked={!isProActive()}
									/>
								</div>

								<div className="goodmeet-col-lg-12">
									<MhCreatableSelect
										label={__('Co-Host Emails', 'goodmeet')}
										description={__('Add external emails. Up to 25 total co-hosts per meeting.', 'goodmeet')}
										value={formData.cohost_emails_custom}
										onChange={(name, value) => handleChange(name, value)}
										name="cohost_emails_custom"
										placeholder={__('Type an email and press Enter…', 'goodmeet')}
										disabled={!isProActive()}
										isLocked={!isProActive()}
									/>
								</div>
							</>
						)}

						<div className="goodmeet-col-lg-12">
							<MhSelect
								label={__('Meeting Visibility', 'goodmeet')}
								description={__('Control who can access the single meeting page.', 'goodmeet')}
								options={[
									{ value: 'inherit', label: __('Inherit from Global Settings', 'goodmeet') },
									{ value: 'public', label: __('Public', 'goodmeet') },
									{ value: 'logged_in', label: __('Logged-in Users Only', 'goodmeet') },
									{ value: 'role_based', label: __('Role-Based Access', 'goodmeet') },
								]}
								value={formData.meeting_visibility}
								onChange={(name, value) => handleChange(name, value)}
								name="meeting_visibility"
								disabled={!isProActive()}
								isLocked={!isProActive()}
							/>
						</div>

						{formData.meeting_visibility === 'role_based' && (
							<div className="goodmeet-col-lg-12">
								<MhMultiSelect
									label={__('Visibility Roles', 'goodmeet')}
									description={__('Choose which WordPress roles can access this meeting page.', 'goodmeet')}
									options={roleOptions}
									value={formData.visibility_roles_custom}
									onChange={(name, value) => handleChange(name, value)}
									name="visibility_roles_custom"
									placeholder={__('Select roles…', 'goodmeet')}
									disabled={!isProActive()}
									isLocked={!isProActive()}
								/>
							</div>
						)}

						<div className="goodmeet-col-lg-12">
							<MhSelect
								label={__('Default Reminder Time', 'goodmeet')}
								description={__('Set a default reminder time to get an email notification.', 'goodmeet')}
								options={defaultReminderOptions}
								value={formData.reminder_time}
								onChange={(name, value) => handleChange(name, value)}
								name="reminder_time"
								disabled={!isProActive()} 
          						isLocked={ !isProActive()}
							/>
						</div>
						
						<div className="goodmeet-col-lg-12">
							<MhSelect
								label={__('Set Default Event Status', 'goodmeet')}
								description={__('Set a default status for Google Meet event', 'goodmeet')}
								options={defaultEventStatusOptions}
								value={formData.event_status}
								onChange={(name, value) => handleChange(name, value)}
								name="event_status"
								disabled={!isProActive()} 
          						isLocked={ !isProActive()}
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhSelect
								label={__('Send Updates', 'goodmeet')}
								description={__('Select how to send notifications about the creation of the new event. Note that some emails might still be sent.', 'goodmeet')}
								options={sendStatusOptions}
								value={formData.send_updates}
								onChange={(name, value) => handleChange(name, value)}
								name="send_updates"
								disabled={!isProActive()} 
          						isLocked={ !isProActive()}
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhSelect
								label={__('Transparency', 'goodmeet')}
								description={__('Select if the events block time on the calendar by default.', 'goodmeet')}
								options={transparencyOptions}
								value={formData.transparency}
								onChange={(name, value) => handleChange(name, value)}
								name="transparency"
								disabled={!isProActive()} 
          						isLocked={ !isProActive()}
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhSelect
								label={__('Visibility on Calendar', 'goodmeet')}
								description={__('Set the default visibility of the event on the calendar.', 'goodmeet')}
								options={eventVisibilityOptions}
								value={formData.event_visibility}
								onChange={(name, value) => handleChange(name, value)}
								name="event_visibility"
								disabled={!isProActive()} 
          						isLocked={ !isProActive()}
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhSwitcher
								label={__('Hide Sidebar', 'goodmeet')}
								description={__('Hide meeting page right sidebar', 'goodmeet')}
								name="hide_sidebar"
								checked={formData.hide_sidebar}
								onChange={(name, value) => handleChange(name, value)}
							/>
						</div>

						<div className="goodmeet-col-lg-12">
							<MhSwitcher
								label={__('Hide Header & Footer', 'goodmeet')}
								description={__('Hide header & footer on meeting page', 'goodmeet')}
								name="hide_header_footer"
								checked={formData.hide_header_footer}
								onChange={(name, value) => handleChange(name, value)}
							/>
						</div>

						<button type="submit" style={{ display: 'none' }} ref={hiddenSubmitRef} />

						<div className="goodmeet-form-actions">
							<button type="submit" className="save-meeting" disabled={isSaving}>
								{isSaving ? __('Creating...', 'goodmeet') : __('Create Meeting', 'goodmeet')}
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
};

export default GoogleMeetForm;
