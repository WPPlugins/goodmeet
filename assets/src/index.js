import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import DashboardApp from './App/DashboardApp';
import SettingsApp from './App/SettingsApp';
import FrontendMeetingsApp from './App/FrontendMeetingsApp';
import IntegrationApp from './App/IntegrationApp';
import ClassroomApp from './App/ClassroomApp';
import { GoodmeetAdminProvider } from './App/GoodmeetAdminContext';
import GetProModal from './components/common/GetProModal';

/*
 * Tailwind, for the revamped screens. Scoped behind `.gmt-tw` by
 * tailwind.config.js, so loading it on every admin screen cannot reach
 * wp-admin's chrome or the screens still written in SCSS.
 */
import './scss/tailwind.scss';

document.addEventListener(
	'DOMContentLoaded', function () {
		var rootElementDashboard        = document.getElementById('goodmeet_admin_dasboard');
		var rootElementLmsDashboard     = document.getElementById('goodmeet_lms_dashboard');
		var rootElementDokanDashboard   = document.getElementById('goodmeet_dokan_dasboard');
		var rootElementWcfmDashboard    = document.getElementById('goodmeet_wcfm_dasboard');
		var rootMultivendorXDashboard   = document.getElementById('goodmeet_multivendorX_dasboard');
		const rootElementSettings       = document.getElementById('goodmeet_admin_settings');
		const rootFrontendMeetings      = document.getElementById('goodmeet_frontend_meetings');
		const rootElementIntegrations   = document.getElementById('goodmeet_integrations');
		const rootFrontendMeeting       = document.getElementById('goodmeet_frontend_meeting');
		const rootClassroom             = document.getElementById('goodmeet_classroom');

		if(rootElementDashboard ) {
			const dashboardRoot = createRoot(rootElementDashboard);
			dashboardRoot.render(<HashRouter> <DashboardApp /></HashRouter>);
		}
		
		if(rootElementDokanDashboard  ) {
			const DokanDashboardRoot = createRoot(rootElementDokanDashboard );
			if( goodmeetMeetingsData.active ){
				DokanDashboardRoot.render(<HashRouter> <DashboardApp /></HashRouter>);
			}
		}

		if(rootElementWcfmDashboard  ) {
			const WcfmDashboardRoot = createRoot(rootElementWcfmDashboard );
			if( goodmeetMeetingsData.active ){
				WcfmDashboardRoot.render(<HashRouter> <DashboardApp /></HashRouter>);
			}
		}

		if(rootMultivendorXDashboard  ) {
			const MultivendorXDashboard = createRoot(rootMultivendorXDashboard );
			if( goodmeetMeetingsData.active ){
				MultivendorXDashboard.render(<HashRouter> <DashboardApp /></HashRouter>);
			}
		}

		if (rootFrontendMeeting) {
			const frontendMeetinRoot = createRoot(rootFrontendMeeting);
			frontendMeetinRoot.render(<HashRouter> <DashboardApp /></HashRouter>);
		}

		if(rootElementLmsDashboard ) {
			console.log("found");
			const lmsDashboardRoot = createRoot(rootElementLmsDashboard);
			if( goodmeetMeetingsData.active ){
				console.log("found e");
				lmsDashboardRoot.render(<HashRouter> <DashboardApp /></HashRouter>);
			}
		}

		// Frontend Meetings was briefly Settings → Frontend form. The server never
		// sees the hash, so old links are sent to its own screen from here.
		if (rootElementSettings && /^#\/frontend-form(\/|$)/.test(window.location.hash)) {
			window.location.replace('admin.php?page=goodmeet-frontend-meetings');
			return;
		}

		if (rootElementSettings) {
			const settingsRoot = createRoot(rootElementSettings);
			settingsRoot.render(<HashRouter><SettingsApp /></HashRouter>);
		}

		
		// The admin screen. Not to be confused with goodmeet_frontend_meeting,
		// which is GoodMeet Pro's form on the public page.
		if (rootFrontendMeetings) {
			const frontendMeetingsRoot = createRoot(rootFrontendMeetings);
			frontendMeetingsRoot.render(
				<HashRouter>
					<GoodmeetAdminProvider>
						<FrontendMeetingsApp />
					</GoodmeetAdminProvider>
				</HashRouter>
			);
		}

		if (rootClassroom) {
			createRoot(rootClassroom).render(
				<HashRouter>
					<GoodmeetAdminProvider>
						<ClassroomApp view={ rootClassroom.dataset.view || '' } createUrl={ rootClassroom.dataset.createUrl || '' } />
						<GetProModal />
					</GoodmeetAdminProvider>
				</HashRouter>
			);
		}

		if (rootElementIntegrations) {
			const integrationsRoot = createRoot(rootElementIntegrations);
			integrationsRoot.render(
				<HashRouter>
					<GoodmeetAdminProvider>
						<IntegrationApp />
						<GetProModal />
					</GoodmeetAdminProvider>
				</HashRouter>
			);
		}
	
	} 
);

