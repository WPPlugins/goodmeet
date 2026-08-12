import React from 'react';
import '../../scss/dashboard/_admin_not_connected.scss';
const { __ } = wp.i18n;

function AdminNotConnected() {
	const settingsUrl = 'admin.php?page=goodmeet-settings';

	return (
		<div className="gm-admin-gate-wrap">
			<div className="gm-admin-gate-shell" role="region" aria-label={ __( 'Google Calendar Setup', 'goodmeet' ) }>

				{ /* LEFT: dark brand panel */ }
				<div className="gm-admin-gate-left">
					<div className="gm-admin-gate-left__logo">
						<div className="gm-admin-gate-left__logo-icon" aria-hidden="true">
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
								<path d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/>
							</svg>
						</div>
						<span className="gm-admin-gate-left__logo-name">GoodMeet</span>
					</div>

					<div className="gm-admin-gate-left__body">
						<div className="gm-admin-gate-left__eyebrow" aria-hidden="true">
							<span className="gm-admin-gate-left__eyebrow-dot"></span>
							{ __( 'Setup Required', 'goodmeet' ) }
						</div>
						<h2 className="gm-admin-gate-left__title">
							{ __( 'Power your meetings with', 'goodmeet' ) }{ ' ' }
							<span>{ __( 'Google Calendar', 'goodmeet' ) }</span>
						</h2>
						<p className="gm-admin-gate-left__desc">
							{ __( 'Connect your Google account once — then create, schedule, and manage video meetings for your entire site.', 'goodmeet' ) }
						</p>

						<div className="gm-admin-gate-left__features" aria-label={ __( 'Features', 'goodmeet' ) }>
							{ [
								__( 'Instant Google Meet link generation', 'goodmeet' ),
								__( 'Automatic calendar event creation', 'goodmeet' ),
								__( 'Email reminders sent to attendees', 'goodmeet' ),
							].map( ( text ) => (
								<div className="gm-admin-gate-feat" key={ text }>
									<div className="gm-admin-gate-feat__check" aria-hidden="true">
										<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
											<path d="M2 5l2 2 4-4"/>
										</svg>
									</div>
									<span className="gm-admin-gate-feat__text">{ text }</span>
								</div>
							) ) }
						</div>
					</div>
				</div>

				{ /* RIGHT: action panel */ }
				<div className="gm-admin-gate-right">
					<p className="gm-admin-gate-right__heading">{ __( 'Quick Setup', 'goodmeet' ) }</p>
					<h3 className="gm-admin-gate-right__title">{ __( '3 steps to get started', 'goodmeet' ) }</h3>
					<p className="gm-admin-gate-right__sub">{ __( 'Takes less than a minute. No technical knowledge needed.', 'goodmeet' ) }</p>

					<div className="gm-admin-gate-steps" aria-label={ __( 'Setup steps', 'goodmeet' ) }>
						{ [
							{
								label: __( 'Go to GoodMeet Settings', 'goodmeet' ),
								desc:  __( 'Click the button below to open the settings page.', 'goodmeet' ),
							},
							{
								label: __( 'Upload credentials & connect', 'goodmeet' ),
								desc:  __( 'Upload your Google API JSON and authorize via OAuth.', 'goodmeet' ),
							},
							{
								label: __( 'Start creating meetings', 'goodmeet' ),
								desc:  __( 'Return here — your dashboard will be ready.', 'goodmeet' ),
							},
						].map( ( step, i ) => (
							<div className="gm-admin-gate-step-item" key={ i }>
								<div className="gm-admin-gate-step-item__left">
									<div className="gm-admin-gate-step-item__num" aria-hidden="true">{ i + 1 }</div>
								</div>
								<div className="gm-admin-gate-step-item__right">
									<p className="gm-admin-gate-step-item__label">{ step.label }</p>
									<p className="gm-admin-gate-step-item__desc">{ step.desc }</p>
								</div>
							</div>
						) ) }
					</div>

					<div className="gm-admin-gate-cta-row">
						<a href={ settingsUrl } className="gm-admin-gate-cta">
							<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
								<path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z"/>
								<path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z"/>
							</svg>
							{ __( 'Go to GoodMeet Settings', 'goodmeet' ) }
						</a>
						<p className="gm-admin-gate-note" aria-hidden="true">
							<svg viewBox="0 0 16 16" fill="currentColor">
								<path fillRule="evenodd" d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM0 8a8 8 0 1116 0A8 8 0 010 8zm8-2.75a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 018 5.25zm0 6.5a.875.875 0 100-1.75.875.875 0 000 1.75z" clipRule="evenodd"/>
							</svg>
							{ __( 'Secure OAuth 2.0 — we never store your password.', 'goodmeet' ) }
						</p>
					</div>
				</div>

			</div>
		</div>
	);
}

export default AdminNotConnected;
