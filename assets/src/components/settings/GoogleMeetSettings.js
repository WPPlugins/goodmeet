import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../scss/settings/tab.scss";
import Spinner from "../common/Spinner";
import SettingIcons from "./SettingIcons";
import ConnectTab from "./google-meet/ConnectTab";
import ConfigTab from "./google-meet/ConfigTab";
import ShortcodesTab from "./google-meet/ShortcodesTab";
import AccessControlTab from "./google-meet/AccessControlTab";
import { toast } from 'react-toastify';
import axios from "axios";
const { __ } = wp.i18n;

function GoogleMeetSettings() {
	const isVendor  = !! ( goodmeetMeetingsData && goodmeetMeetingsData.is_vendor );
	const storedTab = localStorage.getItem("goodmeet_google_meet_settings_active_tab");
	const [activeTab, setActiveTab] = useState(
		storedTab ? storedTab : "ConnectTab"
	);
	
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

	const [isLoading, setIsLoading] = useState(false);
	const [isGoogleLoading, setIsGoogleLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);
	const [saveButtonText, setSaveButtonText] = useState(__('Save Changes', 'goodmeet'));
	const [saveButtonClass, setSaveButtonClass] = useState("");
	const [fileName, setFileName] = useState("");
	const [isUploading, setIsUploading] = useState(false);
	const [isCredentialLoaded, setIsCredentialLoaded] = useState(false);
	const [isPermitted, setIsPermitted] = useState(false);
	const [error, setError] = useState(null);
	const [link, setLink] = useState("");
	const redirectUrl = goodmeetMeetingsData.google_meet_redirect_url;

	useEffect(() => {
		// Retrieve active tab from localStorage on component mount
		if (storedTab) {
			setActiveTab(storedTab);
		}
	}, []);

	useEffect(() => {
		const fetchGoogleMeetSettings = async () => {
		  setIsLoading(true);
		  try {
			const apiPath = isVendor ? 'goodmeet/v2/vendor/settings' : 'goodmeet/v2/settings/google_meet';
			const settingsResponse = await wp.apiFetch({
			  path: apiPath,
			  method: 'GET',
			});

			if ( isVendor ) {
				// Vendor: per-vendor settings from REST endpoint.
				setFormData( ( prev ) => ( {
					...prev,
					meeting_timezone:        settingsResponse.meeting_timezone        || prev.meeting_timezone,
					reminder_time:           settingsResponse.reminder_time           || prev.reminder_time,
					enable_should_register:  settingsResponse.enable_should_register  ?? prev.enable_should_register,
					enable_recurring_meeting: settingsResponse.enable_recurring_meeting ?? prev.enable_recurring_meeting,
					event_status:            settingsResponse.event_status            || prev.event_status,
				} ) );
			} else {
				setFormData({
				  meeting_timezone: settingsResponse.meeting_timezone || formData.meeting_timezone,
				  hide_sidebar: settingsResponse.hide_sidebar || formData.hide_sidebar,
				  hide_header_footer: settingsResponse.hide_header_footer || formData.hide_header_footer,
				  reminder_time: settingsResponse.reminder_time || formData.reminder_time,
				  event_status: settingsResponse.event_status || formData.event_status,
				  send_updates: settingsResponse.send_updates || formData.send_updates,
				  transparency: settingsResponse.transparency || formData.transparency,
				  event_visibility: settingsResponse.event_visibility || formData.event_visibility,
				  enable_should_register: settingsResponse.enable_should_register || formData.enable_should_register,
				  enable_recurring_meeting: settingsResponse.enable_recurring_meeting || formData.enable_recurring_meeting,
				  allow_vendor_own_calendar: settingsResponse.allow_vendor_own_calendar !== undefined ? settingsResponse.allow_vendor_own_calendar : formData.allow_vendor_own_calendar,
				});
			}
		  } catch (error) {
			console.error('API Error:', error);
		  } finally {
			setIsLoading(false);
		  }
		};

		fetchGoogleMeetSettings();
	  }, []);

	// Fetching data
	useEffect(() => {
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
					//setIsGoogleLoading(true);
				}
			} catch (err) {
				console.error("Error fetching data:", err);
				setError("An error occurred while fetching data.");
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
				formData.append("action", "goodmeet_upload_google_meet_credential");
				formData.append("_ajax_nonce", goodmeetMeetingsData.nonce);

				setIsUploading(true);
				try {
					const response = await axios.post(goodmeetMeetingsData.ajax_url, formData);
					if (response.data.success) {
						if (!link) {
							// Fetch the link after a successful upload
							try {
									const linkFormData = new FormData();
									linkFormData.append("action", "goodmeet_get_link");
									linkFormData.append("nonce", goodmeetMeetingsData.nonce);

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
				formData.append("action", "goodmeet_reset_google_meet_credential");
				formData.append("nonce", goodmeetMeetingsData.nonce);

				const response = await axios.post(goodmeetMeetingsData.ajax_url, formData);

				if (response.data.success) {
						setIsCredentialLoaded(false);
						setIsPermitted(false);
						setFileName("");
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


	const handleTabClick = (tabName) => {
		setActiveTab(tabName);
		// Store active tab in localStorage
		localStorage.setItem("goodmeet_google_meet_settings_active_tab", tabName);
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
					toast.success( __( 'Settings Saved Successfully.', 'goodmeet' ) );
					setSaveButtonText( __( 'Saved', 'goodmeet' ) );
					setSaveButtonClass( 'saved' );
					setTimeout( () => {
						setSaveButtonText( __( 'Save Changes', 'goodmeet' ) );
						setSaveButtonClass( '' );
					}, 2000 );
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
					toast.success(__('Settings Saved Successfully.', 'goodmeet'));
					setSaveButtonText(__('Saved', 'goodmeet'));
					setSaveButtonClass("saved");
					setTimeout(() => {
						setSaveButtonText(__('Save Changes', 'goodmeet'));
						setSaveButtonClass("");
					}, 2000);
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

	const renderTabContent = () => {
		// Map tab names to corresponding components
		const tabComponents = {
			Configurations: (
				<ConfigTab formData={formData} setFormData={setFormData} isGoogleLoading={isGoogleLoading}
				isLoading={isLoading} />
			),
		};

		// Render the component for the active tab
		return tabComponents[activeTab] || null;
	};


	return (
		<div className="google-meet-settings-container">
			<div className="main-wrapper">
				<div className="header">
					 {SettingIcons.config_setting}
					<div className="title">{__('Settings', 'goodmeet')}</div>
				</div>

				<div className="tab-wrapper">
					<div className="tab">
						<div
							className={`tab-item ${activeTab === "ConnectTab" ? "active" : ""
								}`}
							onClick={() => handleTabClick("ConnectTab")}
						>
						 {__('Connect', 'goodmeet')}

						</div>
						<div
							className={`tab-item ${activeTab === "Configurations" ? "active" : ""
								}`}
							onClick={() => handleTabClick("Configurations")}
						>
							{__('Configurations', 'goodmeet')}
						</div>

						{ ! isVendor && (
							<div
								className={`tab-item ${activeTab === "Shortcodes" ? "active" : ""
									}`}
								onClick={() => handleTabClick("Shortcodes")}
								>
								{__('Shortcodes', 'goodmeet')}
							</div>
						) }

						{ ! isVendor && (
							<div
								className={`tab-item ${activeTab === "AccessControl" ? "active" : ""
									}`}
								onClick={() => handleTabClick("AccessControl")}
								>
								{__('Host Settings', 'goodmeet')}
							</div>
						) }

					</div>
					{ ! isVendor && (
						<a
							className="create-meeting-btn"
							href={goodmeetMeetingsData.createMeetingUrl}
						>
							<span className="dashicons dashicons-plus-alt2"></span>
							{__('Create Meeting', 'goodmeet')}
						</a>
					) }
				</div>

				
				<div className="google-meet-setting-form ">
					<div className="form-wrapper">
					{activeTab !== "ConnectTab" && activeTab !== "Shortcodes" && activeTab !== "AccessControl" && (
							<form onSubmit={handleSubmit}>
								{renderTabContent()}
								<div className="goodmeet-save-actions">
									<button
										type="submit"
										className={`setting-save-button ${saveButtonClass}`}
										disabled={isSaving}
									>
										{isSaving ? __('Saving...', 'goodmeet') : saveButtonText}
									</button>
								</div>
							</form>
					)}

					{activeTab === "ConnectTab" && (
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
					)}

					{activeTab === "Shortcodes" && (
						<ShortcodesTab />
					)}

					{activeTab === "AccessControl" && (
						<AccessControlTab />
					)}

					</div>
				</div>
				
			</div>
		</div>
	);
}

export default GoogleMeetSettings;
