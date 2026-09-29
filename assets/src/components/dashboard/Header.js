import React from 'react';

import { langString } from '../../Helpers';

const { __ } = wp.i18n;

/*
 * The page header.
 *
 * The page's own action used to sit here, on its own line above the search
 * field. Two controls that act on the same list, spread over two rows, with
 * the row between them holding nothing but the tabs. "Add new" now lives in
 * the toolbar beside search - see `.gmt-am-tools` in MeetingList - and the
 * header keeps what only it can say: what this screen is.
 *
 * The help strip that used to sit above the title is not here either. It
 * renders from PHP, on `in_admin_header`, because it belongs on every GoodMeet
 * screen and this component reaches exactly one of them.
 */

export default function Header() {
	return (
		<div className="gmt-am-header">
			<div className="gmt-am-header__bar">
				<div className="gmt-am-header__text">
					<h1 className="gmt-am-header__title">{ langString( 'all_meetings' ) }</h1>

					{ /*
					  * One line, truncated rather than wrapped: a description that
					  * wraps stops being a description and makes the header a
					  * different height on every screen it appears on.
					  */ }
					<p className="gmt-am-header__desc">
						{ /* A vendor or instructor sees only their own meetings, not the site's. */ }
						{ window.goodmeetMeetingsData && ( window.goodmeetMeetingsData.is_vendor || ! window.goodmeetMeetingsData.is_admin )
							? __( 'Your Google Meet meetings, with what is coming up first.', 'goodmeet' )
							: __( 'Every Google Meet on this site, with what is coming up first.', 'goodmeet' ) }
					</p>
				</div>
			</div>
		</div>
	);
}
