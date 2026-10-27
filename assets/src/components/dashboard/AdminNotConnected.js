import React from 'react';
import SettingIcons from '../settings/SettingIcons';
import { PANEL, R_CONTROL, MOTION_COLORS, RING } from '../common/tokens';
const { __ } = wp.i18n;

/*
 * The first screen an admin sees before Google is connected.
 *
 * Same two panels as before, re-toned to the rest of the admin. What changed,
 * and why:
 *
 *   Brand blue and navy, not violet. Every other screen now uses #188038 and
 *   slate; a purple welcome page made the plugin's first impression belong to
 *   a different product than the one behind it.
 *
 *   The steps describe the real flow - make an OAuth client, upload its JSON,
 *   approve on Google - instead of opening with "go to Settings, click the
 *   button below", which described the button rather than the setup.
 *
 *   One action, and it lands where the work is. The button stores the Connect
 *   tab as the open one before leaving, so it cannot drop the reader on
 *   whichever Settings tab they last had open.
 *
 *   Nothing meaningful is aria-hidden. "Setup required" and the note about
 *   passwords were both hidden from screen readers while being the two lines
 *   a sighted reader is shown first and last.
 *
 *   Contrast: every text colour here is 4.5:1 or better on its ground. The old
 *   footnote was a pale grey on white.
 */

const SETTINGS_URL = 'admin.php?page=goodmeet-settings';
const TAB_KEY = 'goodmeet_google_meet_settings_active_tab';
const DOCS_URL = 'https://sovlix.com/docs/';

function openConnectTab() {
	try {
		window.localStorage.setItem( TAB_KEY, 'ConnectTab' );
	} catch ( e ) {
		/* Blocked storage: the settings screen still opens, on its first tab,
		   which is Connect. */
	}
}

const Check = () => (
	<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
		<path d="M20 6 9 17l-5-5" />
	</svg>
);

