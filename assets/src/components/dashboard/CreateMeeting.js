import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../../scss/dashboard/_common_form_style.scss';
import './create-meeting.css';
import GoogleMeetForm from './form/googlemeet/GoogleMeetForm';
import MhBack from '../common/MhBack';
import { langString } from '../../Helpers';
const { __ } = wp.i18n;

/*
 * Add New Meeting, on MeetingHub's wizard.
 *
 * MeetingHub's version of this file is mostly a platform picker: a Meeting /
 * Webinar switch and five platform cards, handed to each platform's form as
 * its first step. GoodMeet has one platform and Google Meet cannot make a
 * webinar, so neither choice exists and this renders the Google Meet form
 * directly. The step rail, the step cards, the sticky Next / Create bar and
 * the validation all come from the form and the kit, unchanged.
 *
 * What is kept from the picker is the one state it guarded: no Google account
 * to create the meeting on. Create would be built, sent and refused, so the
 * wizard says so up front and offers the fix to whoever can make it:
 *
 *   admin                         site not connected -> Connect button
 *   vendor, own calendar allowed  their account not connected -> their link
 *   vendor or instructor on the   site not connected -> ask the site
 *   site's account                administrator
 *
 * The vendor cases were on the old form and were lost in the port.
 */
function CreateMeeting() {
	const navigate = useNavigate();

	const data = ( typeof goodmeetMeetingsData !== 'undefined' && goodmeetMeetingsData ) || {};
	const siteConnected = 'connected' === data.google_account;
	const settings = data.goodmeet_google_meet_settings || {};
	/* Options arrive as "0" / "1" strings, and !!"0" is true. */
	const on = ( v ) => true === v || 1 === v || '1' === v || 'true' === v;
	const ownCalendar = on( data.allow_vendor_own_calendar ) || on( settings.allow_vendor_own_calendar );

	let blocker = null;

	if ( data.is_vendor && ownCalendar ) {
		if ( ! data.vendor_permitted ) {
			blocker = {
				text: __( 'Connect your Google account to create this meeting.', 'goodmeet' ),
				href: data.vendor_connect_url || '',
			};
		}
	} else if ( ! siteConnected ) {
		blocker = data.is_admin || data.can_manage
			? { text: __( 'Connect a Google account to create this meeting.', 'goodmeet' ), href: 'admin.php?page=goodmeet-settings' }
			: { text: __( 'Google Meet is not connected on this site yet. Ask the site administrator to connect it.', 'goodmeet' ), href: '' };
	}

	const needsSetup = !! blocker;

	const platformInfo = {
		label: langString( 'google_meet' ),
		settingsUrl: 'admin.php?page=goodmeet-settings#/connect',
	};

	/*
	 * MeetingHub's no-account panel, word for word in shape: what is missing,
	 * then the button that gets it. `data-blocked-fix` is how the wizard finds
	 * the fix to focus when Create is pressed while blocked.
	 */
	const warning = needsSetup && (
		<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-x-4 gmt-gap-y-2.5 gmt-mx-[18px] gmt-mb-3.5 gmt-px-3.5 gmt-py-3 gmt-rounded-[10px] gmt-bg-[#FFFBEB] gmt-shadow-[inset_0_0_0_1px_rgba(180,83,9,0.2)]">
			<span className="gmt-flex gmt-items-center gmt-gap-2.5 gmt-min-w-0 gmt-flex-1 gmt-text-[#92400E] gmt-text-[13px] gmt-leading-snug">
				<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="gmt-flex-none" focusable="false" aria-hidden="true">
					<rect x="3" y="11" width="18" height="11" rx="2" />
					<path d="M7 11V7a5 5 0 0 1 10 0v4" />
				</svg>
				<span>{ blocker.text }</span>
			</span>

			{ blocker.href && (
			<a
				data-blocked-fix
				href={ blocker.href }
				className="gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-flex-none gmt-min-h-9 gmt-px-3.5 gmt-rounded-lg gmt-border-0 gmt-bg-[#B45309] gmt-text-white hover:gmt-text-white focus:gmt-text-white gmt-text-[13px] gmt-font-semibold gmt-no-underline hover:gmt-no-underline hover:gmt-bg-[#92400E] active:gmt-bg-[#7C3506] gmt-transition-colors gmt-duration-150 motion-reduce:gmt-transition-none focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-[#B45309]"
			>
				{ __( 'Connect Google Meet', 'goodmeet' ) }
			</a>
			) }
		</div>
	);

	const platformStep = {
		content: warning,
		blocked: needsSetup,
		warn: needsSetup,
		warnHint: langString( 'platform_not_connected' ),
	};

	return (
		<div className="meeting-wrapper gmt-cm">
			<MhBack onClick={ () => navigate( '/' ) } label={ langString( 'all_meetings' ) } />

			<GoogleMeetForm platformStep={ platformStep } platformInfo={ platformInfo } />
		</div>
	);
}

export default CreateMeeting;
