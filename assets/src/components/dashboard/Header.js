import React from 'react';
import { useNavigate } from 'react-router-dom';

import { isProActive, langString } from '../../Helpers';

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
	const navigate = useNavigate();

	/*
	 * Instructors on a frontend dashboard reach their Classroom screens from
	 * here. In wp-admin the Classroom page has its own menu item.
	 */
	const user = window.goodmeetClassroomUser;
	const classroom = isProActive() && user && user.can_teach && user.enabled && ! user.embedded && ! ( window.goodmeetMeetingsData && window.goodmeetMeetingsData.is_admin );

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
							? __( 'Your meetings, soonest first.', 'goodmeet' )
							: __( 'Every meeting on this site, soonest first.', 'goodmeet' ) }
					</p>
				</div>

				{ classroom && (
					<button type="button" className="gmt-am-header__classroom" onClick={ () => navigate( '/classroom' ) }>
						{ __( 'Live classes', 'goodmeet' ) }
					</button>
				) }
			</div>
		</div>
	);
}
