import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Spinner from '../common/Spinner';
import GoogleMeeEditForm from './form/googlemeet/GoogleMeeEditForm';
const { __ } = wp.i18n;

const EditMeeting = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const [meetingDetails, setMeetingDetails] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(
		() => {
			const fetchMeetingDetails = async () => {
				try {
					const response = await wp.apiFetch(
						{
							path: `goodmeet/v1/meetings/${id}`,
							method: 'GET',
						}
					);

					if (response) {
						setMeetingDetails(response);
					}
				} catch (error) {
					console.error('API Error:', error);
				} finally {
					setLoading(false);
				}
			};
			fetchMeetingDetails();
		}, [id]
	);

	const handleBack = () => {
		navigate('/');
	};

	if (loading) {
		return <Spinner />;
	}

	return (
		<div className="meeting-wrapper">
			<button className="back-btn" onClick={handleBack}>
				<span className="dashicons dashicons-arrow-left-alt"></span>{__('Back', 'goodmeet')}
			</button>

			<h2 className="title">{__('Edit Meeting', 'goodmeet')}</h2>

			{meetingDetails && (	
				<GoogleMeeEditForm meetingId={id} meetingDetails={meetingDetails} />				
			)}
		</div>
	);
};

export default EditMeeting;
