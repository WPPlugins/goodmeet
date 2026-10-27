import React from 'react';

import HeroArtwork from './HeroArtwork';
import { GoodMeetMark } from './PlatformMarks';

const { __, sprintf, _n } = wp.i18n;
import { ArrowRight, Zap } from './icons';
import { LINKS, PRO_CTA } from './content';

/*
 * The welcome banner.
 *
 * One title, one action, and the five services drawn into the panel behind it.
 *
 * The services used to be a row of five chips sitting between the title and the
 * button. They were real links with real connection state, which sounds like an
 * improvement on decoration and was not: five pill-shaped controls immediately
 * above the one control that matters is five ways to not press it. A welcome
 * panel is the one screen where the next step should be unambiguous. So the
 * services became artwork - see HeroArtwork - and the button is now the only
 * thing on the panel that can be pressed.
 *
 * What that gives up is the connection state and the direct route into each
 * service's settings. Both are still one step away: the first card under this
 * panel is "Connect a service", pointing at the same screen.
 *
 * The title is deliberately not personalised and not state-dependent. An
 * earlier pass split it in two - a first-visit panel that promised a meeting in
 * about a minute, and a returning panel that counted your meetings back at you.
 * Both were sharper as copy, and both made the screen feel different every time
 * you opened it, which is the wrong quality in the one page people come back to
 * when they are stuck. A masthead that always says the same thing is a place;
 * a masthead that rewrites itself is a feed.
 *
 * The highlight is the marketing site's own device: sovlix.com sets "Meeting &
 * Webinar" in brand green inside an otherwise dark headline, so the two words
 * that carry the meaning are the two that carry the colour. Doing the same here
 * means the admin and the site are recognisably one product.
 */

/**
 * What the one button should offer, given where the site actually is.
 *
 * Three states, not two. The panel used to offer "Create your first meeting"
 * to anybody without meetings, and on a fresh install that is a dead end: no
 * service is connected yet, not even Jitsi, whose public mode still needs its
 * domain type choosing, so the button landed on a platform dropdown with
 * nothing behind any of its five options and no explanation.
 *
 * Connecting is genuinely the first step, which the help panel further down
 * this same page has always said. This makes the button agree with it.
 *
 * @param {boolean} hasMeetings   Whether any meeting exists yet.
 * @param {boolean} hasConnection Whether any service is usable yet.
 * @return {{label: string, href: string}} The label and destination.
 */
function nextStep( hasMeetings, hasConnection ) {
	if ( hasMeetings ) {
		return { label: __( 'Open your meetings', 'goodmeet' ), href: LINKS.meetings };
	}

	if ( ! hasConnection ) {
		return { label: __( 'Connect Google Meet', 'goodmeet' ), href: LINKS.settings };
	}

	return { label: __( 'Create your first meeting', 'goodmeet' ), href: LINKS.createMeeting };
}

/**
 * @param {Object}  props
 * @param {boolean} props.hasMeetings   Whether any meeting exists yet.
 * @param {boolean} props.hasConnection Whether any service is usable yet.
 */
/**
 * What this site has, in one line, once it has anything.
 *
 * The headline stays fixed on purpose - a masthead that rewrites itself every
 * visit is a feed, not a place - so the acknowledgement goes here instead,
 * under the services row and above the button, where it can be read or ignored.
 *
 * It only appears once setup has actually happened. On a fresh install there is
 * nothing true to say, and "0 meetings" is not a welcome.
 *
 * The list is trimmed at two names. "Zoom, Google Meet and 3 more connected" is
 * a status line; naming all five is an inventory, and the reader can see the
 * whole set in the row directly above this one.
 *
 * @param {string[]} connected    Display names of the usable services.
 * @param {number}   meetingCount How many meetings exist.
 * @return {string} One sentence, or an empty string when there is nothing to say.
 */
function siteLine( connected, meetingCount ) {
	const parts = [];

	/* One platform, so one fact: whether Google is connected. */
	if ( connected.length ) {
		parts.push( __( 'Google Meet connected', 'goodmeet' ) );
	}

	if ( meetingCount > 0 ) {
		/* translators: %d: number of meetings. */
		parts.push( sprintf( _n( '%d meeting', '%d meetings', meetingCount, 'goodmeet' ), meetingCount ) );
	}

	return parts.join( ' · ' );
}

export default function HeroPanel( { hasMeetings, hasConnection, meetingCount, connected, isPro } ) {
	const action = nextStep( hasMeetings, hasConnection );
	const status = siteLine( connected || [], meetingCount || 0 );

	return (
		<section className="gmt-gs-hero">
			<div className="gmt-gs-hero__inner">

				<HeroArtwork />

				<h1 className="gmt-gs-h1">
					{ __( 'Welcome to', 'goodmeet' ) }{ ' ' }
					{ /*
					  * The mark set in the line, beside the word it names. A logo
					  * next to the words that name it is composition; a logo
					  * floating above a headline is ornament.
					  *
					  * Sized in em so it tracks the headline at every breakpoint.
					  * It is also what the orbit behind the panel is centred on.
					  */ }
					<span className="gmt-gs-h1__lockup">
						<GoodMeetMark className="gmt-gs-h1__mark" />
						{ ' ' }GoodMeet.
					</span>
					<span className="gmt-gs-h1__line2">
						<em className="gmt-gs-hl">{ __( 'Google Meet', 'goodmeet' ) }</em>{ ' ' }
						{ __( 'meetings, run from WordPress', 'goodmeet' ) }
					</span>
				</h1>

				{ status && (
					<p className="gmt-gs-status">
						<span className="gmt-gs-status__dot" aria-hidden="true" />
						{ status }
					</p>
				) }

				<div className="gmt-gs-cta-wrap">
					<a className="gmt-gs-cta" href={ action.href }>
						{ action.label }
						<ArrowRight className="gmt-gs-cta__arrow" size={ 17 } strokeWidth={ 2.25 } />
					</a>
				</div>


				{ /*
				  * Upgrade, in the corner every other screen keeps it in.
				  *
				  * Gold rather than the brand green, and outlined rather than
				  * filled: the action above is the one thing a new user should
				  * press first, and a second filled button would compete for it.
				  *
				  * Last in the markup, not first. It is absolutely positioned
				  * into the corner on wide screens, so its place here costs it
				  * nothing there, and on a narrow screen it drops into the flow
				  * below the button, which is where it should be read. Ordering
				  * it with CSS instead left the keyboard reaching Upgrade before
				  * the primary action, because flex order moves the picture and
				  * not the focus.
				  *
				  * What it says depends on where the site stands with Pro. It
				  * only ever said "Upgrade", which on a site with Pro already in
				  * its plugins folder was an offer to sell somebody a plugin
				  * they had already bought and downloaded. See goodmeet_pro_cta().
				  *
				  * No target="_blank", in any state. All three destinations are
				  * screens on this same install - Freemius' pricing page, its
				  * account page, or the Plugins list - and a wp-admin page has
				  * no business opening in a new tab. This pill was the last
				  * place still doing it; Mhub_Help_Links and Mhub_Upgrade_Notice
				  * had both already refused, for the same URL.
				  */ }
				{ ! isPro && (
					<a
						className="gmt-gs-upgrade"
						href={ PRO_CTA.url || LINKS.upgrade }
						title={ PRO_CTA.title || undefined }
					>
						<Zap size={ 13 } />
						{ PRO_CTA.label }
					</a>
				) }

			</div>
		</section>
	);
}
