import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Spinner from '../common/Spinner';
import './create-meeting.css';
import GoogleMeeEditForm from './form/googlemeet/GoogleMeeEditForm';
import { langString } from '../../Helpers';
import MhBack from '../common/MhBack';

/*
 * Edit a meeting, on MeetingHub's wizard.
 *
 * MeetingHub routes this by platform, `/meeting/edit/:platform/:id`, and picks
 * one of five edit forms. GoodMeet has one form, so the route stays the
 * `/meeting/edit/:id` it always was - links already out there keep working -
 * and the Google Meet form renders directly. Its heading, step rail and
 * sticky Save bar come from the wizard, as they do on Create.
 */
const EditMeeting = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const [ meetingDetails, setMeetingDetails ] = useState( null );
	const [ loading, setLoading ] = useState( true );

	useEffect( () => {
		const fetchMeetingDetails = async () => {
			try {
				const response = await wp.apiFetch( {
					path: `goodmeet/v1/meetings/${ id }`,
					method: 'GET',
				} );

				if ( response ) {
					setMeetingDetails( response );
				}
			} catch ( error ) {
				console.error( langString( 'api_error' ), error );
			} finally {
				setLoading( false );
			}
		};

		fetchMeetingDetails();
	}, [ id ] );

	if ( loading ) {
		return <Spinner />;
	}

	return (
		<div className="meeting-wrapper gmt-cm">
			<MhBack onClick={ () => navigate( '/' ) } label={ langString( 'all_meetings' ) } />

			{ meetingDetails && (
				<GoogleMeeEditForm meetingId={ id } meetingDetails={ meetingDetails } />
			) }
		</div>
	);
};

export default EditMeeting;
