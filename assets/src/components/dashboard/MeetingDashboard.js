import React from 'react';
import Header from './Header';
import MeetingList from './MeetingList';
import AdminNotConnected from './AdminNotConnected';

/*
 * The gate stays.
 *
 * An admin who has not connected a Google account cannot create a meeting, so
 * the list would open on an empty state whose button leads to a form that
 * cannot submit. AdminNotConnected names the three steps instead.
 *
 * It is `isAdmin &&` deliberately: a vendor or a subscriber has no business
 * being sent to a settings screen they cannot open, so they get the list.
 */
function MeetingDashboard() {
	const isAdmin     = !! goodmeetMeetingsData?.is_admin;
	const isConnected = goodmeetMeetingsData?.google_account === 'connected';

	if ( isAdmin && ! isConnected ) {
		return <AdminNotConnected />;
	}

	return (
		<div className="meeting-dashboard">
			<Header />
			<MeetingList />
		</div>
	);
}

export default MeetingDashboard;
