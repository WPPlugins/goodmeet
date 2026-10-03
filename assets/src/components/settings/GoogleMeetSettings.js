import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ConnectTab from "./google-meet/ConnectTab";
import ConfigTab from "./google-meet/ConfigTab";
import ShortcodesTab from "./google-meet/ShortcodesTab";
import AccessControlTab from "./google-meet/AccessControlTab";
import DashboardsSection from "./frontend/DashboardsSection";
import ClassroomSection from "./classroom/ClassroomSection";
import AppearanceSection from "./appearance/AppearanceSection";
import SettingsNav, { SettingsIcon } from "./SettingsNav";
import { toast } from 'react-toastify';
import axios from "axios";
import { langString } from "../../Helpers";
import MhConnectGate from '../common/MhConnectGate';
import MhSaveBar from '../common/MhSaveBar';
import { isPlatformConnected } from './platform-meta';
import { useGoodmeetAdmin } from "../../App/GoodmeetAdminContext";
import '../../scss/settings/tab.scss';
const { __, sprintf } = wp.i18n;

/*
 * GoodMeet → Settings: every setting the plugin has, on one page.
 *
 * It was a Google Meet screen with four tabs, while the dashboards lived on
 * the Classroom screen - so connecting Google and deciding who teaches were
 * two trips to two screens. Frontend Meetings keeps its own menu item, as in
 * MeetingHub; `#/frontend-form` is sent there by index.js. Now it is one page with a section list down the
 * left, the way the LMS plugins this one sits beside lay theirs out, and every
 * section has an address: `admin.php?page=goodmeet-settings#/meetings`.
 *
 * Each section keeps the save it already had. The Google Meet sections share
 * one form and one save bar, exactly as the tabs did; the others save through
 * their own routes with their own buttons. There is no page-wide save, because
 * one would have to know about all of them and could only lose data trying.
 */

/* The hash router's default, and where a hidden or unknown section lands. */
const DEFAULT_SECTION = 'connect';

/*
 * Before the hash, the open tab was remembered in localStorage. It is still
 * read when the address names no section, so the bare page opens where the
 * reader last was. The old tab ids map onto the new sections.
 */
const STORE_KEY = 'goodmeet_google_meet_settings_active_tab';
const LEGACY_TABS = {
	ConnectTab: 'connect',
	Configurations: 'meetings',
	Shortcodes: 'shortcodes',
	AccessControl: 'access',
};

function readStoredSection() {
	try {
		const stored = window.localStorage.getItem( STORE_KEY ) || '';

		return LEGACY_TABS[ stored ] || stored;
	} catch ( e ) {
		/* Blocked site data throws rather than returning null. */
		return '';
	}
}

function storeSection( id ) {
	try {
		window.localStorage.setItem( STORE_KEY, id );
	} catch ( e ) {
		/* It still opens for this visit, which is the part that matters. */
	}
}

/*
 * Sections kept alive once opened. Their unsaved edits live inside them, so
 * unmounting on every switch would throw that work away without a word; they
 * stay in the tree, hidden, until the page is left.
 */
const KEEP_ALIVE = [ 'dashboards', 'appearance', 'classroom' ];

