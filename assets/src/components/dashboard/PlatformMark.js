import React from 'react';

import SettingIcons from '../settings/SettingIcons';

/**
 * The platform's own logo, sized down.
 *
 * Lifted out of MeetingList.js so that the meetings table and the platform
 * filter can both draw the same mark. The filter cannot import it from
 * MeetingList, because MeetingList imports the filter; a module of its own is
 * what breaks that cycle.
 *
 * @param {Object} props          Component props.
 * @param {string} props.platform The platform key.
 * @return {?JSX.Element} The mark, or null for a platform with no logo.
 */
export default function PlatformMark( { platform } ) {
	const marks = {
		zoom: SettingIcons.zoom,
		google_meet: SettingIcons.google_meet,
		msteams: SettingIcons.msteams,
		webex: SettingIcons.webex,
		jitsi_meet: SettingIcons.jitsi,
	};

	if ( ! marks[ platform ] ) {
		return null;
	}

	return (
		<span className="gmt-am-mark" aria-hidden="true">
			{ marks[ platform ] }
		</span>
	);
}
