import React, { useState, useEffect } from 'react';
import '../scss/dashboard/_addon.scss';
import SettingIcons from '../components/settings/SettingIcons';
import { toast } from 'react-toastify';
import MhubToaster from '../components/common/MhubToaster';
import Spinner from "../components/common/Spinner";
import { isProActive } from '../Helpers';
import { useGoodmeetAdmin } from './GoodmeetAdminContext';
import { langString, proButtonLabel } from '../Helpers';
import PageHeader from '../components/common/PageHeader';
import LockIcon from '../components/common/LockIcon';
import RequestIntegrationCard from '../components/settings/RequestIntegrationCard';
import { ClassroomMark } from '../components/classroom/ui';

const { __ } = wp.i18n;

const config = ( typeof window !== 'undefined' && window.goodmeetMeetingsData ) || {};

/*
 * Which third-party plugins are present on this site, from PHP.
 *
 * The pro loader gates every integration on BOTH the saved flag and
 * `is_plugin_active()`. Without this map the screen only knew the first half,
 * so a user with no Tutor LMS installed could flip the Tutor toggle, see it
 * turn green, read "Settings updated successfully" and get nothing at all.
 */
const hostPlugins = config.host_plugins || {};

/*
 * Vendor marks that ship as files rather than inline SVG components.
 *
 * They are each the vendor's own official mark, taken from the vendor's own
 * site or their WordPress.org listing, and squared so they sit centred in the
 * same tile the inline logos use:
 *
 *   dokan          dokan.co, brand mark lifted out of the full logo
 *   wcfm           wclovers.com favicon
 *   multivendorx   multivendorx.com site icon
 *   elementor      elementor.com logo, mark only, in the brand's #92003B
 *   block-editor   the WordPress mark, since the card is core, not a plugin
 *   classic-editor the plugin's own WordPress.org icon
 *
 * Drawn substitutes were the previous pass and were the wrong call: a made-up
 * glyph in the same tile as a real WooCommerce logo reads as a logo, so it
 * quietly tells the reader something false about what they are looking at.
 */
const assetsPath = config.assets_path || '';

function brandMark( file ) {
	return (
		<img
			src={ `${ assetsPath }/img/integrations/${ file }` }
			/* The card title names the product; the mark repeating it is noise to a screen reader. */
			alt=""
			aria-hidden="true"
			width="30"
			height="30"
		/>
	);
}

/*
 * GoodMeet's integrations, grouped the way MeetingHub groups its own.
 *
 * Only keys GoodMeet stores and GoodMeet Pro reads are here.
 *
 * `store: 'addon'` marks a card whose flag lives in goodmeet_addons_settings
 * rather than goodmeet_integration_settings. No card uses it today; it is
 * kept for switches that belong to that option.
 */