function GoogleMeetSettings() {
	const { updateConnectionStatus } = useGoodmeetAdmin();
	const isVendor  = !! ( goodmeetMeetingsData && goodmeetMeetingsData.is_vendor );

	const [formData, setFormData] = useState({
		meeting_timezone: goodmeetMeetingsData.goodmeet_timezone,
		hide_sidebar: false,
		hide_header_footer: false,
		enable_should_register: false,
		enable_recurring_meeting: false,
		reminder_time:1,
		event_status: 'tentative',
		send_updates: 'none',
		transparency: 'transparent',
		event_visibility: 'default',
		allow_vendor_own_calendar: false,
	});

	/*
	 * True from the first render, not from inside the effect.
	 *
	 * The save bar takes its baseline on the first render where loading is
	 * over, so starting at false hands it the empty defaults above and calls
	 * them the saved state. Every stored value that differs from a default
	 * then arrives as an unsaved change nobody made - visible here, because
	 * Event status defaults to tentative and is usually stored as confirmed.
	 * It also lets the form paint blank for a frame before the fetch lands.
	 */
	const [isLoading, setIsLoading] = useState(true);
	const [isGoogleLoading, setIsGoogleLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);
	/* Bumped when a save lands, so the bar knows to confirm and stand down. */
	const [savedAt, setSavedAt] = useState(0);
	const [fileName, setFileName] = useState("");
	const [isUploading, setIsUploading] = useState(false);
	/*
	 * A marketplace vendor connects their own Google account, not the site's.
	 *
	 * GoodMeet Pro injects the vendor's state (vendor_credential_loaded,
	 * vendor_permitted, vendor_connect_url, vendor_redirect_url) and nonces for
	 * its own vendor_* ajax actions. The site's actions all require
	 * manage_options, so reaching them from a vendor dashboard only ever
	 * returned 403 and "Error fetching data".
	 */
	const vendor = isVendor ? goodmeetMeetingsData : null;
	const [isCredentialLoaded, setIsCredentialLoaded] = useState(vendor ? !! vendor.vendor_credential_loaded : false);
	const [isPermitted, setIsPermitted] = useState(vendor ? !! vendor.vendor_permitted : false);
	const [error, setError] = useState(null);
	const [link, setLink] = useState(vendor ? vendor.vendor_connect_url || "" : "");
	const redirectUrl = vendor ? vendor.vendor_redirect_url : goodmeetMeetingsData.google_meet_redirect_url;

	useEffect(() => {
		const fetchGoogleMeetSettings = async () => {
		  setIsLoading(true);
		  try {
			const apiPath = isVendor ? 'goodmeet/v2/vendor/settings' : 'goodmeet/v2/settings/google_meet';
			const settingsResponse = await wp.apiFetch({
			  path: apiPath,
			  method: 'GET',
			});

			setFormData((prev) => ({
			  ...prev,
			  meeting_timezone: settingsResponse.meeting_timezone || prev.meeting_timezone,
			  hide_sidebar: settingsResponse.hide_sidebar || prev.hide_sidebar,
			  hide_header_footer: settingsResponse.hide_header_footer || prev.hide_header_footer,
			  reminder_time: settingsResponse.reminder_time || prev.reminder_time,
			  event_status: settingsResponse.event_status || prev.event_status,
			  send_updates: settingsResponse.send_updates || prev.send_updates,
			  transparency: settingsResponse.transparency || prev.transparency,
			  event_visibility: settingsResponse.event_visibility || prev.event_visibility,
			  enable_should_register: settingsResponse.enable_should_register || prev.enable_should_register,
			  enable_recurring_meeting: settingsResponse.enable_recurring_meeting || prev.enable_recurring_meeting,
			  allow_vendor_own_calendar: settingsResponse.allow_vendor_own_calendar !== undefined ? settingsResponse.allow_vendor_own_calendar : prev.allow_vendor_own_calendar,
			}));
		  } catch (error) {
			console.error("API Error:", error);
		  } finally {
			setIsLoading(false);
		  }
		};

		fetchGoogleMeetSettings();
	}, []);

	// Fetching data
	useEffect(() => {
		// The vendor's state arrived with the page; there is nothing to ask for.
		if (vendor) {
			updateConnectionStatus('google_meet', vendor.vendor_permitted ? 'connected' : '');
			setIsGoogleLoading(false);
			return;
		}

		const fetchData = async () => {
			try {
				setIsGoogleLoading(true);
				// Fetch credential status
				const credentialFormData = new FormData();
				credentialFormData.append("action", "goodmeet_check_google_meet_credential");
				credentialFormData.append("nonce", goodmeetMeetingsData.nonce);
				const credentialResponse = await axios.post(
					goodmeetMeetingsData.ajax_url,
					credentialFormData
				);
				const credentialLoaded = credentialResponse.data.success || false;
				setIsCredentialLoaded(credentialLoaded);

				// Fetch permission and link only if credential is loaded
				if (credentialLoaded) {
					const permissionFormData = new FormData();
					permissionFormData.append("action", "goodmeet_check_google_meet_permission");
					permissionFormData.append("nonce", goodmeetMeetingsData.nonce);
					const permissionResponse = await axios.post(
						goodmeetMeetingsData.ajax_url,
						permissionFormData
					);
					setIsPermitted(permissionResponse.data.data?.permission || false);

					const linkFormData = new FormData();
					linkFormData.append("action", "goodmeet_get_link");
					linkFormData.append("nonce", goodmeetMeetingsData.nonce);
					const linkResponse = await axios.post(
						goodmeetMeetingsData.ajax_url,
						linkFormData
					);
					setLink(linkResponse.data.data?.link || "");
				}
			} catch (err) {
				console.error("Error fetching data:", err);
				setError("Error fetching data.");
			} finally {
				setIsGoogleLoading(false);
			}
		};

		fetchData();
	}, []);

	const handleFileUpload = async (file) => {
			/* Windows often reports a .json file with an empty type, so the name counts too. */
			if (file && ( file.type === "application/json" || /\.json$/i.test( file.name || "" ) )) {
				setFileName(file.name);
				setError(null);
				const formData = new FormData();
				formData.append("credential", file);
				formData.append("action", vendor ? "goodmeet_vendor_upload_credential" : "goodmeet_upload_google_meet_credential");
				formData.append("_ajax_nonce", vendor ? vendor.vendor_upload_nonce : goodmeetMeetingsData.nonce);

				setIsUploading(true);
				try {
					const response = await axios.post(goodmeetMeetingsData.ajax_url, formData);
					if (response.data.success) {
						// A vendor's link was built from the site's client until now; rebuild it
						// from the credential they just uploaded.
						if (!link || vendor) {
							// Fetch the link after a successful upload
							try {
									const linkFormData = new FormData();
									linkFormData.append("action", vendor ? "goodmeet_vendor_get_auth_link" : "goodmeet_get_link");
									linkFormData.append("nonce", vendor ? vendor.vendor_pro_nonce : goodmeetMeetingsData.nonce);

									const linkResponse = await axios.post(
											goodmeetMeetingsData.ajax_url,
											linkFormData
									);

									const link = linkResponse.data.data?.link || "";
									setLink(link);

							} catch (err) {
									console.error("Error fetching link:", err);
							}
						}

						setIsCredentialLoaded(response.data.success);
						toast.success(__('Credential Uploaded Successfully.', 'goodmeet'));
					} else {
						/*
						 * The server refused the file (a service-account key, a
						 * Desktop client, a broken file). This branch used to do
						 * nothing, so the drop zone sat there as if the upload had
						 * never happened. Its message arrives HTML-escaped.
						 */
						const data = response.data.data;
						const raw = typeof data === 'string' ? data : ( data && data.message ) || '';
						const message = raw ? new DOMParser().parseFromString( raw, 'text/html' ).documentElement.textContent : '';

						setFileName('');
						setError( message || __( 'This file is not an OAuth client file. Download the JSON for a Web application client.', 'goodmeet' ) );
					}
				} catch (err) {
					toast.error(__('Failed to Upload Credential!', 'goodmeet'));
					console.error("Upload error:", err);
					setFileName('');
					setError(__('The file could not be uploaded. Please try again.', 'goodmeet'));
				} finally {
					setIsUploading(false);
				}
			} else {
				alert("Please upload a valid JSON file.");
			}
	};


	const handleResetCredential = async () => {
		try {
			setIsGoogleLoading(true);
				const formData = new FormData();
				formData.append("action", vendor ? "goodmeet_vendor_reset_credential" : "goodmeet_reset_google_meet_credential");
				formData.append("nonce", vendor ? vendor.vendor_reset_nonce : goodmeetMeetingsData.nonce);

				const response = await axios.post(goodmeetMeetingsData.ajax_url, formData);

				if (response.data.success) {
						setIsCredentialLoaded(false);
						setIsPermitted(false);
						setFileName("");

						/*
						 * Tell the rest of the screen the account is gone.
						 * The hero's status pill and the connect gate both read
						 * this, so without it a reset leaves the screen still
						 * claiming to be connected until the next page load.
						 */
						updateConnectionStatus('google_meet', '');

						toast.success(__('Credential reset successfully.', 'goodmeet'));
				} else {
						setError("Failed to reset credential. Please try again.");
				}
		} catch (err) {
				console.error("Error resetting credential:", err);
				setError("Failed to reset credential. Please try again.");
		} finally {
			setIsGoogleLoading(false);
		}
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setIsSaving(true);
		try {
			let response;

			if ( isVendor ) {
				// Vendor: save per-vendor settings.
				response = await wp.apiFetch({
					path: 'goodmeet/v2/vendor/settings',
					method: 'POST',
					data: {
						meeting_timezone:         formData.meeting_timezone,
						reminder_time:            formData.reminder_time,
						enable_should_register:   formData.enable_should_register,
						enable_recurring_meeting: formData.enable_recurring_meeting,
						event_status:             formData.event_status,
					},
				});

				if ( response && response.vendor_settings_saved ) {
					setSavedAt( Date.now() );
					toast.success( __( 'Settings Saved Successfully.', 'goodmeet' ) );
				} else {
					toast.error( __( 'Failed to Update Settings !', 'goodmeet' ) );
				}
			} else {
				// Admin: save full settings to global endpoint.
				response = await wp.apiFetch({
					path: "goodmeet/v2/settings/google_meet",
					method: "POST",
					data: {
						client_id: formData.client_id,
						client_secret: formData.client_secret,
						meeting_timezone: formData.meeting_timezone,
						hide_sidebar: formData.hide_sidebar,
						hide_header_footer: formData.hide_header_footer,
						reminder_time: formData.reminder_time,
						event_status: formData.event_status,
						send_updates: formData.send_updates,
						transparency: formData.transparency,
						event_visibility: formData.event_visibility,
						enable_should_register: formData.enable_should_register,
						enable_recurring_meeting: formData.enable_recurring_meeting,
						allow_vendor_own_calendar: formData.allow_vendor_own_calendar,
					},
				});

				if (response && response.google_meet_settings_saved) {
					setSavedAt( Date.now() );
					toast.success(__('Settings Saved Successfully.', 'goodmeet'));
				} else {
					toast.error(__('Failed to Update Settings !', 'goodmeet'));
				}
			}
		} catch (error) {
			console.error("API Error:", error);
		} finally {
			setIsSaving(false);
		}
	};

	/*
	 * Google Classroom's switch and access, from the free route.
	 *
	 * Admins only - the route is manage_options, and neither a vendor nor an
	 * instructor has a Classroom section. The first paint uses what PHP
	 * localized, so the section list does not jump when the request lands.
	 */
	const canManage = ! isVendor && !! goodmeetMeetingsData.can_manage;
	const [ classroom, setClassroom ] = useState( () => {
		if ( ! canManage ) {
			return null;
		}

		const boot = goodmeetMeetingsData.classroom || {};

		return { enabled: !! boot.enabled, granted: !! boot.granted, consent_url: '' };
	} );

	useEffect( () => {
		if ( ! canManage ) {
			return;
		}

		wp.apiFetch( { path: '/goodmeet/v2/classroom/status' } )
			.then( ( next ) => setClassroom( next ) )
			.catch( () => {
				/* Keep the localized state; the Connect row just shows no button. */
			} );
	}, [ canManage ] );

	const { connectionStatuses } = useGoodmeetAdmin();
	const connected = isPlatformConnected( connectionStatuses, 'google_meet' );
	const location = useLocation();
	const navigate = useNavigate();

	/*
	 * The section list. `form` marks the one section that is the Google Meet
	 * settings form, which is what the connection gate is about; `keywords`
	 * are what search matches beyond the label.
	 */
	const sections = [
		{
			id: 'connect',
			icon: 'plug',
			group: 'meet',
			label: langString( 'connect' ) || __( 'Connect', 'goodmeet' ),
			description: __( 'The Google account GoodMeet schedules with. One connection covers Google Meet, Calendar and, when it is on, Google Classroom.', 'goodmeet' ),
			keywords: [ 'google', 'account', 'credential', 'json', 'oauth', 'client', 'redirect', 'consent', 'permission', 'classroom', 'disconnect', 'reset' ],
			form: false,
			/* The connection state lives on the item that fixes it: silent when fine, loud when not. */
			badge: connected
				? null
				: <span className="gmt-ml-auto gmt-inline-flex gmt-items-center gmt-h-5 gmt-px-2 gmt-rounded-full gmt-bg-amber-100 gmt-text-amber-800 gmt-text-[11px] gmt-font-semibold">{ __( 'Set up', 'goodmeet' ) }</span>,
		},
		{
			id: 'meetings',
			icon: 'video',
			group: 'meet',
			label: __( 'Meetings', 'goodmeet' ),
			description: __( 'What every new meeting starts with: time zone, reminders and how its calendar event is created.', 'goodmeet' ),
			keywords: [ 'configurations', 'timezone', 'time zone', 'reminder', 'calendar', 'event', 'status', 'visibility', 'transparency', 'updates', 'notifications', 'recurring', 'register', 'registration', 'sidebar', 'header', 'footer', 'vendor' ],
			form: true,
		},
	];

	/*
	 * A vendor gets the two sections above and no more. Shortcodes embed
	 * meetings site-wide and Host Settings decides who may host at all; both
	 * are the site owner's to set, which is the same rule the old screen
	 * applied. The Frontend and Classroom sections are site-wide too.
	 */
	if ( ! isVendor ) {
		sections.push(
			{
				id: 'access',
				icon: 'shield',
				group: 'meet',
				label: __( 'Access & hosts', 'goodmeet' ),
				description: __( 'Who may host meetings, and who is added as a co-host.', 'goodmeet' ),
				keywords: [ 'host', 'hosts', 'host settings', 'co-host', 'cohost', 'roles', 'users', 'permissions', 'access control' ],
				form: false,
			},
			{
				id: 'shortcodes',
				icon: 'code',
				group: 'meet',
				label: langString( 'shortcodes' ) || __( 'Shortcodes', 'goodmeet' ),
				description: __( 'Put GoodMeet on any page or post.', 'goodmeet' ),
				keywords: [ 'shortcode', 'embed', 'list', 'page' ],
				form: false,
			},
			{
				id: 'dashboards',
				icon: 'layout',
				group: 'frontend',
				label: __( 'Page setup', 'goodmeet' ),
				description: __( 'Instructor and student pages, sign-up and who teaches.', 'goodmeet' ),
				keywords: [ 'page setup', 'instructor', 'student', 'dashboard', 'sign-up', 'signup', 'register', 'registration', 'apply', 'teach', 'applications', 'approve', 'roles', 'pages' ],
				form: false,
			},
			{
				id: 'appearance',
				icon: 'palette',
				group: 'appearance',
				label: __( 'Meeting themes', 'goodmeet' ),
				description: __( 'Pick a theme for meeting pages, then set its colour and layout.', 'goodmeet' ),
				keywords: [ 'appearance', 'design', 'theme', 'themes', 'meeting page', 'template', 'layout', 'colour', 'color', 'brand', 'single meeting', 'sidebar', 'thumbnail', 'header', 'footer', 'style' ],
				form: false,
			}
		);
	}

	if ( classroom && classroom.enabled ) {
		sections.push( {
			id: 'classroom',
			icon: 'cap',
			group: 'classroom',
			label: __( 'Classroom', 'goodmeet' ),
			description: __( 'Student sign-in, attendance rules and the Google accounts instructors’ classes use.', 'goodmeet' ),
			keywords: [ 'google classroom', 'class', 'classes', 'students', 'sign in', 'login', 'attendance', 'late', 'absent', 'retention', 'co-teacher', 'instructor', 'turn off', 'disable' ],
			form: false,
		} );
	}

	const groups = [
		{ id: 'meet', label: langString( 'google_meet' ) || __( 'Google Meet', 'goodmeet' ) },
		{ id: 'frontend', label: __( 'Frontend', 'goodmeet' ) },
		{ id: 'appearance', label: __( 'Appearance', 'goodmeet' ) },
		{ id: 'classroom', label: __( 'Google Classroom', 'goodmeet' ) },
	]
		.map( ( group ) => ( { ...group, sections: sections.filter( ( section ) => section.group === group.id ) } ) )
		.filter( ( group ) => group.sections.length > 0 );

	/*
	 * Which section is open, from the address.
	 *
	 * No section in the address falls back to the remembered one; a section
	 * that is unknown, or hidden from this reader, falls back to Connect.
	 */
	const requested = location.pathname.replace( /^\/+|\/+$/g, '' ).split( '/' )[ 0 ];
	const exists = ( id ) => !! id && sections.some( ( section ) => section.id === id );
	const stored = readStoredSection();
	const activeId = exists( requested )
		? requested
		: ( ! requested && exists( stored ) ? stored : DEFAULT_SECTION );
	const current = sections.find( ( section ) => section.id === activeId );

	/* Put the section in the address, so a reload or a shared link lands here. */
	useEffect( () => {
		/* Frontend Meetings has its own screen again; index.js covers fresh loads. */
		if ( 'frontend-form' === requested && ! isVendor ) {
			window.location.replace( 'admin.php?page=goodmeet-frontend-meetings' );

			return;
		}

		if ( requested !== activeId ) {
			navigate( `/${ activeId }`, { replace: true } );
		}

		storeSection( activeId );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ requested, activeId ] );

	const [ visited, setVisited ] = useState( [] );

	useEffect( () => {
		if ( KEEP_ALIVE.includes( activeId ) && ! visited.includes( activeId ) ) {
			setVisited( ( prev ) => [ ...prev, activeId ] );
		}
	}, [ activeId, visited ] );

	/* Classroom switched off from its own section: drop it and go to Connect. */
	const onClassroomStatus = ( next ) => {
		setClassroom( next );

		if ( ! next.enabled ) {
			setVisited( ( prev ) => prev.filter( ( id ) => 'classroom' !== id ) );
			navigate( `/${ DEFAULT_SECTION }`, { replace: true } );
		}
	};

	const meetPanels = {
		connect: (
			<ConnectTab
				fileName={fileName}
				isUploading={isUploading}
				isCredentialLoaded={isCredentialLoaded}
				isPermitted={isPermitted}
				error={error}
				link={link}
				redirectUrl={redirectUrl}
				onFileUpload={handleFileUpload}
				onResetCredential={handleResetCredential}
				formData={formData}
				setFormData={setFormData}
				isGoogleLoading={isGoogleLoading}
				isLoading={isLoading}
				classroom={classroom}
			/>
		),
		meetings: <ConfigTab formData={formData} setFormData={setFormData} isGoogleLoading={isGoogleLoading} isLoading={isLoading} />,
		access: <AccessControlTab />,
		shortcodes: <ShortcodesTab />,
	};

	const keptPanels = {
		dashboards: () => <DashboardsSection />,
		appearance: () => <AppearanceSection />,
		classroom: () => <ClassroomSection status={ classroom } onStatus={ onClassroomStatus } />,
	};

	const isMeetSection = Object.prototype.hasOwnProperty.call( meetPanels, activeId );

	/*
	 * The Meetings settings are shown but inert until Google is connected,
	 * with the button that connects above them. Never over Connect itself,
	 * and never over a section that is not the settings form.
	 */
	const gated = !! current && current.form && ! connected;
	const title = langString( 'google_meet' ) || __( 'Google Meet', 'goodmeet' );

	return (
		<div className="google-meet-settings-container">
			<div className="gmt-tw">
				<div className="gmt-flex gmt-flex-col gmt-gap-6 gmt-font-sans">
					<header className="gmt-flex gmt-flex-wrap gmt-items-end gmt-justify-between gmt-gap-4">
						<div className="gmt-min-w-0">
							<h1 className="gmt-m-0 gmt-p-0 gmt-text-[26px] gmt-font-semibold gmt-leading-8 gmt-tracking-[-0.025em] gmt-text-slate-900">
								{ __( 'Settings', 'goodmeet' ) }
							</h1>
							<p className="gmt-m-0 gmt-mt-1 gmt-text-[13.5px] gmt-leading-5 gmt-text-slate-600">
								{ __( 'Everything GoodMeet does, in one place.', 'goodmeet' ) }
							</p>
						</div>

					</header>

					<div className="gmt-grid gmt-gap-5 gmt-items-start min-[900px]:gmt-grid-cols-[252px_minmax(0,1fr)] min-[900px]:gmt-gap-8">
						<aside className="gmt-min-w-0 min-[900px]:gmt-sticky min-[900px]:gmt-top-[52px]">
							<SettingsNav groups={ groups } active={ activeId } />
						</aside>

						<div className="main-wrapper gmt-min-w-0 gmt-max-w-[900px]">
							{ current && (
								<div className="gmt-flex gmt-items-start gmt-gap-4 gmt-mb-6 gmt-pb-5 gmt-shadow-[inset_0_-1px_0_#E5E7EB]">
									<span className="gmt-grid gmt-place-items-center gmt-flex-none gmt-w-11 gmt-h-11 gmt-rounded-xl gmt-bg-white gmt-text-brand gmt-shadow-[0_1px_2px_rgba(15,23,42,0.06),inset_0_0_0_1px_#E5E7EB]" aria-hidden="true">
										<SettingsIcon name={ current.icon } size={ 20 } />
									</span>
									<div className="gmt-min-w-0">
										<h2 id="gmt-settings-section-title" className="gmt-m-0 gmt-p-0 gmt-text-[20px] gmt-font-semibold gmt-leading-7 gmt-tracking-[-0.02em] gmt-text-slate-900">
											{ current.label }
										</h2>
										{ current.description && (
											<p className="gmt-m-0 gmt-mt-1 gmt-max-w-[68ch] gmt-text-[14px] gmt-leading-[22px] gmt-text-slate-600">{ current.description }</p>
										) }
									</div>
								</div>
							) }

							<section aria-labelledby="gmt-settings-section-title" className="gmt-settings-section">
								{ /*
								  * One form for the Google Meet sections, mounted for the
								  * life of the page, with the save bar inside it on every
								  * section. The bar keeps the baseline it compares against;
								  * unmounting it would throw that away and leave edits on
								  * screen looking saved. The other sections sit outside it,
								  * so their own buttons can never submit this form.
								  */ }
								<div className="form-wrapper">
									<form onSubmit={ handleSubmit }>
										{ isMeetSection && ( gated ? (
											<MhConnectGate
												title={ sprintf( langString( 'gate_title' ), title ) }
												action={ sprintf( langString( 'gate_action' ), title ) }
												onAction={ () => navigate( '/connect' ) }
											>
												{ meetPanels[ activeId ] }
											</MhConnectGate>
										) : (
											meetPanels[ activeId ]
										) ) }

										<MhSaveBar
											formData={ formData }
											isSaving={ isSaving }
											isLoading={ isLoading }
											savedAt={ savedAt }
											onDiscard={ ( baseline ) => setFormData( baseline ) }
										/>
									</form>
								</div>

								{ KEEP_ALIVE
									.filter( ( id ) => exists( id ) && ( id === activeId || visited.includes( id ) ) )
									.map( ( id ) => (
										<div key={ id } hidden={ id !== activeId }>
											{ keptPanels[ id ]() }
										</div>
									) ) }
							</section>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export default GoogleMeetSettings;
