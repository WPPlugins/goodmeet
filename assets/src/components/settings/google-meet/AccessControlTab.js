import React, { useEffect, useId, useState } from 'react';
import { toast } from 'react-toastify';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';
import MhSettingsGroup from '../../common/MhSettingsGroup';
import MhSaveBar from '../../common/MhSaveBar';
import Spinner from '../../common/Spinner';
import Segmented from '../../dashboard/form/kit/Segmented';
import selectStyles from '../../dashboard/form/kit/selectStyles';
import { R_CONTROL, MOTION_COLORS, RING } from '../../common/tokens';
import { useGoodmeetAdmin } from '../../../App/GoodmeetAdminContext';
import { isProActive } from '../../../Helpers';
const { __ } = wp.i18n;

/*
 * Host Settings.
 *
 * Rebuilt after a UX audit of the first port, which read as a pile of
 * warnings and locks rather than a settings screen:
 *
 *   One Pro message, not three. Every control here is Pro, so the free view
 *   opens with a single brand-tinted card and one "Upgrade to unlock" button.
 *   The per-row PRO badges went: three identical calls to action on four
 *   rows is noise, and they sat right of one control and under the others.
 *
 *   One disabled look. The visibility select rendered white (enabled-looking)
 *   while the co-host inputs rendered grey. Locked rows now share one
 *   treatment, and clicking any of them opens the upgrade dialog.
 *
 *   The Workspace requirement moved to where it applies. It was an amber
 *   warning at the top of the page, above a group it has nothing to do with,
 *   with a "Check my plan" button that was dead for free users. It is now a
 *   neutral note inside Default co-hosts, and the check appears only when it
 *   can run.
 *
 *   Three short choices are a segmented control, like the rest of Settings,
 *   instead of a dropdown that hides them. The stored values are unchanged.
 *
 *   One control width. The multi-selects use the wizard's select styles and
 *   the row's shared --gmt-control-w, so all four controls start and end on
 *   the same lines.
 *
 * NO <form> HERE. The platform screen wraps every tab in one form; a second
 * form nested inside it reloaded the page on save. This tab saves through
 * MhSaveBar's `onSave` to its own endpoint, settings/access_control.
 */

const WIDTH = { container: ( base ) => ( { ...base, width: 'var(--gmt-control-w, 340px)', maxWidth: '100%' } ) };
const SELECT_STYLES = { ...selectStyles(), ...WIDTH };

const Icon = ( { d, size = 16 } ) => (
	<svg width={ size } height={ size } viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
		{ d }
	</svg>
);

const LOCK = (
	<>
		<rect x="4" y="11" width="16" height="10" rx="2" />
		<path d="M8 11V7a4 4 0 0 1 8 0v4" />
	</>
);

const INFO = (
	<>
		<circle cx="12" cy="12" r="9" />
		<path d="M12 11v5" />
		<path d="M12 8h.01" />
	</>
);

/**
 * One settings row: label and hint on the left, control on the right.
 *
 * Uses the same `.gmt-form-group` grid as every other Settings row, so the
 * label column, control column and hover band all line up with Configuration.
 */
function Row( { label, hint, locked, onLockedClick, children } ) {
	const id = useId();

	return (
		<div
			className={ `gmt-form-group${ locked ? ' is-locked' : '' }` }
			onClick={ locked ? onLockedClick : undefined }
		>
			<label id={ `${ id }-label` } htmlFor={ id }>
				{ label }
				{ hint && <small className="description">{ hint }</small> }
			</label>

			<div className="input-wrapper">
				{ /* Utilities compile as `.gmt-tw .gmt-*`, so the element carrying
				   gmt-tw cannot style itself: the locked treatment goes one in. */ }
				<span className="gmt-tw gmt-block">
					<span className={ `gmt-block${ locked ? ' gmt-opacity-60 gmt-pointer-events-none' : '' }` }>
						{ children( id, `${ id }-label` ) }
					</span>
				</span>
			</div>
		</div>
	);
}

