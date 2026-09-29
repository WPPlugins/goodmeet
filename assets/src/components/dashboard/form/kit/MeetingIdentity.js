import React from 'react';

import SettingIcons from '../../../settings/SettingIcons';
/* MOTION_COLORS is a house value; this kit consumes it, it does not re-export
   it, so it comes from the same module tokens.js reads. */
import { MOTION_COLORS } from '../../../common/tokens';
import { ROW_LABEL, ROW_MID, ROW_STATIC } from './tokens';
import { langString } from '../../../../Helpers';

const { __ } = wp.i18n;

/*
 * What this meeting is, and where it runs. Two facts, in the shape the create
 * screen gives the same two answers.
 *
 * Neither can change once a meeting exists: a meeting and a webinar are
 * different objects on the platform's own API, created by different calls and
 * holding different ids, and so is a Zoom meeting against a Webex one. Changing
 * either means deleting the meeting where it lives and making a new one, which
 * is what Add new is for.
 *
 * Four passes to get here, and what each one cost is worth keeping in view.
 *
 * The first put every other option on screen, greyed, behind a "Change"
 * control: discovery bought at the price of a disclosure that opens on to
 * nothing you can do. The second replaced it with plain text, which was honest
 * and lost the thread back to the screen these answers came from - on Add new
 * they are chips, so as text they read as a different kind of thing entirely.
 * The third brought the chip back but added a padlock inside it and made it a
 * button you could click to pin the explanation.
 *
 * What is left is the create screen's chip, unchanged, and the reason on hover.
 * Both additions of the third pass were answers to a question the row does not
 * raise: a chip on a row nobody is being asked to fill in is read as a
 * statement already. The padlock only competed with the platform logo beside
 * it, and the pinning left the rule on screen after the pointer had gone.
 */

const PLATFORMS = {
	jitsi_meet: { key: 'jitsi_meet', logo: SettingIcons.jitsi },
	zoom: { key: 'zoom', logo: SettingIcons.zoom },
	google_meet: { key: 'google_meet', logo: SettingIcons.google_meet },
	webex: { key: 'webex', logo: SettingIcons.webex },
	/* Microsoft ships it under this name in every locale, so it is not a
	   translation key anywhere else in the plugin either. */
	msteams: { label: 'Microsoft Teams', logo: SettingIcons.msteams },
};

/*
 * The create screen's chip, unchanged.
 *
 * Same tint, same hairline, same radius, same height, same weight, so the two
 * screens plainly show the same answer. Nothing is added to mark it as fixed:
 * a padlock rode inside this chip for one pass and it read as a second mark
 * competing with the platform's own logo, on a row that is only ever a
 * statement.
 *
 * No cursor of its own either. It is text on a tint, so the text cursor is the
 * honest one, and `not-allowed` in particular reads as an error - the exact
 * complaint that got the disabled radios taken off this form.
 */
const CHIP = `gmt-inline-flex gmt-items-center gmt-gap-2 gmt-h-9 gmt-px-3 gmt-rounded-[10px] gmt-border-0 gmt-bg-[#EEF4FE] gmt-text-[13px] gmt-font-semibold gmt-text-[#0A52D0] gmt-shadow-[inset_0_0_0_1px_#C7DCFD] ${ MOTION_COLORS }`;

const NOTE = 'gmt-inline-flex gmt-items-center gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-600';

/**
 * One stated fact, and the reason it is only a statement.
 *
 * @param {Object}      props
 * @param {string}      props.label    The row's label.
 * @param {JSX.Element} props.children What the chip holds.
 * @param {string}      props.note     Why it cannot change.
 * @return {JSX.Element} The row.
 */
function LockedRow( { label, children, note } ) {
	return (
		<div className={ `${ ROW_STATIC } ${ ROW_MID }` }>
			<span className={ `${ ROW_LABEL } gmt-text-[14px] gmt-leading-5 gmt-text-slate-900` }>
				{ label }
			</span>

			<span className="gmt-group gmt-flex gmt-items-center gmt-flex-wrap gmt-gap-x-3 gmt-gap-y-1.5 gmt-min-w-0">
				<span className={ CHIP }>{ children }</span>

				{ /*
				  * Hover, and only hover.
				  *
				  * This was a button for one pass: click to pin the note, so a
				  * touch reader could reach it too. It went wrong the way pinned
				  * state does - the note stayed up after the pointer left, and
				  * with two rows on the card both could be left showing at once,
				  * which is the row shouting a rule nobody asked to hear twice.
				  *
				  * Nothing is lost by dropping it. The note is in the tree at all
				  * times behind `sr-only`, so a screen reader reads the reason
				  * with the value rather than after a press; it is only the
				  * pointer that has to ask.
				  */ }
				<span className={ `${ NOTE } gmt-sr-only group-hover:gmt-not-sr-only` }>
					{ note }
				</span>
			</span>
		</div>
	);
}

/**
 * The two facts an edit screen states and cannot change.
 *
 * @param {Object}  props
 * @param {string}  props.platform    The stored `selected_platform`.
 * @param {boolean} [props.isWebinar] Whether this one is a webinar.
 * @return {JSX.Element|null} Both rows, or nothing for a platform we cannot name.
 */
export default function MeetingIdentity( { platform, isWebinar = false } ) {
	const found = PLATFORMS[ platform ];

	if ( ! found ) {
		return null;
	}

	const note = langString( 'cm_locked_fact' ) || __( 'Cannot be changed once created.', 'goodmeet' );

	return (
		<>
			<LockedRow label={ langString( 'meeting_type' ) } note={ note }>
				{ isWebinar ? langString( 'webinar' ) : langString( 'meeting' ) }
			</LockedRow>

			<LockedRow label={ langString( 'cm_platform' ) } note={ note }>
				<span
					aria-hidden="true"
					className="gmt-inline-flex gmt-items-center gmt-justify-center [&_svg]:gmt-w-[18px] [&_svg]:gmt-h-[18px]"
				>
					{ found.logo }
				</span>

				{ found.label || langString( found.key ) }
			</LockedRow>
		</>
	);
}
