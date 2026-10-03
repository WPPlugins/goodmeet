import React from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import CreateMeeting from '../components/dashboard/CreateMeeting';
import MeetingDashboard from '../components/dashboard/MeetingDashboard';
import EditMeeting from '../components/dashboard/EditMeeting';
import ClassroomApp from './ClassroomApp';
import '../scss/dashboard/meeting.scss';
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer, toast } from 'react-toastify';
import GetProModal from "../components/common/GetProModal";
import { GoodmeetAdminProvider } from "./GoodmeetAdminContext";

function DashboardApp() {
	const navigate = useNavigate();
	
	return (
		<div id="goodmeet">
			 <GoodmeetAdminProvider>
				<Routes>
					<Route path='/' element={<MeetingDashboard />} />
					<Route path='/meeting/create' element={<CreateMeeting />} />
					<Route path='/meeting/edit/:id' element={<EditMeeting />} />
					{ /* Opened from All Meetings, so it leads back there; the hint links to this app's own form, not a wp-admin path. */ }
					<Route path='/classroom' element={<ClassroomApp backTo='/' createUrl='#/meeting/create' />} />
				</Routes>
				<GetProModal />
			</GoodmeetAdminProvider>

		

			<ToastContainer
				position="top-right"
				autoClose={3000}
				hideProgressBar={false}
				newestOnTop={false}
				closeOnClick
				rtl={false}
				pauseOnFocusLoss
				draggable
				pauseOnHover
				theme="light"
				style={{ marginTop: '30px' }}
			/>	
		</div>
	);
}

export default DashboardApp;