const AccessControlTab = () => {
	const proActive = isProActive();
	const locked = ! proActive;
	const { openProModal } = useGoodmeetAdmin();

	const [ formData, setFormData ] = useState( {
		meeting_visibility: 'public',
		visibility_roles: [],
		default_cohost_users: [],
		default_cohost_emails: [],
	} );

	const [ roleOptions, setRoleOptions ] = useState( [] );
	const [ userOptions, setUserOptions ] = useState( [] );
	const [ planSupported, setPlanSupported ] = useState( null );
	const [ planMessage, setPlanMessage ] = useState( '' );
	const [ isLoading, setIsLoading ] = useState( true );
	const [ isSaving, setIsSaving ] = useState( false );
	const [ isCheckingPlan, setIsCheckingPlan ] = useState( false );
	/* Bumped only when a save lands, so the bar confirms once and stands down. */
	const [ savedAt, setSavedAt ] = useState( 0 );

	/* Short labels so the three fit a segmented control. Values unchanged. */
	const visibilityOptions = [
		{ value: 'public', label: __( 'Everyone', 'goodmeet' ) },
		{ value: 'logged_in', label: __( 'Logged in', 'goodmeet' ) },
		{ value: 'role_based', label: __( 'By role', 'goodmeet' ) },
	];

	useEffect( () => {
		const bootstrap = async () => {
			setIsLoading( true );
			try {
				const [ settingsResponse, rolesResponse, usersResponse ] = await Promise.all( [
					wp.apiFetch( { path: 'goodmeet/v2/settings/access_control', method: 'GET' } ),
					wp.apiFetch( { path: 'goodmeet/v2/settings/roles', method: 'GET' } ),
					wp.apiFetch( { path: 'goodmeet/v2/settings/users', method: 'GET' } ),
				] );

				if ( Array.isArray( rolesResponse ) ) setRoleOptions( rolesResponse );
				if ( Array.isArray( usersResponse ) ) setUserOptions( usersResponse );

				if ( settingsResponse && 'object' === typeof settingsResponse ) {
					setFormData( ( prev ) => ( {
						meeting_visibility: settingsResponse.meeting_visibility || prev.meeting_visibility,
						visibility_roles: Array.isArray( settingsResponse.visibility_roles )
							? settingsResponse.visibility_roles
							: prev.visibility_roles,
						default_cohost_users: Array.isArray( settingsResponse.default_cohost_users )
							? settingsResponse.default_cohost_users
							: prev.default_cohost_users,
						default_cohost_emails: Array.isArray( settingsResponse.default_cohost_emails )
							? settingsResponse.default_cohost_emails
							: prev.default_cohost_emails,
					} ) );
				}
			} catch ( error ) {
				console.error( 'Host Settings bootstrap error:', error );
			} finally {
				setIsLoading( false );
			}
		};

		bootstrap();
	}, [] );

	const handleChange = ( name, value ) => {
		setFormData( ( prev ) => ( { ...prev, [ name ]: value } ) );
	};

	/**
	 * Persist the four settings. Returns false so the bar leaves the
	 * confirmation to `savedAt`, which only moves on success.
	 *
	 * @return {Promise<boolean>} Always false.
	 */
	const handleSave = async () => {
		if ( ! proActive ) return false;

		setIsSaving( true );
		try {
			const response = await wp.apiFetch( {
				path: 'goodmeet/v2/settings/access_control',
				method: 'POST',
				data: formData,
			} );

			if ( response && response.access_control_settings_saved ) {
				setSavedAt( Date.now() );
				toast.success( __( 'Host Settings saved.', 'goodmeet' ) );
			} else {
				toast.error( __( 'Failed to save Host Settings.', 'goodmeet' ) );
			}
		} catch ( error ) {
			console.error( 'Host Settings save error:', error );
			toast.error( __( 'Failed to save Host Settings.', 'goodmeet' ) );
		} finally {
			setIsSaving( false );
		}

		return false;
	};

	const handleCheckPlan = async () => {
		if ( ! proActive ) return;
		setIsCheckingPlan( true );
		try {
			const response = await wp.apiFetch( {
				path: 'goodmeet/v2/google/edition-check',
				method: 'POST',
			} );
			if ( response && 'object' === typeof response ) {
				setPlanSupported( !! response.supported );
				setPlanMessage( response.message || '' );
			}
		} catch ( error ) {
			console.error( 'Plan check error:', error );
			toast.error( __( 'Failed to check plan support.', 'goodmeet' ) );
		} finally {
			setIsCheckingPlan( false );
		}
	};

	if ( isLoading ) {
		return <Spinner />;
	}

	const selectedUsers = userOptions.filter( ( o ) =>
		( formData.default_cohost_users || [] ).map( String ).includes( String( o.value ) )
	);
	const selectedRoles = roleOptions.filter( ( o ) => ( formData.visibility_roles || [] ).includes( o.value ) );

	return (
		<div className="goodmeet-access-control">
			{ locked && (
				<div className="gmt-tw">
					<div className={ `gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-4 gmt-mb-5 gmt-p-4 ${ R_CONTROL } gmt-bg-[#EEF4FE] gmt-shadow-[inset_0_0_0_1px_#C7DCFD]` }>
						<span className="gmt-grid gmt-place-items-center gmt-flex-none gmt-w-10 gmt-h-10 gmt-rounded-[10px] gmt-bg-white gmt-text-[#0A52D0] gmt-shadow-[inset_0_0_0_1px_#C7DCFD]">
							<Icon d={ LOCK } size={ 18 } />
						</span>
						<div className="gmt-min-w-[200px] gmt-flex-1">
							<p className="gmt-m-0 gmt-text-[14px] gmt-font-semibold gmt-text-slate-900">
								{ __( 'Host Settings are part of GoodMeet Pro', 'goodmeet' ) }
							</p>
							<p className="gmt-m-0 gmt-mt-0.5 gmt-text-[13px] gmt-leading-5 gmt-text-slate-600">
								{ __( 'Choose who can open meeting pages, and who co-hosts every meeting you create.', 'goodmeet' ) }
							</p>
						</div>
						<button
							type="button"
							onClick={ openProModal }
							className={ `gmt-inline-flex gmt-items-center gmt-gap-2 gmt-h-10 gmt-px-4 ${ R_CONTROL } gmt-border-0 gmt-bg-brand hover:gmt-bg-brand-hover gmt-text-white gmt-text-[13.5px] gmt-font-semibold gmt-cursor-pointer ${ MOTION_COLORS } ${ RING }` }
						>
							<Icon d={ LOCK } size={ 14 } />
							{ __( 'Upgrade to unlock', 'goodmeet' ) }
						</button>
					</div>
				</div>
			) }

			<MhSettingsGroup
				title={ __( 'Page access', 'goodmeet' ) }
				summary={ __( 'Who can open a meeting\'s page. Each meeting can override this.', 'goodmeet' ) }
			>
				<Row
					label={ __( 'Default access', 'goodmeet' ) }
					hint={ __( 'Everyone, signed-in users only, or chosen roles.', 'goodmeet' ) }
					locked={ locked }
					onLockedClick={ openProModal }
				>
					{ ( id, labelId ) => (
						<Segmented
							name="meeting_visibility"
							labelledBy={ labelId }
							value={ formData.meeting_visibility }
							onChange={ ( next ) => handleChange( 'meeting_visibility', String( next ) ) }
							options={ visibilityOptions }
							disabled={ locked }
						/>
					) }
				</Row>

				{ 'role_based' === formData.meeting_visibility && (
					<Row
						label={ __( 'Allowed roles', 'goodmeet' ) }
						hint={ __( 'Only these roles can open meeting pages.', 'goodmeet' ) }
						locked={ locked }
						onLockedClick={ openProModal }
					>
						{ ( id ) => (
							<Select
								inputId={ id }
								isMulti
								isDisabled={ locked }
								options={ roleOptions }
								value={ selectedRoles }
								onChange={ ( picked ) => handleChange( 'visibility_roles', ( picked || [] ).map( ( o ) => o.value ) ) }
								classNamePrefix="gmt-rs"
								menuPortalTarget={ document.body }
								placeholder={ __( 'Select roles', 'goodmeet' ) }
								styles={ SELECT_STYLES }
							/>
						) }
					</Row>
				) }
			</MhSettingsGroup>

			<MhSettingsGroup
				title={ __( 'Default co-hosts', 'goodmeet' ) }
				summary={ __( 'Added as Google Meet co-hosts on every new meeting.', 'goodmeet' ) }
			>
				{ /*
				  * The plan requirement, where it applies: inside the one group it
				  * is about, as information rather than a warning, since nothing
				  * has gone wrong. The check runs only where it can.
				  */ }
				<div className="gmt-tw">
					<div className="gmt-flex gmt-flex-wrap gmt-items-start gmt-gap-x-3 gmt-gap-y-2 gmt-mx-[18px] gmt-my-2 gmt-px-3.5 gmt-py-3 gmt-rounded-[10px] gmt-bg-slate-50 gmt-shadow-[inset_0_0_0_1px_rgba(15,23,42,0.06)]">
						<span className="gmt-flex-none gmt-mt-px gmt-text-slate-500"><Icon d={ INFO } /></span>
						<p className="gmt-m-0 gmt-flex-1 gmt-min-w-[240px] gmt-text-[13px] gmt-leading-5 gmt-text-slate-600">
							{ __( 'Co-hosts need a paid Google Workspace plan: Business, Enterprise or Education Standard or Plus, Workspace Individual, or Google One Premium 2 TB and up. Free @gmail.com and Starter accounts cannot add co-hosts.', 'goodmeet' ) }
						</p>

						{ proActive && (
							<button
								type="button"
								onClick={ handleCheckPlan }
								disabled={ isCheckingPlan }
								className={ `gmt-inline-flex gmt-items-center gmt-h-8 gmt-px-3 ${ R_CONTROL } gmt-border-0 gmt-bg-white gmt-text-[13px] gmt-font-semibold gmt-text-[#0A52D0] gmt-cursor-pointer gmt-shadow-[inset_0_0_0_1px_rgba(15,23,42,0.12)] hover:gmt-bg-slate-50 disabled:gmt-opacity-60 ${ MOTION_COLORS } ${ RING }` }
							>
								{ isCheckingPlan ? __( 'Checking…', 'goodmeet' ) : __( 'Check my plan', 'goodmeet' ) }
							</button>
						) }

						{ null !== planSupported && (
							<p
								role="status"
								className={ `gmt-basis-full gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-m-0 gmt-text-[12.5px] gmt-font-medium ${ planSupported ? 'gmt-text-[#067647]' : 'gmt-text-[#B42318]' }` }
							>
								<span aria-hidden="true">{ planSupported ? '✓' : '✕' }</span>
								{ planMessage || ( planSupported
									? __( 'This account supports co-hosts.', 'goodmeet' )
									: __( 'This Google account cannot add co-hosts.', 'goodmeet' ) ) }
							</p>
						) }
					</div>
				</div>

				<Row
					label={ __( 'Co-host users', 'goodmeet' ) }
					hint={ __( 'WordPress users, added by their account email.', 'goodmeet' ) }
					locked={ locked }
					onLockedClick={ openProModal }
				>
					{ ( id ) => (
						<Select
							inputId={ id }
							isMulti
							isDisabled={ locked }
							options={ userOptions }
							value={ selectedUsers }
							onChange={ ( picked ) => handleChange( 'default_cohost_users', ( picked || [] ).map( ( o ) => o.value ) ) }
							classNamePrefix="gmt-rs"
							menuPortalTarget={ document.body }
							placeholder={ __( 'Select users', 'goodmeet' ) }
							styles={ SELECT_STYLES }
						/>
					) }
				</Row>

				<Row
					label={ __( 'Co-host emails', 'goodmeet' ) }
					hint={ __( 'Any Google account. Up to 25 co-hosts in total.', 'goodmeet' ) }
					locked={ locked }
					onLockedClick={ openProModal }
				>
					{ ( id ) => (
						<CreatableSelect
							inputId={ id }
							isMulti
							isDisabled={ locked }
							value={ ( formData.default_cohost_emails || [] ).map( ( e ) => ( { value: e, label: e } ) ) }
							onChange={ ( picked ) => handleChange( 'default_cohost_emails', ( picked || [] ).map( ( o ) => o.value ) ) }
							classNamePrefix="gmt-rs"
							menuPortalTarget={ document.body }
							placeholder={ __( 'Type an email and press Enter', 'goodmeet' ) }
							noOptionsMessage={ () => __( 'Type an email address', 'goodmeet' ) }
							styles={ SELECT_STYLES }
						/>
					) }
				</Row>
			</MhSettingsGroup>

			<MhSaveBar
				formData={ formData }
				isSaving={ isSaving }
				isLoading={ isLoading }
				savedAt={ savedAt }
				onDiscard={ ( baseline ) => setFormData( baseline ) }
				onSave={ handleSave }
			/>
		</div>
	);
};

export default AccessControlTab;
