import React from 'react';
import { langString } from '../../Helpers';

/*
 * The invitation that closes the Integrations screen, shaped like the cards it
 * closes.
 *
 * A page that lists thirteen tools tells the person running the fourteenth that
 * they are out of luck, and they leave without ever saying what they wanted. We
 * lose the single most useful thing this screen could collect: which
 * integration to build next, named by someone who would use it.
 *
 * It was a full-width band first. That read as page furniture - the eye files
 * anything that spans the content column with the footer and skips it. As a
 * card in the same grid it sits where the reader is already looking, one slot
 * after the last thing they considered, and it is the only card whose button is
 * filled, so it is found rather than scanned past.
 *
 * The copy carries the two facts that decide whether anyone bothers: a person
 * reads it, and what they ask for affects what gets built. Neither is a promise
 * that a specific integration will ship, because that is not ours to make.
 */
function RequestIntegrationCard() {
	const url = ( typeof goodmeetMeetingsData !== 'undefined' && goodmeetMeetingsData.request_platform_url )
		|| 'https://sovlix.com/support/';

	return (
		<div className="gmt-grid-container gmt-request-row">
			<section className="gmt-card gmt-request">
				<div className="gmt-ct-wrapper">
					<div className="gmt-icon gmt-request__icon">
						{ /*
						  * A speech bubble with a plus in it: asking for a thing
						  * that is not there. A bare plus read as "add an
						  * integration yourself", which is the one thing this
						  * card does not do.
						  */ }
						<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
							<path d="M20.5 12.4a7.6 7.6 0 0 1-7.7 7.6 7.9 7.9 0 0 1-3.4-.76L3.5 21l1.8-5.2a7.4 7.4 0 0 1-1-3.7 7.6 7.6 0 0 1 7.7-7.6h.5a7.6 7.6 0 0 1 8 7.6Z" />
							<path d="M12 9.3v5.2M9.4 11.9h5.2" />
						</svg>
					</div>

					<h2 className="gmt-title">{ langString( 'request_integration_title' ) }</h2>
				</div>

				<p className="gmt-description">{ langString( 'request_integration_desc' ) }</p>

				<div className="gmt-toggle-container">
					<a
						className="gmt-request__action"
						href={ url }
						target="_blank"
						rel="noopener noreferrer"
					>
						{ langString( 'request_integration_action' ) }

						{ /* Warns before the click that the page is about to change. */ }
						<span className="screen-reader-text">
							{ ' (' + langString( 'opens_in_new_tab' ) + ')' }
						</span>

						<svg className="gmt-request__arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
							<path d="M13.5 5.5 20 12l-6.5 6.5M20 12H4.5" />
						</svg>
					</a>
				</div>
			</section>
		</div>
	);
}

export default RequestIntegrationCard;
