import React from 'react';
import Header from './Header';
import MeetingList from './MeetingList';
import AdminNotConnected from './AdminNotConnected';
const { __ } = wp.i18n;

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