const GROUPS = [
	{
		key: 'ecommerce',
		title: 'group_ecommerce',
		description: 'group_ecommerce_desc',
		items: [
			{ key: 'woocommerce', title: 'woocommerce', description: 'woocommerce_sell_msg', pro: true, host: 'woocommerce', hostName: 'WooCommerce', icon: SettingIcons.woocommerce },
			{ key: 'woocommerce_booking', title: 'woocommerce_booking', description: 'booking_auto_meeting', pro: true, host: 'woocommerce_booking', hostName: 'WooCommerce Bookings', icon: SettingIcons.woo_booking },
		],
	},
	{
		key: 'marketplaces',
		title: 'group_marketplaces',
		description: 'group_marketplaces_desc',
		items: [
			/* A switch each. They replaced one Multivendor switch for all three;
			   a marketplace never saved here inherits that switch's value. */
			{ key: 'dokan', title: 'dokan', description: 'dokan_desc', pro: true, host: 'dokan', hostName: 'Dokan', icon: brandMark( 'dokan.svg' ) },
			{ key: 'wcfm', title: 'wcfm', aliases: [ 'WCFM' ], description: 'wcfm_desc', pro: true, host: 'wcfm', hostName: 'WCFM Marketplace', icon: brandMark( 'wcfm.png' ) },
			{ key: 'multivendorx', title: 'multivendorx', description: 'multivendorx_desc', pro: true, host: 'multivendorx', hostName: 'MultiVendorX', icon: brandMark( 'multivendorx.png' ) },
		],
	},
	{
		key: 'learning',
		title: 'group_learning',
		description: 'group_learning_desc',
		items: [
			{ key: 'tutor_lms', title: 'tutor_lms', description: 'tutor_lms_msg', pro: true, host: 'tutor_lms', hostName: 'Tutor LMS', icon: SettingIcons.tutor_lms },
			{ key: 'academy_lms', title: 'academy_lms', description: 'academy_lms_msg', pro: true, host: 'academy_lms', hostName: 'Academy LMS', icon: SettingIcons.academy },
			{ key: 'learnpress_lms', title: 'learnpress', description: 'learnpress_msg', pro: true, host: 'learnpress_lms', hostName: 'LearnPress', icon: <i className="dashicons-before dashicons-welcome-learn-more"></i> },
			{ key: 'lifterlms_lms', title: 'lifterlms', description: 'lifterlms_msg', pro: true, host: 'lifterlms_lms', hostName: 'LifterLMS', icon: SettingIcons.lifterlms },
			/*
			 * Not a stored integration flag. Classroom has its own switch and its
			 * own free route, so `own: 'classroom'` keeps it out of the generic
			 * integration save below. Free: posting meetings to a class is in
			 * GoodMeet itself; GoodMeet Pro only adds to it.
			 */
			{ key: 'google_classroom', label: __( 'Google Classroom', 'goodmeet' ), aliases: [ 'Classroom' ], text: __( 'Post meetings to your Google Classroom classes, with the time and join link, and keep the post up to date.', 'goodmeet' ), own: 'classroom', host: null, icon: <span className="gmt-inline-flex gmt-text-[#188038]"><ClassroomMark size={ 28 } /></span> },
		],
	},
	{
		key: 'meeting_page',
		title: 'group_calendars',
		description: 'group_meeting_page_desc',
		items: [
			{ key: 'google_calendar', title: 'add_to_calendar', description: 'add_to_calendar_desc', pro: true, host: null, icon: SettingIcons.google_clender },
		],
	},
	{
		/* Reported, not switched: these work wherever the editor is present. The
		   Classic Editor button is GoodMeet Pro's, so it is not claimed here. */
		key: 'page_builders',
		title: 'group_page_builders',
		description: 'group_page_builders_desc',
		layout: 'status',
		items: [
			{ key: 'gutenberg', title: 'gutenberg', aliases: [ 'Gutenberg' ], description: 'gutenberg_desc', host: null, alwaysOn: true, icon: brandMark( 'block-editor.svg' ) },
			{ key: 'elementor', title: 'elementor', description: 'elementor_desc', host: 'elementor', icon: brandMark( 'elementor.svg' ) },
		],
	},
];

/* Every item that owns a saved flag, flattened for the fetch and save calls. */
const TOGGLEABLE = GROUPS.filter( ( group ) => 'status' !== group.layout ).flatMap( ( group ) => group.items ).filter( ( item ) => ! item.own );

/* A card's printed name and line. Cards added after the strings bag carry their own. */
const titleOf = ( item ) => item.label || langString( item.title ) || '';
const textOf = ( item ) => item.text || langString( item.description ) || '';

/*
 * Which of the four states a card is in.
 *
 * Order matters. Locked is resolved before needs-plugin on purpose: telling a
 * free user to go and install WooCommerce, for an integration that would not be
 * theirs to use once they had, sends them down a path that ends in nothing.
 */
function resolveState( item, isActive ) {
	if ( item.pro && ! isProActive() ) {
		return 'locked';
	}

	if ( item.host && ! hostPlugins[ item.host ] ) {
		return 'needs-plugin';
	}

	return isActive ? 'active' : 'inactive';
}

function installUrl( hostName ) {
	const base = config.plugin_install_url || '';

	return `${ base }?s=${ encodeURIComponent( hostName ) }&tab=search&type=term`;
}

