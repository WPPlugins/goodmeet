import React from "react";
import MhInput from "../../common/fields/MhInput";
import MhSwitcher from "../../common/fields/MhSwitcher";
import TimezoneList from "../../common/fields/TimezoneList";
import MhSelect from "../../common/fields/MhSelect";
import { isProActive } from "../../../Helpers";
const { __ } = wp.i18n;
import Spinner from "../../common/Spinner";

const ConfigTab = ({ formData, setFormData, isLoading }) => {
  const isVendor = !! ( goodmeetMeetingsData && goodmeetMeetingsData.is_vendor );

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  //timezones
  const Timezones = TimezoneList();

  const { meeting_timezone, hide_sidebar, hide_header_footer, reminder_time, enable_should_register, enable_recurring_meeting, event_status,send_updates,transparency, event_visibility, allow_vendor_own_calendar  } = formData;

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

if( isLoading ){
    return <Spinner/>
  }
	

  return (
    <div>
		
		<div className="goodmeet-col-lg-12">
			<MhSelect
				label={__('Timezone', 'goodmeet')}
				description={__('Meeting Timezone.', 'goodmeet')}				
				options={Timezones}
				value={meeting_timezone}
				onChange={(name, value) => handleChange(name, value)}
				name="meeting_timezone"
			/>
		</div>

		<div className="goodmeet-col-lg-12">
			<MhSwitcher
				label={__('Should Register', 'goodmeet')}
				description={__('If user should be register to join the meeting', 'goodmeet')}
				checked={enable_should_register}
				onChange={(name, value) => handleChange(name, value)}
				name="enable_should_register"
				disabled={!isProActive()}
				isLocked={ !isProActive()}
			/>
		</div>

		<div className="goodmeet-col-lg-12">
			<MhSwitcher
				label={__('Recurring Meeting', 'goodmeet')}
				description={__('Enable recurring meeting.', 'goodmeet')}
				checked={enable_recurring_meeting}
				onChange={(name, value) => handleChange(name, value)}
				name="enable_recurring_meeting"
				disabled={!isProActive()}
          		isLocked={ !isProActive()}
			/>
		</div>

		<div className="goodmeet-col-lg-12">
			<MhSelect
				label={__('Default Reminder Time', 'goodmeet')}
				description={__('Set a default reminder time to get an email notification.', 'goodmeet')}
				options={defaultReminderOptions}
				value={reminder_time}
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
				value={event_status}
				onChange={(name, value) => handleChange(name, value)}
				name="event_status"
				disabled={!isProActive()}
          		isLocked={ !isProActive()}
			/>
		</div>

		{ ! isVendor && (
		<div className="goodmeet-col-lg-12">
			<MhSelect
				label={__('Send Updates', 'goodmeet')}
				description={__('Select how to send notifications about the creation of the new event. Note that some emails might still be sent.', 'goodmeet')}
				options={sendStatusOptions}
				value={send_updates}
				onChange={(name, value) => handleChange(name, value)}
				name="send_updates"
				disabled={!isProActive()}
          		isLocked={ !isProActive()}
			/>
		</div>
		) }

		{ ! isVendor && (
		<div className="goodmeet-col-lg-12">
			<MhSelect
				label={__('Transparency', 'goodmeet')}
				description={__('Select if the events block time on the calendar by default.', 'goodmeet')}
				options={transparencyOptions}
				value={transparency}
				onChange={(name, value) => handleChange(name, value)}
				name="transparency"
				disabled={!isProActive()}
          		isLocked={ !isProActive()}
			/>
		</div>
		) }

		{ ! isVendor && (
		<div className="goodmeet-col-lg-12">
			<MhSwitcher
				label={__('Allow Vendors to Connect Their Own Google Calendar', 'goodmeet')}
				description={__('When enabled, vendors see a Configure tab to connect their own Google account. When disabled, all meetings use the admin Google account.', 'goodmeet')}
				name="allow_vendor_own_calendar"
				checked={!!allow_vendor_own_calendar}
				onChange={(name, value) => handleChange(name, value)}
			/>
		</div>
		) }

		{ ! isVendor && (
		<div className="goodmeet-col-lg-12">
			<MhSelect
				label={__('Visibility on Calendar', 'goodmeet')}
				description={__('Set the default visibility of the event on the calendar.', 'goodmeet')}
				options={eventVisibilityOptions}
				value={event_visibility}
				onChange={(name, value) => handleChange(name, value)}
				name="event_visibility"
				disabled={!isProActive()}
          		isLocked={ !isProActive()}
			/>
		</div>
		) }

		{ ! isVendor && (
		<div className="goodmeet-col-lg-12">
			<MhSwitcher
				label={__('Hide Sidebar', 'goodmeet')}
				description={__('Hide meeting page right sidebar', 'goodmeet')}
				name="hide_sidebar"
				checked={hide_sidebar}
				onChange={(name, value) => handleChange(name, value)}
			/>
		</div>
		) }

		{ ! isVendor && (
		<div className="goodmeet-col-lg-12">
			<MhSwitcher
				label={__('Hide Header & Footer', 'goodmeet')}
				description={__('Hide header & footer on meeting page', 'goodmeet')}
				name="hide_header_footer"
				checked={hide_header_footer}
				onChange={(name, value) => handleChange(name, value)}
			/>
		</div>
		) }

    </div>
  );
};

export default ConfigTab;
