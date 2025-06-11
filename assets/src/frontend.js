import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';

import MeetingListApp from './App/MeetingListApp';

document.addEventListener(
	'DOMContentLoaded', function () {
		const rootGoogleMeetingList = document.getElementById('goodmeet_google_meet_meeting_list');

		if (rootGoogleMeetingList) {
			const googleMeetingListRoot = createRoot(rootGoogleMeetingList);
			googleMeetingListRoot.render(<HashRouter><MeetingListApp platform="google_meet" /></HashRouter>);
		}
	} 
);

