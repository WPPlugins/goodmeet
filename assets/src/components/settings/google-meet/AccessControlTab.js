import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import MhSelect from '../../common/fields/MhSelect';
import MhMultiSelect from '../../common/fields/MhMultiSelect';
import MhCreatableSelect from '../../common/fields/MhCreatableSelect';
import Spinner from '../../common/Spinner';
import { isProActive } from '../../../Helpers';
const { __ } = wp.i18n;

const AccessControlTab = () => {
	const proActive = isProActive();

	const [formData, setFormData] = useState({
		meeting_visibility: 'public',
		visibility_roles: [],
		default_cohost_users: [],
		default_cohost_emails: [],
	});

	const [roleOptions, setRoleOptions] = useState([]);
	const [userOptions, setUserOptions] = useState([]);
	const [planSupported, setPlanSupported] = useState(null);
	const [planMessage, setPlanMessage] = useState('');
	const [isLoading, setIsLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);
	const [isCheckingPlan, setIsCheckingPlan] = useState(false);
	const [saveButtonText, setSaveButtonText] = useState(__('Save Changes', 'goodmeet'));
	const [saveButtonClass, setSaveButtonClass] = useState('');

	const visibilityOptions = [
		{ value: 'public', label: __('Public', 'goodmeet') },
		{ value: 'logged_in', label: __('Logged-in Users Only', 'goodmeet') },
		{ value: 'role_based', label: __('Role-Based Access', 'goodmeet') },
	];

	useEffect(() => {
		const bootstrap = async () => {
			setIsLoading(true);
			try {
				const requests = [
					wp.apiFetch({ path: 'goodmeet/v2/settings/access_control', method: 'GET' }),
					wp.apiFetch({ path: 'goodmeet/v2/settings/roles', method: 'GET' }),
					wp.apiFetch({ path: 'goodmeet/v2/settings/users', method: 'GET' }),
				];
				const [settingsResponse, rolesResponse, usersResponse] = await Promise.all(requests);

				if (Array.isArray(rolesResponse)) setRoleOptions(rolesResponse);
				if (Array.isArray(usersResponse)) setUserOptions(usersResponse);

				if (settingsResponse && typeof settingsResponse === 'object') {
					setFormData((prev) => ({
						meeting_visibility: settingsResponse.meeting_visibility || prev.meeting_visibility,
						visibility_roles: Array.isArray(settingsResponse.visibility_roles)
							? settingsResponse.visibility_roles
							: prev.visibility_roles,
						default_cohost_users: Array.isArray(settingsResponse.default_cohost_users)
							? settingsResponse.default_cohost_users
							: prev.default_cohost_users,
						default_cohost_emails: Array.isArray(settingsResponse.default_cohost_emails)
							? settingsResponse.default_cohost_emails
							: prev.default_cohost_emails,
					}));
				}
			} catch (error) {
				console.error('Host Settings bootstrap error:', error);
			} finally {
				setIsLoading(false);
			}
		};

		bootstrap();
	}, []);

	const handleChange = (name, value) => {
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		if (!proActive) return;

		setIsSaving(true);
		try {
			const response = await wp.apiFetch({
				path: 'goodmeet/v2/settings/access_control',
				method: 'POST',
				data: formData,
			});

			if (response && response.access_control_settings_saved) {
				toast.success(__('Host Settings saved.', 'goodmeet'));
				setSaveButtonText(__('Saved', 'goodmeet'));
				setSaveButtonClass('saved');
				setTimeout(() => {
					setSaveButtonText(__('Save Changes', 'goodmeet'));
					setSaveButtonClass('');
				}, 2000);
			} else {
				toast.error(__('Failed to save Host Settings.', 'goodmeet'));
			}
		} catch (error) {
			console.error('Host Settings save error:', error);
			toast.error(__('Failed to save Host Settings.', 'goodmeet'));
		} finally {
			setIsSaving(false);
		}
	};

	const handleCheckPlan = async () => {
		if (!proActive) return;
		setIsCheckingPlan(true);
		try {
			const response = await wp.apiFetch({
				path: 'goodmeet/v2/google/edition-check',
				method: 'POST',
			});
			if (response && typeof response === 'object') {
				setPlanSupported(!!response.supported);
				setPlanMessage(response.message || '');
			}
		} catch (error) {
			console.error('Plan check error:', error);
			toast.error(__('Failed to check plan support.', 'goodmeet'));
		} finally {
			setIsCheckingPlan(false);
		}
	};

	if (isLoading) {
		return <Spinner />;
	}

	return (
		<form onSubmit={handleSubmit} className="goodmeet-access-control">
			<div className="goodmeet-plan-notice">
				<p>
					<strong>{__('Co-host management requires a paid Google Workspace plan', 'goodmeet')}</strong>
					{': '}
					{__('Business Standard / Plus, Enterprise Standard / Plus, Education Standard / Plus, Workspace Individual, or Google One Premium 2TB+.', 'goodmeet')}
					{' '}
					{__('Business Starter, Enterprise Starter, and free @gmail.com accounts cannot use this feature. Visibility control still works on the WordPress side.', 'goodmeet')}
				</p>
				<button
					type="button"
					className="check-plan-btn"
					onClick={handleCheckPlan}
					disabled={!proActive || isCheckingPlan}
				>
					{isCheckingPlan ? __('Checking…', 'goodmeet') : __('Check Plan', 'goodmeet')}
				</button>
				{planSupported === true && (
					<span className="plan-ok">{planMessage || __('Co-host management supported on this account.', 'goodmeet')}</span>
				)}
				{planSupported === false && (
					<span className="plan-bad">{planMessage || __('Co-host management not supported on this Google account.', 'goodmeet')}</span>
				)}
			</div>

			<h3 className="section-heading">{__('Visibility', 'goodmeet')}</h3>

			<div className="goodmeet-col-lg-12">
				<MhSelect
					label={__('Meeting Visibility', 'goodmeet')}
					description={__('Control who can access the single meeting page.', 'goodmeet')}
					options={visibilityOptions}
					value={formData.meeting_visibility}
					onChange={(name, value) => handleChange(name, value)}
					name="meeting_visibility"
					disabled={!proActive}
					isLocked={!proActive}
				/>
			</div>

			{formData.meeting_visibility === 'role_based' && (
				<div className="goodmeet-col-lg-12">
					<MhMultiSelect
						label={__('Visibility Roles', 'goodmeet')}
						description={__('Choose which WordPress roles can access meeting pages when visibility is role-based.', 'goodmeet')}
						options={roleOptions}
						value={formData.visibility_roles}
						onChange={(name, value) => handleChange(name, value)}
						name="visibility_roles"
						placeholder={__('Select roles…', 'goodmeet')}
						disabled={!proActive}
						isLocked={!proActive}
					/>
				</div>
			)}

			<h3 className="section-heading">{__('Default Co-Hosts (Google Meet)', 'goodmeet')}</h3>

			<div className="goodmeet-col-lg-12">
				<MhMultiSelect
					label={__('Default Co-Host Users (WP)', 'goodmeet')}
					description={__('Pick existing WordPress users; their account email is added as Google Meet co-host on every new meeting.', 'goodmeet')}
					options={userOptions}
					value={formData.default_cohost_users}
					onChange={(name, value) => handleChange(name, value)}
					name="default_cohost_users"
					placeholder={__('Select users…', 'goodmeet')}
					disabled={!proActive}
					isLocked={!proActive}
				/>
			</div>

			<div className="goodmeet-col-lg-12">
				<MhCreatableSelect
					label={__('Default Co-Host Emails', 'goodmeet')}
					description={__('Add external emails (any Google account). Up to 25 total co-hosts per meeting.', 'goodmeet')}
					value={formData.default_cohost_emails}
					onChange={(name, value) => handleChange(name, value)}
					name="default_cohost_emails"
					placeholder={__('Type an email and press Enter…', 'goodmeet')}
					disabled={!proActive}
					isLocked={!proActive}
				/>
			</div>

			<div className="goodmeet-save-actions">
				<button
					type="submit"
					className={`setting-save-button ${saveButtonClass}`}
					disabled={isSaving || !proActive}
				>
					{isSaving ? __('Saving...', 'goodmeet') : saveButtonText}
				</button>
			</div>
		</form>
	);
};

export default AccessControlTab;
