import React from 'react';

import { BTN, CARD, ClassroomMark, Icon, SMALL, TEXT, TITLE } from './ui';
import { MOTION_COLORS } from '../common/tokens';

const { __ } = wp.i18n;

/* The one Google connection, on the Settings page. */
const CONNECT_URL = 'admin.php?page=goodmeet-settings#/connect';

/*
 * Three steps, in the order they can be done.
 *
 * Each step says whether it is done, and only the first unfinished one carries
 * an action, so the screen always has exactly one thing to press next.
 */
export default function SetupCard( { status, busy, onToggle } ) {
	const steps = [
		{
			key: 'meet',
			done: status.connected,
			title: __( 'Connect Google', 'goodmeet' ),
			detail: __( 'GoodMeet uses the Google account already connected for Google Meet.', 'goodmeet' ),
			action: (
				<a className={ BTN.secondary } href={ CONNECT_URL }>
					{ __( 'Open Settings → Connect', 'goodmeet' ) }
				</a>
			),
		},
		{
			key: 'enable',
			done: status.enabled,
			title: __( 'Turn on Google Classroom', 'goodmeet' ),
			detail: __( 'Adds Classroom to what GoodMeet asks Google for. Nothing changes for sites that leave it off.', 'goodmeet' ),
			action: (
				<button type="button" className={ BTN.primary } onClick={ () => onToggle( true ) } disabled={ busy }>
					{ __( 'Turn on', 'goodmeet' ) }
				</button>
			),
		},
		{
			key: 'grant',
			done: status.granted,
			title: __( 'Allow Classroom access', 'goodmeet' ),
			detail: __( 'Google asks you to allow reading your classes and students and posting announcements. Calendar and Meet access stay as they are.', 'goodmeet' ),
			/*
			 * The consent link works from here, and the same permission is on
			 * Settings → Connect beside the account it belongs to, which is
			 * where it lives once setup is over.
			 */
			action: (
				<span className="gmt-inline-flex gmt-flex-wrap gmt-items-center gmt-gap-3">
					{ status.consent_url && (
						<a className={ BTN.primary } href={ status.consent_url }>
							{ __( 'Continue with Google', 'goodmeet' ) }
						</a>
					) }
					<a className={ BTN.link } href={ CONNECT_URL }>
						{ __( 'Or allow it in Settings → Connect', 'goodmeet' ) }
					</a>
				</span>
			),
		},
	];

	const next = steps.findIndex( ( step ) => ! step.done );

	return (
		<section className={ `${ CARD } gmt-grid gmt-gap-5 md:gmt-grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gmt-gap-8` } aria-labelledby="gmt-cr-setup">
			<div className="gmt-flex gmt-flex-col gmt-gap-3">
				<span className="gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-10 gmt-h-10 gmt-rounded-lg gmt-bg-slate-100 gmt-text-slate-600">
					<ClassroomMark size={ 20 } />
				</span>
				<h2 id="gmt-cr-setup" className="gmt-m-0 gmt-text-[17px] gmt-font-semibold gmt-leading-6 gmt-tracking-[-0.01em] gmt-text-slate-900">
					{ __( 'Post your meetings to Google Classroom', 'goodmeet' ) }
				</h2>
				<p className={ TEXT }>
					{ __( 'Pick a class when you create a meeting. GoodMeet posts it to the class stream with the time and join link, updates the post when you edit the meeting, and removes it when you delete it.', 'goodmeet' ) }
				</p>
				<p className={ SMALL }>{ __( 'Takes about a minute. You only do it once.', 'goodmeet' ) }</p>
			</div>

			<ol className="gmt-m-0 gmt-p-0 gmt-list-none gmt-flex gmt-flex-col gmt-gap-2">
				{ steps.map( ( step, index ) => {
					const current = index === next;

					return (
						<li
							key={ step.key }
							className={ `gmt-flex gmt-gap-3.5 gmt-p-4 gmt-rounded-lg ${ MOTION_COLORS } ${ current ? 'gmt-bg-white gmt-shadow-[inset_0_0_0_1.5px_#085DF2]' : 'gmt-bg-white gmt-shadow-[inset_0_0_0_1px_#EEF0F3]' }` }
						>
							<span
								className={ `gmt-flex-none gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-6 gmt-h-6 gmt-rounded-full gmt-text-[12px] gmt-font-semibold ${ step.done ? 'gmt-bg-slate-900 gmt-text-white' : current ? 'gmt-bg-brand gmt-text-white' : 'gmt-bg-white gmt-text-slate-500 gmt-shadow-[inset_0_0_0_1px_#D1D5DB]' }` }
							>
								{ step.done ? <Icon name="check" size={ 14 } /> : index + 1 }
							</span>
							<div className="gmt-min-w-0 gmt-flex-1 gmt-flex gmt-flex-col gmt-gap-1">
								<p className={ TITLE }>
									{ step.title }
									{ step.done && <span className="gmt-sr-only">{ __( '(done)', 'goodmeet' ) }</span> }
								</p>
								<p className={ SMALL }>{ step.detail }</p>
								{ current && step.action && <div className="gmt-mt-2">{ step.action }</div> }
							</div>
						</li>
					);
				} ) }
			</ol>
		</section>
	);
}
