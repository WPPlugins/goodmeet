import React, { useEffect, useRef, useState } from 'react';

import PlatformMark from './PlatformMark';
import { duration } from './meeting-utils';
import { copyToClipboard } from '../../Helpers';

const { __, _n, sprintf } = wp.i18n;

const config = ( typeof window !== 'undefined' && window.goodmeetMeetingsData ) || {};

/**
 * How much of a running meeting is left, in the unit a person thinks in.
 *
 * This replaced a 26px mm:ss countdown that re-rendered every second. Two things
 * were wrong with it. Nobody joining a meeting needs the seconds - "36:45" and
 * "36 min" lead to exactly the same decision - and a digit changing once a
 * second at the top of a page whose job is to be read is the most distracting
 * thing that can be put there. It also made the clock the largest text on the
 * screen, larger than the page's own title, so the loudest element was the one
 * nobody acts on.
 *
 * @param {number} seconds Seconds remaining.
 * @return {string} The caption.
 */
function remaining( seconds ) {
	if ( seconds < 60 ) {
		return __( 'Ending now', 'goodmeet' );
	}

	const minutes = Math.round( seconds / 60 );

	if ( minutes < 60 ) {
		return sprintf(
			/* translators: %s: a number of minutes. */
			_n( '%s min left', '%s min left', minutes, 'goodmeet' ),
			minutes
		);
	}

	const hours = Math.floor( minutes / 60 );
	const rest = minutes % 60;

	return rest
		? sprintf(
			/* translators: 1: hours, 2: minutes. */
			__( '%1$sh %2$sm left', 'goodmeet' ),
			hours,
			rest
		)
		: sprintf(
			/* translators: %s: a number of hours. */
			_n( '%s hour left', '%s hours left', hours, 'goodmeet' ),
			hours
		);
}

/*
 * Which live meeting the reader has already dismissed.
 *
 * One id, not a list. The payload carries a single `live` meeting at a time, so
 * storing the last dismissed id is enough and cleans itself up: a different
 * meeting going live does not match the stored id, and the strip comes back.
 *
 * Dismissing is safe to offer here because nothing is lost by it. The meeting
 * keeps its row in the table below, still tinted, still captioned "Live now",
 * still carrying a Join button. This strip is a shortcut to that row, and a
 * shortcut is exactly the kind of thing a person should be able to put away.
 *
 * Every access is guarded: localStorage throws outright in some privacy modes
 * rather than returning null, and a filter panel is not worth a blank screen.
 */
const DISMISS_KEY = 'goodmeetLiveDismissed';

/**
 * @return {string} The dismissed meeting id, or an empty string.
 */
function readDismissed() {
	try {
		return window.localStorage.getItem( DISMISS_KEY ) || '';
	} catch ( error ) {
		return '';
	}
}

/**
 * @param {string} id The meeting id to remember as dismissed.
 */
function writeDismissed( id ) {
	try {
		window.localStorage.setItem( DISMISS_KEY, String( id ) );
	} catch ( error ) {
		/* Dismissal still holds for this render; it just will not outlive it. */
	}
}

/*
 * A meeting that is running right now.
 *
 * Rebuilt, because the first version had seven type treatments inside 68px -
 * 11px/700 uppercase, 26px/700, 12px/400, 15px/700, 12.5px/400, 13px/400,
 * 13.5px/600 - which is what "looks generated" actually measures as. A strip
 * this size has room for two.
 *
 * What else went, and why:
 *
 *   - The "LIVE NOW" badge. Uppercase, letterspaced, bold, beside a green dot
 *     on a green panel: three channels all saying the one thing, and the
 *     loudest of them was the label rather than the meeting.
 *   - The 26px countdown, for the reasons in `remaining` above.
 *   - The word "left" set apart from the number it belonged to, in a different
 *     size and weight, so one phrase was rendered as two objects.
 *   - A `linear-gradient( 90deg, #f4fbf8, #fff 42% )` background. A fade that
 *     stops at 42 percent is a decoration nobody chose; the left bar that
 *     replaces it is the same mark a live row carries in the table below, so
 *     the two now say "live" the same way.
 *
 * What is left is ordered by what somebody does with it: the meeting's name,
 * then the facts about it, then the button that takes them into it.
 *
 * It reads the injected payload itself. The gate is `stats.live` alone - and
 * that value is now decided per request rather than inside a five-minute
 * transient, which is what used to make this strip appear late and linger
 * after a meeting had ended.
 *
 * @return {?JSX.Element} The strip, or null when nothing is live.
 */
