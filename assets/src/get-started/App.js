import React, { useCallback, useEffect, useRef, useState } from 'react';

import HeroPanel from './HeroPanel';
import TabNav from './TabNav';
import HelpTab from './tabs/HelpTab';
import FaqTab from './tabs/FaqTab';
import PlansTab from './tabs/PlansTab';
import UpgradeBand from './UpgradeBand';
import { LifeBuoy, HelpCircle, Sparkles } from './icons';

const { __ } = wp.i18n;

/*
 * Get Started is the plugin's front door: a welcome, what MeetingHub is for,
 * the questions people ask before trusting it with a meeting, how the two
 * plans differ, and every way to reach a human.
 *
 * It is not a setup wizard. The real setup lives on Settings and on the create
 * screen, and the hero's call to action is what sends people there.
 *
 * Everything this page knows about the site - the user's first name, whether
 * any meeting exists, whether Pro is active - is injected by PHP as
 * window.goodmeetGetStartedConfig rather than fetched. The page is the first thing
 * a new user sees, and a welcome that renders empty and then fills in a second
 * later is a worse welcome than one that is simply correct on the first paint.
 */

const TABS = [
	{ id: 'general', label: __( 'Get in Touch', 'goodmeet' ), icon: LifeBuoy },
	{ id: 'faq', label: __( 'FAQ', 'goodmeet' ), icon: HelpCircle },
	{ id: 'plans', label: __( 'Free vs Pro', 'goodmeet' ), icon: Sparkles },
];

const CONFIG = ( typeof window !== 'undefined' && window.goodmeetGetStartedConfig ) || {};

/**
 * Reads the tab from the URL so a link can point straight at one - support can
 * send someone to the FAQ, and the browser's back button keeps working.
 *
 * @return {string} A valid tab id, falling back to the first tab.
 */
function readTabFromUrl() {
	const requested = new URLSearchParams( window.location.search ).get( 'sub' );
	return TABS.some( ( tab ) => tab.id === requested ) ? requested : TABS[ 0 ].id;
}

/**
 * How much fixed chrome the sticky navigation has to clear at the top of the
 * viewport.
 *
 * The admin bar is 32px on a desktop and 46px on a small screen, so the height
 * is read off the element rather than hardcoded against a breakpoint. Its
 * position is read too, and that is the part that matters: below 600px
 * WordPress switches #wpadminbar to position: absolute, so the bar scrolls
 * away with the page and stops being chrome at all.
 *
 * Measuring only the height left the tab bar pinned 46px down the screen on
 * every phone, with page content scrolling through the empty strip above it -
 * the frosted band covers the bar itself, not the gap over it, so cards slid
 * past in the clear. The same number feeds the observer that fades that band
 * in and the scroll target on a tab change, so all three were out by 46px.
 *
 * @return {number} Height in pixels, or 0 when the bar is not pinned.
 */
function adminBarHeight() {
	const bar = document.getElementById( 'wpadminbar' );

	if ( ! bar || window.getComputedStyle( bar ).position !== 'fixed' ) {
		return 0;
	}

	return bar.offsetHeight || 32;
}

