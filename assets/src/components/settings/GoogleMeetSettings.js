import React, { useEffect, useState } from "react";
import ConnectTab from "./google-meet/ConnectTab";
import ConfigTab from "./google-meet/ConfigTab";
import ShortcodesTab from "./google-meet/ShortcodesTab";
import AccessControlTab from "./google-meet/AccessControlTab";
import { toast } from 'react-toastify';
import axios from "axios";
import { langString } from "../../Helpers";
import MhPlatformScreen from '../common/MhPlatformScreen';
import useStoredTab from '../common/useStoredTab';
import { useGoodmeetAdmin } from "../../App/GoodmeetAdminContext";
const { __ } = wp.i18n;

function GoogleMeetSettings() {
	const { updateConnectionStatus } = useGoodmeetAdmin();
	const isVendor  = !! ( goodmeetMeetingsData && goodmeetMeetingsData.is_vendor );
	const [activeTab, handleTabClick] = useStoredTab("goodmeet_google_meet_settings_active_tab", "ConnectTab");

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
			if (file?.type === "application/json") {
				setFileName(file.name);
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
					}
				} catch (err) {
					toast.error(__('Failed to Upload Credential!', 'goodmeet'));
					console.error("Upload error:", err);
					setError("Failed to upload file. Please try again.");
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
	 * Connect is `form: false`, and so are Shortcodes and Host Settings.
	 *
	 * Connect is a file upload with its own buttons and its own error line -
	 * there is nothing on it for a save bar to save. Shortcodes is a read-only
	 * list. Host Settings owns its own save, so offering a second one below it
	 * would be two buttons writing two different things.
	 *
	 * `isLoading` is deliberately not passed to the screen. This one never
	 * blanked its panels behind a spinner: the connect tab renders its own
	 * loading state while the credential file is checked, and replacing it with
	 * a spinner would hide the upload control at the moment somebody is waiting
	 * to use it.
	 */
	const tabs = [
		{
			id: 'ConnectTab',
			label: langString('connect'),
			form: false,
			panel: (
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
				/>
			),
		},
		{
			id: 'Configurations',
			label: langString('configurations'),
			panel: <ConfigTab formData={formData} setFormData={setFormData} isGoogleLoading={isGoogleLoading} isLoading={isLoading} />,
		},
	];

	/*
	 * A vendor gets the two tabs above and no more. Shortcodes embed meetings
	 * site-wide and Host Settings decides who may host at all; both are the
	 * site owner's to set, which is the same rule the old screen applied.
	 */
	if ( ! isVendor ) {
		tabs.push(
			{
				id: 'Shortcodes',
				label: langString('shortcodes'),
				panel: <ShortcodesTab />,
				form: false,
			},
			{
				id: 'AccessControl',
				label: langString('host_settings'),
				panel: <AccessControlTab />,
				form: false,
			}
		);
	}

	return (
		<MhPlatformScreen
			className="google-meet-settings-container"
			platform="google_meet"
			title={langString('google_meet')}
			tabs={tabs}
			active={activeTab}
			onChange={handleTabClick}
			connectTab="ConnectTab"
			onSubmit={handleSubmit}
			saveBar={{
				formData,
				isSaving,
				isLoading,
				savedAt,
				onDiscard: (baseline) => setFormData(baseline),
			}}
		/>
	);
}

export default GoogleMeetSettings;
