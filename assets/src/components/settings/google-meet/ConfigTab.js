import React from "react";
import MhSettingsGroup from "../../common/MhSettingsGroup";
import MhSwitcher from "../../common/fields/MhSwitcher";
import TimezoneList from "../../common/fields/TimezoneList";
import MhSelect from "../../common/fields/MhSelect";
import Spinner from "../../common/Spinner";
import { isProActive, langString } from "../../../Helpers";

/*
 * The Configuration tab, in three groups rather than one column.
 *
 * Ten rows in a single list is ten decisions to make in order. Grouped by what
 * they govern - the meeting itself, what lands in an invitee's calendar, and
 * what visitors see on the meeting page - it is three decisions, then a glance.
 *
 * Checkboxes became switches and radio rows became segmented controls, because
 * that is what MhSwitcher and MhSelect draw; the stored values are unchanged.
 *
 * Two things are GoodMeet's and stay GoodMeet's:
 *
 *   - `allow_vendor_own_calendar`, not MeetingHub's `allow_vendor_settings`.
 *     It is a different setting with a different meaning, and renaming it here
 *     would save it under a key the server never reads.
 *
 *   - The Pro gate on the first four rows is `! isProActive()` for everyone,
 *     vendors included. MeetingHub exempts vendors; changing who may use a paid
 *     feature is a product decision, not a restyle.
 */
const ConfigTab = ({ formData, setFormData, isLoading }) => {
	const isVendor = !! ( typeof goodmeetMeetingsData !== 'undefined' && goodmeetMeetingsData.is_vendor );
	const locked = ! isProActive();

	const handleChange = (name, value) => {
		setFormData({ ...formData, [name]: value });
	};

	const Timezones = TimezoneList();

	const {
		meeting_timezone,
		hide_sidebar,
		hide_header_footer,
		reminder_time,
		enable_should_register,
		enable_recurring_meeting,
		event_status,
		send_updates,
		transparency,
		event_visibility,
		allow_vendor_own_calendar,
	} = formData;

	const defaultReminderOptions = [
		{ value: '1', label: langString('minutes_before_1') },
		{ value: '5', label: langString('minutes_before_5') },
		{ value: '15', label: langString('minutes_before_15') },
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

	if ( isLoading ) {
		return <Spinner />;
	}

	return (
		<div>
			<MhSettingsGroup title={ langString('group_meeting') } summary={ langString('sum_group_meeting') }>
				<MhSelect
					label={ langString('timezone') }
					hint={ langString('tip_timezone') }
					options={ Timezones }
					value={ meeting_timezone }
					onChange={ (name, value) => handleChange(name, value) }
					name="meeting_timezone"
				/>

				<MhSwitcher
					label={ langString('require_registration') }
					hint={ langString('tip_registration') }
					checked={ enable_should_register }
					onChange={ (name, value) => handleChange(name, value) }
					name="enable_should_register"
					disabled={ locked }
					isLocked={ locked }
				/>

				<MhSwitcher
					label={ langString('recurring_meeting') }
					hint={ langString('tip_recurring') }
					checked={ enable_recurring_meeting }
					onChange={ (name, value) => handleChange(name, value) }
					name="enable_recurring_meeting"
					disabled={ locked }
					isLocked={ locked }
				/>

				<MhSelect
					label={ langString('default_reminder_time') }
					options={ defaultReminderOptions }
					value={ reminder_time }
					onChange={ (name, value) => handleChange(name, value) }
					name="reminder_time"
					disabled={ locked }
					isLocked={ locked }
				/>

				<MhSelect
					label={ langString('default_event_status') }
					options={ defaultEventStatusOptions }
					value={ event_status }
					onChange={ (name, value) => handleChange(name, value) }
					name="event_status"
					disabled={ locked }
					isLocked={ locked }
				/>
			</MhSettingsGroup>

			{ /*
			  * A vendor sees only the group above. Calendar behaviour and the
			  * meeting page are the site owner's to set - the same rows the old
			  * screen hid from a vendor.
			  */ }
			{ ! isVendor && (
				<MhSettingsGroup title={ langString('group_calendar') } summary={ langString('sum_group_calendar') }>
					{ /* Whose Google calendar a vendor's meetings go on: a calendar choice, not a meeting page one. Only Pro's marketplace integrations read it. */ }
					<MhSwitcher
						label={ langString('allow_vendor_own_calendar') }
						hint={ langString('tip_vendor_own_calendar') }
						name="allow_vendor_own_calendar"
						checked={ allow_vendor_own_calendar }
						onChange={ (name, value) => handleChange(name, value) }
						disabled={ locked }
						isLocked={ locked }
					/>

					<MhSelect
						label={ langString('send_updates') }
						options={ sendStatusOptions }
						value={ send_updates }
						onChange={ (name, value) => handleChange(name, value) }
						name="send_updates"
						disabled={ locked }
						isLocked={ locked }
					/>

					<MhSelect
						label={ langString('transparency') }
						options={ transparencyOptions }
						value={ transparency }
						onChange={ (name, value) => handleChange(name, value) }
						name="transparency"
						disabled={ locked }
						isLocked={ locked }
					/>

					<MhSelect
						label={ langString('visibility_on_calendar') }
						options={ eventVisibilityOptions }
						value={ event_visibility }
						onChange={ (name, value) => handleChange(name, value) }
						name="event_visibility"
						disabled={ locked }
						isLocked={ locked }
					/>
				</MhSettingsGroup>
			) }

			{ ! isVendor && (
				<MhSettingsGroup title={ langString('group_meeting_page') } summary={ langString('sum_group_meeting_page') }>
					<MhSwitcher
						label={ langString('hide_sidebar') }
						hint={ langString('tip_hide_sidebar') }
						name="hide_sidebar"
						checked={ hide_sidebar }
						onChange={ (name, value) => handleChange(name, value) }
					/>

					<MhSwitcher
						label={ langString('hide_header_footer') }
						hint={ langString('tip_hide_header_footer') }
						name="hide_header_footer"
						checked={ hide_header_footer }
						onChange={ (name, value) => handleChange(name, value) }
					/>
				</MhSettingsGroup>
			) }
		</div>
	);
};

export default ConfigTab;