export default function App() {
	const [ activeTab, setActiveTab ] = useState( readTabFromUrl );
	const [ isStuck, setIsStuck ] = useState( false );

	/*
	 * The clearance the pinned navigation sits at, held in state rather than
	 * read once at render.
	 *
	 * It changes with the viewport - 32px, 46px, then nothing at all once the
	 * admin bar unpins below 600px - so a value computed on the first paint is
	 * wrong the moment a phone is turned on its side, and stays wrong until
	 * something else happens to re-render the page.
	 */
	const [ barHeight, setBarHeight ] = useState( adminBarHeight );

	const navRef = useRef( null );
	const contentRef = useRef( null );
	const sentinelRef = useRef( null );

	const isPro = Boolean( CONFIG.isPro );

	/*
	 * What the setup checklist ticks itself from. Gathered here rather
	 * than read from window inside the tab, so the one component that
	 * renders it stays a function of its props and can be rendered in a
	 * test with any of the eight states these four values make.
	 */
	const setup = {
		hasConnection: Boolean( CONFIG.hasConnection ),
		hasMeetings: Boolean( CONFIG.hasMeetings ),
		meetingCount: Number( CONFIG.meetingCount ) || 0,
		hasEmbed: Boolean( CONFIG.hasEmbed ),
		connected: Array.isArray( CONFIG.connected ) ? CONFIG.connected : [],
	};

	/*
	 * What the page shows once setup is behind the user: the suggestions PHP
	 * derived from this site, and what has already been dismissed. Passed down
	 * rather than read from window in the tab, for the same reason `setup` is.
	 */
	const site = {
		actions: CONFIG.actions || [],
		setupDismissed: Boolean( CONFIG.setupDismissed ),
		ajaxUrl: CONFIG.ajaxUrl || '',
		dismissNonce: CONFIG.dismissNonce || '',
	};

	const changeTab = useCallback( ( tabId ) => {
		setActiveTab( tabId );

		const url = new URL( window.location );
		url.searchParams.set( 'sub', tabId );
		window.history.pushState( {}, '', url );

		/*
		 * Put the start of the tab's content just below the pinned navigation
		 * rather than scrolling to the top of the document. Jumping to 0 meant
		 * every tab switch replayed the whole hero before the content you asked
		 * for came into view.
		 *
		 * The navigation's own height comes out of the target as well as the
		 * admin bar's: both are pinned over the page, so aligning to the admin
		 * bar alone tucks the first heading underneath the nav.
		 */
		const nav = navRef.current;
		const content = contentRef.current;
		if ( ! nav || ! content ) {
			return;
		}

		const clearance = adminBarHeight() + nav.getBoundingClientRect().height + 12;
		const target = content.getBoundingClientRect().top + window.scrollY - clearance;

		window.scrollTo( { top: Math.max( 0, target ), behavior: 'smooth' } );
	}, [] );

	/*
	 * Recompute the clearance when the viewport changes. Orientation is listened
	 * for separately because a rotation on iOS can settle its new size after the
	 * resize event rather than with it.
	 */
	useEffect( () => {
		const sync = () => setBarHeight( adminBarHeight() );

		window.addEventListener( 'resize', sync );
		window.addEventListener( 'orientationchange', sync );

		return () => {
			window.removeEventListener( 'resize', sync );
			window.removeEventListener( 'orientationchange', sync );
		};
	}, [] );

	// Keep the browser's back and forward buttons meaningful across tabs.
	useEffect( () => {
		const onPopState = () => setActiveTab( readTabFromUrl() );
		window.addEventListener( 'popstate', onPopState );
		return () => window.removeEventListener( 'popstate', onPopState );
	}, [] );

	/*
	 * Track whether the navigation is pinned, so the frosted band behind it
	 * fades in only once there is page content passing underneath. Showing it
	 * at rest would put a blurred strip across the bottom of the hero, over
	 * artwork meant to be sharp.
	 *
	 * A sentinel plus IntersectionObserver rather than a scroll listener: this
	 * fires only on the crossing itself, so nothing runs on every scroll frame.
	 */
	useEffect( () => {
		const sentinel = sentinelRef.current;
		if ( ! sentinel || typeof IntersectionObserver === 'undefined' ) {
			return undefined;
		}

		const observer = new IntersectionObserver(
			( [ entry ] ) => setIsStuck( ! entry.isIntersecting ),
			{ rootMargin: `-${ barHeight + 1 }px 0px 0px 0px`, threshold: 0 }
		);

		observer.observe( sentinel );
		return () => observer.disconnect();
	}, [ barHeight ] );

	return (
		<>
			<HeroPanel
				firstName={ CONFIG.firstName || '' }
				hasMeetings={ Boolean( CONFIG.hasMeetings ) }
				hasConnection={ Boolean( CONFIG.hasConnection ) }
				meetingCount={ Number( CONFIG.meetingCount ) || 0 }
				connected={ Array.isArray( CONFIG.connected ) ? CONFIG.connected : [] }
				isPro={ isPro }
			/>

			{ /* Marks where the navigation rests, so the observer knows when it pins. */ }
			<div ref={ sentinelRef } aria-hidden="true" style={ { height: 1 } } />

			<div
				ref={ navRef }
				className={ `gmt-gs-navwrap${ isStuck ? ' gmt-gs-navwrap--stuck' : '' }` }
				style={ { top: barHeight } }
			>
				<div className="gmt-gs-navwrap__band" aria-hidden="true" />
				<div className="gmt-gs-navwrap__inner">
					<TabNav tabs={ TABS } activeTab={ activeTab } onTabChange={ changeTab } />
				</div>
			</div>

			<div ref={ contentRef } className="gmt-gs-body" data-tab={ activeTab }>
				<div key={ activeTab } className="gmt-gs-rise">
					{ activeTab === 'general' && (
						<HelpTab isPro={ isPro } setup={ setup } site={ site } />
					) }
					{ activeTab === 'faq' && <FaqTab onGetHelp={ () => changeTab( 'general' ) } /> }
					{ activeTab === 'plans' && <PlansTab isPro={ isPro } /> }
				</div>

				{ /*
				  * The upgrade band, once for the page rather than once per tab.
				  *
				  * It was rendered inside two of the three tabs, which meant it
				  * appeared twice in the markup, never on the FAQ at all, and sat
				  * wherever each tab happened to put it. Here it is the last thing
				  * on every tab, in one place, and the plan is checked once.
				  *
				  * Outside the keyed .gmt-gs-rise wrapper on purpose: that key
				  * remounts the tab content on every switch to replay its fade, and
				  * a band that re-animated each time the reader changed tabs would
				  * be the one thing on the page that never settles.
				  */ }
				{ ! isPro && <UpgradeBand /> }
			</div>
		</>
	);
}
