import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import '../../scss/dashboard/_common_form_style.scss';
import GoogleMeetForm from "./form/googlemeet/GoogleMeetForm";
const { __ } = wp.i18n;

export default function CreateMeeting() {
	const navigate = useNavigate();

	const handleBack = () => {
		navigate('/');
	};

	return (
		<div className="meeting-wrapper">
			<button className='back-btn' onClick={handleBack}><span className="dashicons dashicons-arrow-left-alt"></span>{__('Back', 'goodmeet')}</button>
			
			<h2 className='title'>{__('Add New Meeting', 'goodmeet')}</h2>

			 <GoogleMeetForm />
		</div>
	);
}
