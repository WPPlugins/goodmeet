import React from 'react';
import { langString } from '../../../Helpers';
import ShortcodeList from '../shortcodes/ShortcodeList';

/*
 * No `parameters` on this row, on purpose.
 *
 * MeetingHub documents an `available="true"` attribute for its equivalent
 * shortcode. GoodMeet's `goodmeet-google-meeting-list` takes no attributes at
 * all - the renderer in Goodmeet_Shortcodes prints a mount point and nothing
 * else - so listing one here would teach people to type something that does
 * nothing. ShortcodeList hides the Parameters disclosure when there are none.
 */
const shortcodes = [
	{
		title: langString( 'google_meeting_list' ),
		description: langString( 'embed_meeting_list' ),
		code: '[goodmeet-google-meeting-list]',
	},
];

const ShortcodesTab = () => <ShortcodeList items={ shortcodes } />;

export default ShortcodesTab;