function AdminNotConnected() {
	const features = [
		__( 'A Google Meet link on every meeting, made for you', 'goodmeet' ),
		__( 'The event added to Google Calendar automatically', 'goodmeet' ),
		__( 'Reminders sent to attendees by Google', 'goodmeet' ),
	];

	const steps = [
		{
			title: __( 'Create an OAuth client', 'goodmeet' ),
			detail: __( 'In Google Cloud, turn on the Calendar API and make a Web application client.', 'goodmeet' ),
		},
		{
			title: __( 'Upload its JSON file', 'goodmeet' ),
			detail: __( 'Drop the file Google gives you on the Connect tab.', 'goodmeet' ),
		},
		{
			title: __( 'Approve access on Google', 'goodmeet' ),
			detail: __( 'Allow calendar access, and Google sends you straight back here.', 'goodmeet' ),
		},
	];

	return (
		<div className="gmt-tw">
			<div className="gmt-box-border gmt-max-w-[1040px] gmt-mx-auto gmt-px-[var(--gmt-page-gutter,24px)] gmt-py-10">
				<section
					aria-labelledby="gmt-gate-title"
					className={ `${ PANEL } gmt-overflow-hidden gmt-grid gmt-grid-cols-1 md:gmt-grid-cols-[5fr_7fr]` }
				>
					{ /* Left: what connecting gives you. */ }
					<div className="gmt-relative gmt-p-8 md:gmt-p-10 gmt-text-white gmt-bg-[#0B1733] gmt-bg-[radial-gradient(120%_80%_at_0%_0%,rgba(24,128,56,0.45),transparent_60%),radial-gradient(90%_70%_at_100%_100%,rgba(24,128,56,0.25),transparent_60%)]">
						<div className="gmt-flex gmt-items-center gmt-gap-3">
							<span className="gmt-grid gmt-place-items-center gmt-flex-none gmt-w-10 gmt-h-10 gmt-rounded-[10px] gmt-bg-white gmt-overflow-hidden [&>svg]:gmt-w-6 [&>svg]:gmt-h-6" aria-hidden="true">
								{ SettingIcons.google_meet }
							</span>
							<span className="gmt-text-[15px] gmt-font-semibold">GoodMeet</span>
						</div>

						<p className="gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-mt-8 gmt-mb-0 gmt-px-2.5 gmt-py-1 gmt-rounded-full gmt-bg-[#FEF3C7] gmt-text-[#92400E] gmt-text-[12px] gmt-font-semibold">
							<span className="gmt-w-1.5 gmt-h-1.5 gmt-rounded-full gmt-bg-[#D97706]" aria-hidden="true" />
							{ __( 'Setup required', 'goodmeet' ) }
						</p>

						<h2 id="gmt-gate-title" className="gmt-mt-4 gmt-mb-0 gmt-text-[26px] gmt-leading-[1.2] gmt-font-bold gmt-text-white">
							{ __( 'Run your meetings on Google Meet, from WordPress', 'goodmeet' ) }
						</h2>

						<p className="gmt-mt-3 gmt-mb-0 gmt-text-[14px] gmt-leading-relaxed gmt-text-[#CBD5E1]">
							{ __( 'Connect your Google account once. After that, every meeting you create here gets its Meet link and calendar event on its own.', 'goodmeet' ) }
						</p>

						<ul className="gmt-list-none gmt-m-0 gmt-mt-7 gmt-p-0 gmt-flex gmt-flex-col gmt-gap-3">
							{ features.map( ( text ) => (
								<li key={ text } className="gmt-flex gmt-items-start gmt-gap-2.5 gmt-m-0 gmt-text-[13.5px] gmt-leading-5 gmt-text-[#E2E8F0]">
									<span className="gmt-grid gmt-place-items-center gmt-flex-none gmt-w-5 gmt-h-5 gmt-mt-px gmt-rounded-full gmt-bg-[rgba(24,128,56,0.35)] gmt-text-[#C6E9D0]">
										<Check />
									</span>
									{ text }
								</li>
							) ) }
						</ul>
					</div>

					{ /* Right: how to connect, and the one action. */ }
					<div className="gmt-p-8 md:gmt-p-10 gmt-bg-white">
						<p className="gmt-m-0 gmt-text-[12px] gmt-font-semibold gmt-tracking-[0.08em] gmt-uppercase gmt-text-[#146C30]">
							{ __( 'Quick setup', 'goodmeet' ) }
						</p>
						<h3 className="gmt-mt-2 gmt-mb-0 gmt-text-[22px] gmt-leading-tight gmt-font-bold gmt-text-slate-900">
							{ __( 'Connect Google in three steps', 'goodmeet' ) }
						</h3>
						<p className="gmt-mt-2 gmt-mb-0 gmt-text-[14px] gmt-text-slate-600">
							{ __( 'About five minutes, most of it in Google Cloud.', 'goodmeet' ) }
						</p>

						<ol className="gmt-list-none gmt-m-0 gmt-mt-7 gmt-p-0">
							{ steps.map( ( step, i ) => (
								<li key={ step.title } className="gmt-relative gmt-flex gmt-gap-3.5 gmt-m-0 gmt-pb-6 last:gmt-pb-0">
									{ i < steps.length - 1 && (
										<span className="gmt-absolute gmt-left-[13px] gmt-top-8 gmt-bottom-1 gmt-w-px gmt-bg-slate-200" aria-hidden="true" />
									) }
									<span className="gmt-relative gmt-grid gmt-place-items-center gmt-flex-none gmt-w-7 gmt-h-7 gmt-rounded-full gmt-bg-[#F0FAF3] gmt-text-[#146C30] gmt-text-[13px] gmt-font-bold gmt-shadow-[inset_0_0_0_1px_#C6E9D0]">
										{ i + 1 }
									</span>
									<div className="gmt-min-w-0">
										<p className="gmt-m-0 gmt-text-[14px] gmt-font-semibold gmt-text-slate-900">{ step.title }</p>
										<p className="gmt-m-0 gmt-mt-1 gmt-text-[13px] gmt-leading-5 gmt-text-slate-600">{ step.detail }</p>
									</div>
								</li>
							) ) }
						</ol>

						<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-3 gmt-mt-8">
							<a
								href={ SETTINGS_URL }
								onClick={ openConnectTab }
								className={ `gmt-inline-flex gmt-items-center gmt-gap-2 gmt-h-11 gmt-px-5 ${ R_CONTROL } gmt-bg-brand hover:gmt-bg-brand-hover gmt-text-white hover:gmt-text-white focus:gmt-text-white gmt-text-[14px] gmt-font-semibold gmt-no-underline gmt-shadow-brand ${ MOTION_COLORS } ${ RING }` }
							>
								{ __( 'Connect Google Meet', 'goodmeet' ) }
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
									<path d="M5 12h14M13 6l6 6-6 6" />
								</svg>
							</a>

							<a
								href={ DOCS_URL }
								target="_blank"
								rel="noopener noreferrer"
								className={ `gmt-inline-flex gmt-items-center gmt-h-11 gmt-px-3 ${ R_CONTROL } gmt-text-[14px] gmt-font-medium gmt-text-[#146C30] hover:gmt-text-[#0F5A27] gmt-no-underline hover:gmt-underline ${ RING }` }
							>
								{ __( 'Read the setup guide', 'goodmeet' ) }
								<span className="screen-reader-text">{ __( '(opens in a new tab)', 'goodmeet' ) }</span>
							</a>
						</div>

						<p className="gmt-flex gmt-items-center gmt-gap-2 gmt-mt-6 gmt-mb-0 gmt-text-[12.5px] gmt-text-slate-600">
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
								<rect x="3" y="11" width="18" height="11" rx="2" />
								<path d="M7 11V7a5 5 0 0 1 10 0v4" />
							</svg>
							{ __( 'You sign in on Google\'s own page. GoodMeet never sees your password.', 'goodmeet' ) }
						</p>
					</div>
				</section>
			</div>
		</div>
	);
}

export default AdminNotConnected;
