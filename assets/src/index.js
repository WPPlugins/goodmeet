import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import DashboardApp from './App/DashboardApp';
import SettingsApp from './App/SettingsApp';
import AddonApp from './App/AddonApp';
import IntegrationApp from './App/IntegrationApp';
import { GoodmeetAdminProvider } from './App/GoodmeetAdminContext';
import GetProModal from './components/common/GetProModal';

document.addEventListener(
	'DOMContentLoaded', function () {
		var rootElementDashboard        = document.getElementById('goodmeet_admin_dasboard');
		var rootElementLmsDashboard     = document.getElementById('goodmeet_lms_dashboard');
		var rootElementDokanDashboard   = document.getElementById('goodmeet_dokan_dasboard');
		var rootElementWcfmDashboard    = document.getElementById('goodmeet_wcfm_dasboard');
		var rootMultivendorXDashboard   = document.getElementById('goodmeet_multivendorX_dasboard');
		const rootElementSettings       = document.getElementById('goodmeet_admin_settings');
		const rootElementAddons         = document.getElementById('goodmeet_addons');
		const rootElementIntegrations   = document.getElementById('goodmeet_integrations');
		const rootFrontendMeeting       = document.getElementById('goodmeet_frontend_meeting');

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

		if (rootElementSettings) {
			const settingsRoot = createRoot(rootElementSettings);
			settingsRoot.render(<HashRouter><SettingsApp /></HashRouter>);
		}

		
		if (rootElementAddons) {
			const addonsRoot = createRoot(rootElementAddons);
			addonsRoot.render(
				<HashRouter>
					<GoodmeetAdminProvider>
						<AddonApp />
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