const IntegrationApp = () => {
	const [ settings, setSettings ] = useState( {} );
	const [ addonSettings, setAddonSettings ] = useState( {} );
	const [ loadingKeys, setLoadingKeys ] = useState( [] );
	const [ loading, setLoading ] = useState( true );
	const [ query, setQuery ] = useState( '' );
	const [ category, setCategory ] = useState( 'all' );
	const { openProModal } = useGoodmeetAdmin();

	/*
	 * Google Classroom's switch, from its own free route. Null until it
	 * answers; the card shows its switch once it does.
	 */
	const [ classroom, setClassroom ] = useState( null );
	const [ classroomBusy, setClassroomBusy ] = useState( false );

	useEffect( () => {
		if ( ! config.can_manage ) {
			return;
		}

		wp.apiFetch( { path: '/goodmeet/v2/classroom/status' } )
			.then( setClassroom )
			.catch( () => setClassroom( null ) );
	}, [] );

	const toggleClassroom = async () => {
		if ( ! classroom || classroomBusy ) {
			return;
		}

		setClassroomBusy( true );

		try {
			const next = await wp.apiFetch( {
				path: '/goodmeet/v2/classroom/settings',
				method: 'POST',
				data: { enabled: ! classroom.enabled },
			} );

			setClassroom( next );
			toast.success( next.enabled
				? __( 'Google Classroom is on.', 'goodmeet' )
				: __( 'Google Classroom is off. Existing class posts stay in Classroom.', 'goodmeet' ) );
		} catch ( error ) {
			toast.error( error && error.message ? error.message : langString( 'settings_failed_update' ) );
		} finally {
			setClassroomBusy( false );
		}
	};

	/*
	 * Filter on the rendered name, not the key. `learnpress_lms` is what the
	 * option is called; "LearnPress" is what the reader typed. Groups whose
	 * every item is filtered out drop away with their heading, so the page
	 * never shows a section title above nothing.
	 *
	 * `aliases` covers the names we do not print. A card can only carry one
	 * title, and the accurate one is not always the one people type.
	 */
	const term = query.trim().toLowerCase();
	const matches = ( item ) =>
		[ titleOf( item ), ...( item.aliases || [] ) ].some( ( name ) =>
			String( name || '' ).toLowerCase().includes( term )
		);

	const searchedGroups = ! term
		? GROUPS
		: GROUPS
			.map( ( group ) => ( {
				...group,
				items: group.items.filter( matches ),
			} ) )
			.filter( ( group ) => group.items.length > 0 );

	/*
	 * The two filters compose, and the order matters: search runs first, the
	 * category narrows what it found. Counts are therefore counts of what a
	 * click would actually show, not standing totals - a sidebar that still
	 * says "Learning 4" while the search has left one match is lying about
	 * where things are, which is the one job a sidebar has.
	 */
	const counts = searchedGroups.reduce(
		( carry, group ) => ( { ...carry, [ group.key ]: group.items.length } ),
		{}
	);

	const totalCount = searchedGroups.reduce( ( sum, group ) => sum + group.items.length, 0 );

	/*
	 * Every category is listed whether or not it has matches, and empty ones
	 * are disabled rather than dropped. A list that reorders and shrinks as you
	 * type is a moving target: you lose the map of what the plugin supports at
	 * exactly the moment you are looking for something in it.
	 */
	const categories = [
		{ key: 'all', label: langString( 'all' ), count: totalCount },
		...GROUPS.map( ( group ) => ( {
			key: group.key,
			label: langString( group.title ),
			count: counts[ group.key ] || 0,
		} ) ),
	];

	const visibleGroups = 'all' === category
		? searchedGroups
		: searchedGroups.filter( ( group ) => group.key === category );

	useEffect( () => {
		/*
		 * The settings routes come with GoodMeet Pro. Without it every card is
		 * locked and there is nothing to read.
		 */
		if ( ! isProActive() ) {
			setLoading( false );
			return;
		}

		const fetchSettings = async () => {
			try {
				const [ response, addons ] = await Promise.all( [
					wp.apiFetch( { path: '/goodmeet/v2/settings/integration', method: 'GET' } ),
					wp.apiFetch( { path: '/goodmeet/v2/settings/addon', method: 'GET' } ),
				] );

				if ( response ) {
					setSettings( response );
				}

				if ( addons ) {
					setAddonSettings( addons );
				}
			} catch ( error ) {
				toast.error( langString( 'error_fetching_data' ) );
			} finally {
				setLoading( false );
			}
		};

		fetchSettings();
	}, [] );

	const isActive = ( key ) => {
		const item = TOGGLEABLE.find( ( candidate ) => candidate.key === key );

		if ( item && item.pro && ! isProActive() ) {
			return false;
		}

		return Boolean( ( item && 'addon' === item.store ? addonSettings : settings )[ key ] );
	};

	const handleToggle = async ( item ) => {
		if ( loadingKeys.includes( item.key ) ) {
			return;
		}

		const isAddon = 'addon' === item.store;
		const current = isAddon ? addonSettings : settings;
		const setCurrent = isAddon ? setAddonSettings : setSettings;
		const next = { ...current, [ item.key ]: ! isActive( item.key ) };

		setCurrent( next );
		setLoadingKeys( ( keys ) => [ ...keys, item.key ] );

		try {
			/* The addon handler merges, so only this card's key is posted. */
			const response = await wp.apiFetch(
				isAddon
					? {
						path: '/goodmeet/v2/settings/addon',
						method: 'POST',
						data: { goodmeet_addons_settings: { [ item.key ]: next[ item.key ] } },
					}
					: {
						path: '/goodmeet/v2/settings/integration',
						method: 'POST',
						data: { goodmeet_integration_settings: next },
					}
			);

			if ( ! response || ! response[ isAddon ? 'addon_settings_saved' : 'integration_settings_saved' ] ) {
				throw new Error( langString( 'settings_failed_save' ) );
			}

			toast.success( langString( 'settings_updated' ) );
		} catch ( error ) {
			// Put the switch back where the reader left it, then say so.
			setCurrent( current );
			toast.error( langString( 'settings_failed_update' ) );
		} finally {
			setLoadingKeys( ( keys ) => keys.filter( ( key ) => key !== item.key ) );
		}
	};

	if ( loading ) {
		return <Spinner />;
	}

	/*
	 * The footer of a card that reports rather than switches. Colour and word
	 * both carry the answer: a reader who cannot separate the green dot from the
	 * grey one still reads "Not installed".
	 */
	const renderStatus = ( item ) => {
		const present = item.alwaysOn || Boolean( hostPlugins[ item.host ] );

		return (
			<span className={ `gmt-state ${ present ? 'gmt-state--on' : 'gmt-state--off' }` }>
				{ item.alwaysOn
					? langString( 'state_always_on' )
					: langString( present ? 'state_detected' : 'state_not_detected' ) }
			</span>
		);
	};

	/* Classroom's own switch: same look as the others, its own route. */
	const renderClassroomFooter = () => {
		if ( ! classroom ) {
			return <span className="gmt-toggle-text">{ langString( 'loading' ) || __( 'Loading…', 'goodmeet' ) }</span>;
		}

		const on = !! classroom.enabled;

		return (
			<>
				<span className="gmt-toggle-text">
					{ on ? langString( 'state_active' ) : langString( 'state_inactive' ) }
				</span>
				<div
					className={ `gmt-toggle ${ on ? 'active' : '' } ${ classroomBusy ? 'loading' : '' }` }
					onClick={ toggleClassroom }
					onKeyDown={ ( event ) => {
						if ( 'Enter' === event.key || ' ' === event.key ) {
							event.preventDefault();
							toggleClassroom();
						}
					} }
					role="switch"
					aria-checked={ on }
					aria-label={ __( 'Google Classroom', 'goodmeet' ) }
					tabIndex={ 0 }
				/>
			</>
		);
	};

	/*
	 * On but not yet allowed: Google still has to grant Classroom's
	 * permissions on the connected account, and that happens in one place.
	 */
	const renderClassroomNote = () => {
		if ( ! classroom || ! classroom.enabled || classroom.granted ) {
			return null;
		}

		return (
			<div className="gmt-tw">
				<p className="gmt-m-0 gmt-mt-3 gmt-text-[12.5px] gmt-leading-[18px] gmt-text-amber-900">
					<a className="gmt-font-medium gmt-text-brand gmt-underline gmt-underline-offset-2 hover:gmt-text-brand-hover" href={ `${ config.admin_base_url || '' }admin.php?page=goodmeet-settings#/connect` }>
						{ __( 'Allow Classroom access in Settings → Connect', 'goodmeet' ) }
					</a>
				</p>
			</div>
		);
	};

	const renderFooter = ( item ) => {
		if ( 'classroom' === item.own ) {
			return renderClassroomFooter();
		}

		const state = resolveState( item, isActive( item.key ) );

		switch ( state ) {
			case 'locked':
				return (
					<button type="button" className="gmt-upgrade-btn" onClick={ openProModal }>
						<LockIcon />
						{ proButtonLabel( langString( 'upgrade_to_unlock' ) ) }
					</button>
				);

			case 'needs-plugin':
				/* Installed but switched off: activate it rather than install it again. */
				if ( config.host_plugin_activate && config.host_plugin_activate[ item.host ] ) {
					return (
						<a className="gmt-install-link" href={ config.host_plugin_activate[ item.host ] }>
							{ /* translators: %s is a plugin name, for example Dokan. */ }
							{ langString( 'activate_plugin' ).replace( '%s', item.hostName ) }
						</a>
					);
				}

				return (
					<a className="gmt-install-link" href={ installUrl( item.hostName ) }>
						{ /* translators: %s is a plugin name, for example WooCommerce. */ }
						{ langString( 'install_plugin' ).replace( '%s', item.hostName ) }
					</a>
				);

			default:
				return (
					<>
						<span className="gmt-toggle-text">
							{ 'active' === state ? langString( 'state_active' ) : langString( 'state_inactive' ) }
						</span>
						<div
							className={ `gmt-toggle ${ 'active' === state ? 'active' : '' } ${ loadingKeys.includes( item.key ) ? 'loading' : '' }` }
							onClick={ () => handleToggle( item ) }
							onKeyDown={ ( event ) => {
								if ( 'Enter' === event.key || ' ' === event.key ) {
									event.preventDefault();
									handleToggle( item );
								}
							} }
							role="switch"
							aria-checked={ 'active' === state }
							aria-label={ titleOf( item ) }
							tabIndex={ 0 }
						/>
					</>
				);
		}
	};

	return (
		<div className="settings-container">
			<PageHeader
				title={ langString( 'integrations_title' ) }
				description={ langString( 'integrations_intro' ) }
			/>

			<div className="gmt-layout">
				{ /*
				  * Search and the category list are one rail because they do one
				  * job: narrow the same set of cards. Search sat in the header's
				  * action corner, which is where this admin puts what a screen
				  * *does*, so the page offered two filters in two places and made
				  * the reader learn both. Together they are one region to look at,
				  * and the field is now the first thing under the heading rather
				  * than diagonally opposite the list it filters.
				  */ }
				<div className="gmt-rail">
					<div className={ `gmt-search ${ query ? 'is-filled' : '' }` }>
						<label className="screen-reader-text" htmlFor="gmt-integration-search">
							{ langString( 'search_integrations' ) }
						</label>

						<svg
							className="gmt-search__icon"
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.1"
							strokeLinecap="round"
							aria-hidden="true"
							focusable="false"
						>
							<circle cx="11" cy="11" r="7" />
							<path d="m20 20-3.6-3.6" />
						</svg>

						<input
							id="gmt-integration-search"
							type="search"
							className="gmt-search__input"
							value={ query }
							onChange={ ( event ) => setQuery( event.target.value ) }
							placeholder={ langString( 'search_integrations' ) }
						/>

						{ /*
						  * Only rendered once there is something to clear. A dead
						  * button sitting in the field at rest is one more thing to
						  * read past before typing.
						  */ }
						{ query && (
							<button
								type="button"
								className="gmt-search__clear"
								onClick={ () => setQuery( '' ) }
								aria-label={ langString( 'search_clear' ) }
							>
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true" focusable="false">
									<path d="M18 6 6 18M6 6l12 12" />
								</svg>
							</button>
						) }
					</div>

					{ /*
					  * A nav, not a tablist. These filter one list that stays on
					  * the page; they do not swap panels, and calling them tabs
					  * would promise a screen reader an arrow-key model that is
					  * not there. `aria-current` is what marks the chosen one.
					  *
					  * The search field is deliberately outside it: a nav landmark
					  * announces a set of destinations, and a text input is not one.
					  */ }
					<nav className="gmt-cats" aria-label={ langString( 'categories' ) }>
						<h2 className="gmt-cats__heading">{ langString( 'categories' ) }</h2>

						<ul className="gmt-cats__list">
							{ categories.map( ( item ) => {
								const selected = category === item.key;
								const empty = 0 === item.count;

								return (
									<li key={ item.key }>
										<button
											type="button"
											className={ `gmt-cats__item ${ selected ? 'is-selected' : '' }` }
											onClick={ () => setCategory( item.key ) }
											aria-current={ selected ? 'true' : undefined }
											aria-label={ 'all' === item.key
												? undefined
												: langString( 'show_category' ).replace( '%s', item.label ) }
											disabled={ empty && ! selected }
										>
											<span className="gmt-cats__label">{ item.label }</span>
											<span className="gmt-cats__count">{ item.count }</span>
										</button>
									</li>
								);
							} ) }
						</ul>
					</nav>
				</div>

				<div className="gmt-layout__main">
					{ 0 === visibleGroups.length && (
						<p className="gmt-search__empty">
							{ langString( 'search_no_match' ).replace( '%s', query.trim() ) }
						</p>
					) }

					{ visibleGroups.map( ( group ) => (
						<section key={ group.key } className="gmt-group">
							<div className="gmt-group__head">
								<h2 className="gmt-group__title">{ langString( group.title ) }</h2>
								<p className="gmt-group__desc">{ langString( group.description ) }</p>
							</div>

							{ /*
							  * One card for every integration on the screen.
							  * Every item now ships its own vendor mark, so the
							  * only thing a group decides is whether the footer
							  * carries a switch or reports a state.
							  */ }
							<div className="gmt-grid-container">
								{ group.items.map( ( item ) => {
									const isStatus = 'status' === group.layout;

									return (
										<div key={ item.key } className="gmt-card">
											<div className="gmt-ct-wrapper">
												<div className="gmt-icon">{ item.icon }</div>

												{ /*
												  * A heading, not a div.
												  *
												  * Each group already prints an h2, so before this
												  * the thirteen integrations under those headings
												  * had no heading of their own at any level.
												  * Someone navigating this screen by heading, which
												  * is how a screen reader user scans a page of
												  * cards, could reach the five group names and
												  * nothing inside them - the one screen whose whole
												  * job is listing what GoodMeet connects to could
												  * not be listed.
												  */ }
												<h3 className="gmt-title">{ titleOf( item ) }</h3>
											</div>

											<div className="gmt-description">{ textOf( item ) }</div>

											<div className="gmt-toggle-container">
												{ isStatus ? renderStatus( item ) : renderFooter( item ) }
											</div>

											{ 'classroom' === item.own && renderClassroomNote() }
										</div>
									);
								} ) }
							</div>
						</section>
					) ) }

					{ /*
					  * Rendered whatever the filters are doing, including when a
					  * search has emptied the page. That is the moment it earns
					  * its place: someone has just typed the name of a tool we do
					  * not support and been told "Nothing matches". Hiding the
					  * one control that answers that would be perverse.
					  */ }
					<RequestIntegrationCard />
				</div>
			</div>

			{ /*
			  * openProModal was already wired to every Upgrade button here, but
			  * nothing rendered the modal, so the buttons set a flag and did
			  * nothing. Five dead controls on the screen that sells the upgrade.
			  */ }
			<MhubToaster />
		</div>
	);
};

export default IntegrationApp;