export default function LiveNow() {
	const stats = config.meeting_stats;
	const offset = useRef( ( config.server_now || Math.floor( Date.now() / 1000 ) ) - Math.floor( Date.now() / 1000 ) );
	const [ now, setNow ] = useState( () => Math.floor( Date.now() / 1000 ) + offset.current );
	const [ copied, setCopied ] = useState( false );
	const [ dismissed, setDismissed ] = useState( readDismissed );
	const timer = useRef( null );

	/*
	 * Every 15 seconds, not every second. The caption is measured in minutes, so
	 * a faster tick repaints the same string over and over; this is frequent
	 * enough that the minute never looks wrong for long.
	 */
	useEffect( () => {
		const tick = () => setNow( Math.floor( Date.now() / 1000 ) + offset.current );
		const interval = setInterval( tick, 15000 );

		return () => clearInterval( interval );
	}, [] );

	useEffect( () => () => clearTimeout( timer.current ), [] );

	const meeting = stats && stats.live;

	if ( ! meeting || String( meeting.id ) === dismissed ) {
		return null;
	}

	/*
	 * Focus is handed to the first filter tab rather than left on an element
	 * that is about to stop existing. Without this a keyboard user presses
	 * Dismiss and focus falls back to <body>, so their next Tab restarts at the
	 * top of the admin - which is a worse outcome than the notice they wanted
	 * gone.
	 */
	const dismiss = () => {
		writeDismissed( meeting.id );
		setDismissed( String( meeting.id ) );

		const next = document.querySelector( '.gmt-am-tabs [role="tab"]' );

		if ( next ) {
			next.focus();
		}
	};

	const copy = async () => {
		if ( ! await copyToClipboard( meeting.url ) ) {
			// The link is on screen and can be copied by hand.
			return;
		}

		setCopied( true );
		clearTimeout( timer.current );
		timer.current = setTimeout( () => setCopied( false ), 2200 );
	};

	/*
	 * Written in Tailwind, and deliberately quiet.
	 *
	 * The version before was a pale green panel with a 3px green bar, sitting
	 * directly above a table row that was also pale green with a 3px green bar -
	 * the same meeting, in the same colour, twice, 130px apart. Two slabs of one
	 * hue is what made the screen read as generated: colour was being used as
	 * decoration rather than as information, and applied at the largest scale
	 * available rather than the smallest that would do.
	 *
	 * So the panel is paper, like every other surface here, and the only green
	 * left is an 8px dot. One accent, at the smallest size that carries the fact.
	 * The row below keeps a whisper of tint and no bar, so the two never shout
	 * the same thing at once.
	 *
	 * "Copy link" loses its border too. Two outlined buttons side by side make a
	 * pair of equal offers; the meeting is either worth joining or it is not, and
	 * copying its link is an afterthought that should look like one.
	 */
	return (
		<div className="gmt-tw gmt-am-live">
			{ /*
			  * Wraps below 640px, and does not above it.
			  *
			  * The actions beside the title are `flex-none`, so on a phone they
			  * took about 200px of a 390px screen and the title was left with
			  * roughly six characters: the panel announced a live meeting
			  * without saying which one, and the remaining-time line collided
			  * with the Copy link label beside it. Letting the row wrap gives
			  * the title the full first line and drops the buttons onto their
			  * own, which costs one line of height on the only screen where the
			  * height is free.
			  */ }
			<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-4 gmt-rounded-2xl gmt-bg-white gmt-px-5 gmt-py-4 gmt-shadow-card gmt-ring-1 gmt-ring-slate-200/80 sm:gmt-flex-nowrap">
				{ /* The one piece of colour on the panel. It breathes on a four
				     second cycle - long enough to read as a pulse rather than a
				     blink, which is the difference between a signal and a nag. */ }
				<span className="gmt-relative gmt-flex gmt-h-2 gmt-w-2 gmt-flex-none" aria-hidden="true">
					<span className="gmt-absolute gmt-inline-flex gmt-h-full gmt-w-full gmt-rounded-full gmt-bg-emerald-500 gmt-opacity-40 gmt-animate-breathe" />
					<span className="gmt-relative gmt-inline-flex gmt-h-2 gmt-w-2 gmt-rounded-full gmt-bg-emerald-600" />
				</span>

				<div className="gmt-min-w-0 gmt-flex-1">
					<p className="gmt-m-0 gmt-truncate gmt-text-[15px] gmt-font-semibold gmt-leading-5 gmt-tracking-[-0.01em] gmt-text-slate-900">
						{ meeting.title }
					</p>

					{ /*
					  * The platform's own mark leads its name, the way it does in the
					  * table's Platform column and in the filter above it. Three places
					  * naming Zoom, all naming it the same way.
					  */ }
					<p className="gmt-m-0 gmt-mt-1 gmt-flex gmt-items-center gmt-gap-1.5 gmt-text-[12.5px] gmt-font-medium gmt-leading-4 gmt-text-slate-500">
						<span className="gmt-sr-only">{ __( 'Live now.', 'goodmeet' ) } </span>
						<span className="gmt-flex gmt-h-[14px] gmt-w-[14px] gmt-flex-none gmt-items-center gmt-justify-center [&_.gmt-am-mark]:gmt-h-[14px] [&_.gmt-am-mark]:gmt-w-[14px] [&_svg]:gmt-h-full [&_svg]:gmt-w-full">
							<PlatformMark platform={ meeting.platform } />
						</span>
						{ meeting.platformLabel }
						{ meeting.duration > 0 && (
							<>
								<span aria-hidden="true"> · </span>
								{ duration( meeting.duration ) }
							</>
						) }
						<span aria-hidden="true"> · </span>
						<span className="gmt-tabular-nums">{ remaining( meeting.end - now ) }</span>
					</p>
				</div>

				{ /* Full width on the wrapped line so the buttons finish at the
				     panel's right edge rather than floating in its middle. */ }
				<div className="gmt-flex gmt-w-full gmt-flex-none gmt-items-center gmt-justify-end gmt-gap-1 sm:gmt-w-auto sm:gmt-justify-start">
					<button
						type="button"
						onClick={ copy }
						className="gmt-inline-flex gmt-min-h-[36px] gmt-cursor-pointer gmt-items-center gmt-rounded-[10px] gmt-border-0 gmt-bg-transparent gmt-px-3 gmt-text-[13px] gmt-font-medium gmt-text-slate-500 gmt-transition-colors hover:gmt-bg-slate-100 hover:gmt-text-slate-700 focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand"
					>
						{ copied ? __( 'Copied', 'goodmeet' ) : __( 'Copy link', 'goodmeet' ) }
					</button>

					<a
						className="gmt-inline-flex gmt-min-h-[36px] gmt-items-center gmt-rounded-[10px] gmt-bg-brand gmt-px-4 gmt-text-[13px] gmt-font-semibold gmt-text-white gmt-no-underline gmt-transition-colors hover:gmt-bg-brand-hover hover:gmt-text-white focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand"
						href={ meeting.url }
						target="_blank"
						rel="noopener noreferrer"
					>
						{ __( 'Join now', 'goodmeet' ) }
					</a>

					{ /*
					  * Dismiss sits behind a hairline, outside the pair it follows.
					  * "Copy link" and "Join now" are things to do with the meeting;
					  * this is a thing to do with the notice, and grouping all three
					  * together would offer a third choice on a strip whose whole job
					  * is to present one.
					  *
					  * Icon only, and slate-500 rather than slate-400 - the lighter
					  * grey measures 2.56:1 against white and misses the 3:1 an icon
					  * has to clear. 32px target, matching the row icons in the table.
					  */ }
					<span className="gmt-ml-1 gmt-mr-0.5 gmt-h-5 gmt-w-px gmt-flex-none gmt-bg-slate-200" aria-hidden="true" />

					<button
						type="button"
						onClick={ dismiss }
						className="gmt-inline-flex gmt-h-8 gmt-w-8 gmt-flex-none gmt-cursor-pointer gmt-items-center gmt-justify-center gmt-rounded-lg gmt-border-0 gmt-bg-transparent gmt-p-0 gmt-text-slate-500 gmt-transition-colors hover:gmt-bg-slate-100 hover:gmt-text-slate-700 focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand"
						aria-label={ __( 'Dismiss this live meeting notice', 'goodmeet' ) }
					>
						<svg
							className="gmt-h-4 gmt-w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							focusable="false"
							aria-hidden="true"
						>
							<path d="M18 6 6 18" />
							<path d="m6 6 12 12" />
						</svg>
					</button>
				</div>

				<span className="gmt-sr-only" role="status" aria-live="polite">
					{ copied ? __( 'Meeting link copied to the clipboard.', 'goodmeet' ) : '' }
				</span>
			</div>
		</div>
	);
}
