import { useEffect, useState } from 'react';
import { isProActive } from '../../../../Helpers';

/**
 * GoodMeet's co-host and visibility plumbing, shared by Create and Edit.
 *
 * Both forms used to carry their own copy of the three lookups and of the sync
 * below. The logic is unchanged from those copies; it moved here so the two
 * forms cannot drift, which is how MeetingHub's forms ended up needing the
 * clean-up this revamp ports.
 *
 * @param {Object}   formData    Live form state.
 * @param {Function} setFormData State setter for the same form.
 * @return {{ roleOptions: Array, userOptions: Array }} Option lists for the rows.
 */
export default function useGoodmeetAccess( formData, setFormData ) {
	const [ roleOptions, setRoleOptions ] = useState( [] );
	const [ userOptions, setUserOptions ] = useState( [] );
	const [ globalCohostDefaults, setGlobalCohostDefaults ] = useState( { user_ids: [], emails: [] } );

	useEffect( () => {
		/*
		 * Site users and the site's default co-hosts are admin-only lookups, so a
		 * marketplace vendor or an LMS instructor is not sent for them: they came back 403 on every
		 * wizard load. allSettled keeps one refusal from discarding the rest -
		 * with Promise.all the roles, which a vendor may read, were lost too.
		 */
		const data = window.goodmeetMeetingsData || {};
		// can_manage is false for vendors and instructors; older payloads lack it.
		const isVendor = !! data.is_vendor || ( 'can_manage' in data && ! data.can_manage );
		const get = ( path ) => wp.apiFetch( { path, method: 'GET' } );
		const fetchLookups = async () => {
			try {
				const results = await Promise.allSettled( [
					get( 'goodmeet/v2/settings/roles' ),
					isVendor ? Promise.resolve( [] ) : get( 'goodmeet/v2/settings/users' ),
					// Default co-hosts come with GoodMeet Pro, which serves this route.
					isVendor || ! isProActive() ? Promise.resolve( null ) : get( 'goodmeet/v2/settings/global_cohost_defaults' ),
				] );
				const [ roles, users, defaults ] = results.map( ( r ) => ( 'fulfilled' === r.status ? r.value : null ) );
				if ( Array.isArray( roles ) ) setRoleOptions( roles );
				if ( Array.isArray( users ) ) setUserOptions( users );
				if ( defaults && typeof defaults === 'object' ) {
					setGlobalCohostDefaults( {
						user_ids: Array.isArray( defaults.user_ids ) ? defaults.user_ids : [],
						emails: Array.isArray( defaults.emails ) ? defaults.emails : [],
					} );
				}
			} catch ( error ) {
				console.error( 'Roles/Users/Defaults fetch error:', error );
			}
		};
		fetchLookups();
	}, [] );

	/*
	 * Keep the custom lists in step with the mode:
	 *  - custom_extra: merge the global defaults into the custom lists (deduped).
	 *  - custom_only:  strip the global entries so only extras remain.
	 */
	useEffect( () => {
		const globalUserIds = ( globalCohostDefaults.user_ids || [] ).map( ( v ) => parseInt( v, 10 ) ).filter( Boolean );
		const globalEmails = ( globalCohostDefaults.emails || [] ).map( ( e ) => String( e ).toLowerCase() );

		if ( formData.cohost_mode === 'custom_extra' ) {
			const currentUsers = ( formData.cohost_users_custom || [] ).map( ( v ) => parseInt( v, 10 ) ).filter( Boolean );
			const currentEmails = ( formData.cohost_emails_custom || [] ).map( ( e ) => String( e ).toLowerCase() );
			const mergedUsers = Array.from( new Set( [ ...globalUserIds, ...currentUsers ] ) );
			const mergedEmails = Array.from( new Set( [ ...globalEmails, ...currentEmails ] ) );
			if ( mergedUsers.length !== currentUsers.length || mergedEmails.length !== currentEmails.length ) {
				setFormData( ( prev ) => ( {
					...prev,
					cohost_users_custom: mergedUsers,
					cohost_emails_custom: mergedEmails,
				} ) );
			}
			return;
		}

		if ( formData.cohost_mode === 'custom_only' ) {
			const globalUserSet = new Set( globalUserIds );
			const globalEmailSet = new Set( globalEmails );
			const filteredUsers = ( formData.cohost_users_custom || [] )
				.map( ( v ) => parseInt( v, 10 ) )
				.filter( ( v ) => v && ! globalUserSet.has( v ) );
			const filteredEmails = ( formData.cohost_emails_custom || [] )
				.filter( ( e ) => ! globalEmailSet.has( String( e ).toLowerCase() ) );
			if ( filteredUsers.length !== ( formData.cohost_users_custom || [] ).length ||
				filteredEmails.length !== ( formData.cohost_emails_custom || [] ).length ) {
				setFormData( ( prev ) => ( {
					...prev,
					cohost_users_custom: filteredUsers,
					cohost_emails_custom: filteredEmails,
				} ) );
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ formData.cohost_mode, globalCohostDefaults ] );

	return { roleOptions, userOptions };
}
