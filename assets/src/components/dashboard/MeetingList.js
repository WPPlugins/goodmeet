import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Tooltip } from 'react-tooltip';

import Spinner from '../common/Spinner';
import './all-meetings.css';
import Modal from './Modal';
import LiveNow from './LiveNow';
import EmptyState from './EmptyState';
import { isProActive, langString } from '../../Helpers';
import {
	copyText,
	dateLabel,
	duration,
	durationOf,
	isNamedDay,
	isRecurring,
	isWebinar,
	relativeLabel,
	shortcodeFor,
	startOf,
	statusOf,
	takesPasscode,
	timeLabel,
} from './meeting-utils';

const { __, _n, _x, sprintf } = wp.i18n;

const config = ( typeof window !== 'undefined' && window.goodmeetMeetingsData ) || {};

/*
 * Empty-state glyphs.
 *
 * Drawn here rather than pulled from SettingIcons because these are the only
 * three the file needs and they have to share one stroke weight with each
 * other: at 1.75 on a 24px box they sit at the same optical weight as the
 * 20px heading below them. SettingIcons is a mixed set with filled and
 * stroked members at different weights, which shows immediately when one is
 * blown up to fill a 56px tile.
 */

/** A meeting that has not happened yet. */
function CameraGlyph() {
	return (
		<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
			<path d="m22 8-6 4 6 4V8Z" />
			<rect width="14" height="12" x="2" y="6" rx="2" />
		</svg>
	);
}

/** A search or filter that matched nothing. */
function SearchGlyph() {
	return (
		<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
			<circle cx="11" cy="11" r="7" />
			<path d="m20 20-3.5-3.5" />
		</svg>
	);
}

/*
 * Nothing needs attention.
 *
 * A check rather than a search glyph, because "no clashes, nothing undated" is
 * not an empty result - it is the answer the tab was asked for. The tile stays
 * neutral so it does not read as an invitation, but the mark inside it should
 * say the list is clean, not that the lookup failed.
 */
function CheckGlyph() {
	return (
		<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
			<path d="M20 6 9 17l-5-5" />
		</svg>
	);
}

/*
 * All Meetings - the plugin's home screen.
 *
 * The old table answered almost nothing you would open it for. Its date column
 * was `post_date`, the day the record was created, so the one fact that matters
 * on a meetings plugin - when the meeting actually happens - was not in the
 * table at all. There was no status, no duration, no way to tell a webinar from
 * a meeting, and no filter beyond a substring search. A third of the width went
 * to a sixty-character shortcode string printed in full on every row.
 *
 * Its date sort was also broken: `getSortableValue` formatted the date to
 * "MMMM Do YYYY" and then compared the strings, so it sorted alphabetically by
 * month name - April, August, December, February - which reads as corruption.
 *
 * This version leads with when, states the row's status, folds the shortcode
 * into a menu, and filters on real state rather than on text.
 */

const PER_PAGE = 12;

/**
 * How often a meeting repeats, in words.
 *
 * This replaced a bare loop glyph sitting next to the type chip. Two things
 * were wrong with the glyph and only one of them was that it had no label: an
 * icon set beside a chip, at the size a button is, reads as something to press.
 * People were being invited to click a statement of fact.
 *
 * Words cannot be mistaken for a control, and they carry what the icon never
 * could - a loop says "this repeats" and stops; "Repeats weekly" answers the
 * question anybody actually has, which is how often.
 *
 * It lives under the start time rather than in the Type column, because how
 * often a thing happens is a fact about when it happens. Type is what it is.
 *
 * @param {string} option The stored recurrence option.
 * @return {string} The caption.
 */
function repeatLabel( option ) {
	const words = {
		daily: __( 'Repeats daily', 'goodmeet' ),
		weekly: __( 'Repeats weekly', 'goodmeet' ),
		monthly: __( 'Repeats monthly', 'goodmeet' ),
		yearly: __( 'Repeats yearly', 'goodmeet' ),
	};

	/* Google Meet stores `recurrence_option` as 1-4 (see googlemeet/options.js),
	   other platforms may store the word. */
	const byNumber = { 1: 'daily', 2: 'weekly', 3: 'monthly', 4: 'yearly' };
	const key = byNumber[ String( option ) ] || String( option || '' ).toLowerCase();

	// Older meetings were saved before the cadence was stored, so the fact that
	// it repeats has to survive not knowing how often.
	return words[ key ] || __( 'Repeats', 'goodmeet' );
}

/*
 * StatusPill lived here and is gone.
 *
 * Five states, and four of them were the timestamp beside them said twice:
 * "Today" against "Today, 8:41 AM", "Done" against a date six days past,
 * "Upcoming" against "Tomorrow", "No date" against "Not scheduled". A column
 * that repeats its neighbour is not a column, it is 130px of agreement.
 *
 * Only "Live" said something a date cannot: a meeting is running *now*, which
 * needs the duration as well as the start. That one survives, as a caption
 * inside the When cell where the fact it qualifies already is.
 */

const FILTERS = [
	{ id: 'all', label: () => __( 'All', 'goodmeet' ) },
	{ id: 'upcoming', label: () => __( 'Upcoming', 'goodmeet' ) },
	{ id: 'today', label: () => __( 'Today', 'goodmeet' ) },
	{ id: 'past', label: () => __( 'Past', 'goodmeet' ) },
	{ id: 'attention', label: () => __( 'Needs attention', 'goodmeet' ) },
];

/**
 * What the delete toast says now that deleting is recoverable.
 *
 * The old toast read "Meeting Deleted Successfully", which was accurate when a
 * delete destroyed the record and is not any more. It also ended the story: the
 * record now survives in a trash screen that this plugin does not link to from
 * anywhere, because the post type is registered `show_in_menu => false`. A
 * recovery route nobody can find is not a recovery route, so the toast carries
 * it.
 *
 * @param {Object} props       Component props.
 * @param {number} props.count How many meetings were trashed.
 * @return {JSX.Element} The toast body.
 */
function Trashed( { count } ) {
	return (
		<span>
			{ sprintf(
				/* translators: %s: a number of meetings. */
				_n(
					'%s meeting cancelled and moved to trash.',
					'%s meetings cancelled and moved to trash.',
					count,
					'goodmeet'
				),
				count
			) }
			{ config.trash_url && (
				<>
					{ ' ' }
					<a href={ config.trash_url }>{ __( 'View trash', 'goodmeet' ) }</a>
				</>
			) }
		</span>
	);
}

/**
 * The per-row menu: shortcode, permalink, delete.
 *
 * These three used to be spread across the table - the shortcode printed in
 * full in its own column, the rest as a row of bare icon buttons with no
 * labels. Folding them into one menu returns the width to the columns that are
 * actually read, and gives every action a name.
 *
 * @param {Object} props Component props.
 * @return {JSX.Element} The menu.
 */
/*
 * Copy link, back on the row.
 *
 * It lived here once, went behind the dots when Edit arrived and the row briefly
 * carried four unlabelled glyphs, and comes back now because it is the one thing
 * in that menu people reach for constantly: the reason to open a list of
 * meetings is usually to send somebody a link to one. Three interactions deep is
 * the wrong depth for the most frequent intent on the screen.
 *
 * Only this one is promoted. View meeting page and Copy shortcode stay behind
 * the dots with their names on them, because the objection that moved them there
 * was about the count of wordless icons in a row, and that objection still holds
 * for everything past the first.
 */
function RowCopyLink( { meeting } ) {
	const [ copied, setCopied ] = useState( false );
	const timer = useRef( null );

	useEffect( () => () => clearTimeout( timer.current ), [] );

	const label = copied
		? __( 'Link copied', 'goodmeet' )
		: __( 'Copy link', 'goodmeet' );

	/*
	 * Two whole sentences, not one format string assembled from parts.
	 *
	 * `sprintf( __( '%1$s: %2$s' ), label, title )` would have put a colon and
	 * two placeholders in front of a translator, which is nothing they can work
	 * with and nothing they can reorder for a language that wants the meeting
	 * first. The row checkbox and the Join button already learned this.
	 */
	const name = copied
		? sprintf(
			/* translators: %s: a meeting title. */
			__( 'Link copied: %s', 'goodmeet' ),
			meeting.title
		)
		: sprintf(
			/* translators: %s: a meeting title. */
			__( 'Copy link: %s', 'goodmeet' ),
			meeting.title
		);

	return (
		<button
			type="button"
			className={ `gmt-am-btn gmt-am-btn--row gmt-am-btn--icon${ copied ? ' is-copied' : '' }` }
			data-tooltip-id="gmt-tip"
			data-tooltip-content={ label }
			onClick={ () => {
				copyText( meeting.settings.url || '' ).then( ( ok ) => {
					if ( ! ok ) {
						return;
					}

					setCopied( true );
					clearTimeout( timer.current );
					timer.current = setTimeout( () => setCopied( false ), 1800 );
				} );
			} }
			/* The name carries the meeting, so hearing it out of context still
			   says which row was copied - the same rule the rest of the row
			   follows. It changes to the past tense once it has happened,
			   which is the only confirmation a screen reader gets. */
			aria-label={ name }
		>
			{ copied ? (
				<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
					<path d="m20 6-11 11-5-5" />
				</svg>
			) : (
				<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
					<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.5 1.5" />
					<path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.5-1.5" />
				</svg>
			) }
		</button>
	);
}

function RowMenu( { meeting, onDelete } ) {
	const [ open, setOpen ] = useState( false );
	const [ copied, setCopied ] = useState( '' );
	const wrapper = useRef( null );
	const trigger = useRef( null );
	const panel = useRef( null );
	const timer = useRef( null );

	/*
	 * `role="menu"` is a promise, and this one was not being kept.
	 *
	 * The role tells a screen reader that arrow keys move between the items,
	 * that Home and End jump to the ends, and that Escape closes and hands
	 * focus back. None of that was implemented: opening left focus on the
	 * trigger, arrows did nothing, Escape closed the panel and dropped focus
	 * to the top of the document, and Tab walked out of an open menu into the
	 * page behind it. A menu that announces a keyboard model it does not have
	 * is worse than four plain buttons, because it tells people to press keys
	 * that do not work.
	 *
	 * The functions below are the model, and they are the whole reason this
	 * component holds refs.
	 */
	const items = () => ( panel.current
		? [ ...panel.current.querySelectorAll( '[role="menuitem"]' ) ]
		: [] );

	const focusItem = ( index ) => {
		const list = items();

		if ( ! list.length ) {
			return;
		}

		/* Wraps at both ends, which is what a menu does. */
		const at = ( index + list.length ) % list.length;
		list[ at ].focus();
	};

	/* Closing always says where focus goes, because otherwise it goes nowhere. */
	const close = ( { restoreFocus = true } = {} ) => {
		setOpen( false );

		if ( restoreFocus && trigger.current ) {
			trigger.current.focus();
		}
	};

	useEffect( () => {
		if ( ! open ) {
			return undefined;
		}

		/* The first item, once React has painted the panel. */
		const raf = window.requestAnimationFrame( () => focusItem( 0 ) );

		const onDocument = ( event ) => {
			if ( wrapper.current && ! wrapper.current.contains( event.target ) ) {
				/* A click elsewhere is already choosing where to go, so taking
				   focus back would fight the person doing it. */
				close( { restoreFocus: false } );
			}
		};

		const onKey = ( event ) => {
			const list = items();
			const at = list.indexOf( document.activeElement );

			if ( 'Escape' === event.key ) {
				event.preventDefault();
				close();
				return;
			}

			/* Tab leaves the menu, so the menu closes rather than letting focus
			   walk out of an open panel into the row behind it. */
			if ( 'Tab' === event.key ) {
				close( { restoreFocus: false } );
				return;
			}

			if ( 'ArrowDown' === event.key ) {
				event.preventDefault();
				focusItem( at + 1 );
				return;
			}

			if ( 'ArrowUp' === event.key ) {
				event.preventDefault();
				focusItem( at - 1 );
				return;
			}

			if ( 'Home' === event.key ) {
				event.preventDefault();
				focusItem( 0 );
				return;
			}

			if ( 'End' === event.key ) {
				event.preventDefault();
				focusItem( list.length - 1 );
			}
		};

		document.addEventListener( 'mousedown', onDocument );
		document.addEventListener( 'keydown', onKey );

		return () => {
			window.cancelAnimationFrame( raf );
			document.removeEventListener( 'mousedown', onDocument );
			document.removeEventListener( 'keydown', onKey );
		};
	}, [ open ] );

	useEffect( () => () => clearTimeout( timer.current ), [] );

	const flash = ( what ) => {
		setCopied( what );
		clearTimeout( timer.current );
		timer.current = setTimeout( () => setCopied( '' ), 1800 );
	};

	return (
		<>
			{ /*
			  * One labelled action and one menu, and nothing else.
			  *
			  * Copy link and View page were icon buttons on the row, put there
			  * because both were three interactions deep in the menu. That was
			  * right when the row had two controls. It stopped being right when
			  * Edit arrived: four controls on every row, of which three were
			  * unlabelled glyphs, repeated down twenty rows - eighty things to
			  * look past to read a list of meetings.
			  *
			  * So the row keeps the action people come here to perform, and the
			  * rest go back behind the dots with names on them. Copy link is one
			  * click further away than it was; a list you can read is worth that.
			  */ }
			<div className="gmt-am-menu" ref={ wrapper }>
				<button
					type="button"
					ref={ trigger }
					className="gmt-am-menu__toggle"
					data-tooltip-id="gmt-tip"
					data-tooltip-content={ __( 'More actions', 'goodmeet' ) }
					aria-expanded={ open }
					/* "menu", not "true": the panel it opens is a role="menu",
					   and saying so is what tells a screen reader to expect the
					   arrow keys rather than a plain popup. */
					aria-haspopup="menu"
					onClick={ () => ( open ? close() : setOpen( true ) ) }
				>
					<span aria-hidden="true">•••</span>
					<span className="gmt-am-sr">
						{ sprintf(
							/* translators: %s: a meeting title. */
							__( 'More actions for %s', 'goodmeet' ),
							meeting.title
						) }
					</span>
				</button>

				{ open && (
					<div
						className="gmt-am-menu__panel"
						role="menu"
						ref={ panel }
						/* Named after the meeting it acts on, so a screen reader
						   announcing the menu says which row it belongs to. */
						aria-label={ sprintf(
							/* translators: %s: a meeting title. */
							__( 'Actions for %s', 'goodmeet' ),
							meeting.title
						) }
					>
						{ /* Copy meeting link is not repeated here. It sits on the row
						     now, one press away, and an item that duplicates a control
						     six pixels to its left only makes the menu longer to read. */ }
						<a
							role="menuitem"
							href={ meeting.settings.url }
							target="_blank"
							rel="noopener noreferrer"
							/* Opens a new tab, so focus stays in this document
							   and belongs back on the control that was pressed. */
							onClick={ () => close() }
						>
							{ __( 'View meeting page', 'goodmeet' ) }
						</a>

						<button
							type="button"
							role="menuitem"
							onClick={ () => {
								copyText( shortcodeFor( meeting, isProActive() ) ).then( ( ok ) => {
									if ( ok ) {
										flash( 'shortcode' );
									}
								} );
							} }
						>
							{ 'shortcode' === copied ? __( 'Shortcode copied', 'goodmeet' ) : __( 'Copy shortcode', 'goodmeet' ) }
						</button>

						<button
							type="button"
							role="menuitem"
							className="is-danger"
							onClick={ () => {
								/* The confirm dialog takes focus next, so this
								   one does not reach for it on the way out. */
								close( { restoreFocus: false } );
								onDelete( meeting.id );
							} }
						>
							{ __( 'Delete', 'goodmeet' ) }
						</button>
					</div>
				) }
			</div>
		</>
	);
}

export default function MeetingList() {
	const [ meetings, setMeetings ] = useState( [] );
	const [ loading, setLoading ] = useState( true );
	const [ showModal, setShowModal ] = useState( false );
	const [ meetingToDelete, setMeetingToDelete ] = useState( null );
	const [ filter, setFilter ] = useState( 'upcoming' );

	/*
	 * Whether the reader has chosen a tab themselves. Until they have, the
	 * screen is allowed to pick a better opening tab for them once the meetings
	 * arrive - see the effect below. After they have, it never overrides them.
	 */
	const [ filterChosen, setFilterChosen ] = useState( false );
	const [ platform, setPlatform ] = useState( 'all' );
	const [ search, setSearch ] = useState( '' );
	const [ page, setPage ] = useState( 1 );
	const [ selected, setSelected ] = useState( [] );

	/*
	 * One clock for the whole table, ticking every 30 seconds. Each row needs to
	 * know how far away its meeting is, and giving every row its own interval
	 * would put a hundred timers on a page that needs one.
	 */
	const [ now, setNow ] = useState( () => Date.now() );

	useEffect( () => {
		const interval = setInterval( () => setNow( Date.now() ), 30000 );

		return () => clearInterval( interval );
	}, [] );

	const navigate = useNavigate();

	useEffect( () => {
		const fetchMeetings = async () => {
			try {
				const response = await wp.apiFetch( { path: 'goodmeet/v1/meetings', method: 'GET' } );

				if ( Array.isArray( response ) ) {
					setMeetings( response );
				}
			} catch ( error ) {
				// eslint-disable-next-line no-console
				console.error( langString( 'api_error' ), error );
			} finally {
				setLoading( false );
			}
		};

		fetchMeetings();
	}, [] );

	/*
	 * Every meeting is decorated once with the things the table and the filters
	 * both need, rather than each row recomputing its own status on every
	 * render and every filter recomputing it again.
	 */
	const decorated = useMemo(
		() =>
			meetings.map( ( meeting ) => {
				const start = startOf( meeting );

				return {
					meeting,
					start,
					status: statusOf( meeting, now ),
					minutes: durationOf( meeting ),
					webinar: isWebinar( meeting ),
					recurring: isRecurring( meeting ),
					recurrence: meeting.settings.recurrence_option || '',
					/* GoodMeet's form never stores `selected_platform` - there is one
					   platform - so an empty value means Google Meet, not "unknown".
					   Reading it bare left the platform cell blank on every real
					   meeting. */
					platform: meeting.settings.selected_platform || 'google_meet',
					/* Only where a passcode is a thing the platform has. See
					   `takesPasscode`: Teams has no passcode field at all, so
					   every future Teams meeting used to carry a warning that
					   no screen in the plugin could clear. */
					noPassword: takesPasscode( meeting ) && ! meeting.settings.password,
				};
			} ),
		[ meetings, now ]
	);

	/*
	 * Overlaps, computed across the upcoming meetings in start order. This is
	 * the one thing on the screen that catches a mistake other people will see,
	 * and it falls straight out of a start time and a duration.
	 */
	const clashing = useMemo( () => {
		const ids = new Set();
		const future = decorated
			.filter( ( row ) => null !== row.start && 'past' !== row.status )
			.sort( ( a, b ) => a.start - b.start );

		for ( let i = 0; i < future.length - 1; i++ ) {
			const end = future[ i ].start + Math.max( future[ i ].minutes, 1 ) * 60000;

			if ( future[ i + 1 ].start < end ) {
				ids.add( future[ i ].meeting.id );
				ids.add( future[ i + 1 ].meeting.id );
			}
		}

		return ids;
	}, [ decorated ] );

	const needsAttention = ( row ) =>
		clashing.has( row.meeting.id ) || 'undated' === row.status || ( 'past' !== row.status && row.noPassword );

	const counts = useMemo(
		() => ( {
			all: decorated.length,
			upcoming: decorated.filter( ( row ) => 'upcoming' === row.status || 'today' === row.status || 'live' === row.status ).length,
			today: decorated.filter( ( row ) => 'today' === row.status || 'live' === row.status ).length,
			past: decorated.filter( ( row ) => 'past' === row.status ).length,
			attention: decorated.filter( needsAttention ).length,

			/*
			 * `upcomingMinutes` and `attentionCauses` used to be computed here.
			 * Both existed only to caption a figure in the statistics band, and
			 * both walked the whole decorated list to do it - four extra passes
			 * per render for two lines of text that are no longer on the screen.
			 */
		} ),
		[ decorated, clashing ]
	);

	/*
	 * Open on a tab that has something in it.
	 *
	 * Upcoming is the right default for a site that is being used - the next
	 * thing is what you came for. But a site whose meetings are all in the past
	 * would open on "Nothing here" while its data sat one tab away, which reads
	 * as an empty plugin rather than as an empty filter. Falling back to All
	 * shows the meetings that exist.
	 *
	 * Runs only until the reader picks a tab themselves, and only once the
	 * fetch has resolved - before that every count is zero and the fallback
	 * would fire on every install.
	 */
	useEffect( () => {
		if ( loading || filterChosen || counts.upcoming > 0 || counts.all < 1 ) {
			return;
		}

		setFilter( 'all' );
	}, [ loading, filterChosen, counts.upcoming, counts.all ] );

	const visible = useMemo( () => {
		const term = search.trim().toLowerCase();

		const matches = decorated.filter( ( row ) => {
			if ( 'upcoming' === filter && ! [ 'upcoming', 'today', 'live' ].includes( row.status ) ) {
				return false;
			}

			if ( 'today' === filter && ! [ 'today', 'live' ].includes( row.status ) ) {
				return false;
			}

			if ( 'past' === filter && 'past' !== row.status ) {
				return false;
			}

			if ( 'attention' === filter && ! needsAttention( row ) ) {
				return false;
			}

			if ( 'all' !== platform && row.platform !== platform ) {
				return false;
			}

			if ( term && ! row.meeting.title.toLowerCase().includes( term ) ) {
				return false;
			}

			return true;
		} );

		/*
		 * Sorted on the timestamp, never on a formatted string. Upcoming views
		 * put the soonest first, because the next thing is what you came for;
		 * past views put the most recent first, for the same reason.
		 */
		const undatedLast = ( a, b ) => {
			if ( null === a.start && null === b.start ) {
				return 0;
			}

			if ( null === a.start ) {
				return 1;
			}

			if ( null === b.start ) {
				return -1;
			}

			return 'past' === filter ? b.start - a.start : a.start - b.start;
		};

		return matches.sort( undatedLast );
	}, [ decorated, filter, platform, search, clashing ] );

	const totalPages = Math.max( 1, Math.ceil( visible.length / PER_PAGE ) );
	const currentPage = Math.min( page, totalPages );
	const rows = visible.slice( ( currentPage - 1 ) * PER_PAGE, currentPage * PER_PAGE );

	useEffect( () => {
		setPage( 1 );
		setSelected( [] );
	}, [ filter, platform, search ] );


	const confirmDelete = async () => {
		const bulk = null === meetingToDelete;
		const ids = bulk ? selected : [ meetingToDelete ];

		setShowModal( false );

		try {
			if ( bulk ) {
				await wp.apiFetch( {
					path: 'goodmeet/v1/meetings/delete-multiple',
					method: 'DELETE',
					data: { ids },
				} );
				toast.success( <Trashed count={ ids.length } /> );
			} else {
				const response = await wp.apiFetch( {
					path: `goodmeet/v1/meetings/${ meetingToDelete }`,
					method: 'DELETE',
				} );

				if ( response.deleted ) {
					toast.success( <Trashed count={ 1 } /> );
				} else {
					toast.error( langString( 'meeting_delete_failed' ) );
					return;
				}
			}

			setMeetings( ( previous ) => previous.filter( ( meeting ) => ! ids.includes( meeting.id ) ) );
			setSelected( [] );
		} catch ( error ) {
			// eslint-disable-next-line no-console
			console.error( langString( 'api_error' ), error );
			toast.error( langString( 'meeting_delete_failed' ) );
		} finally {
			setMeetingToDelete( null );
		}
	};

	if ( loading ) {
		return <Spinner />;
	}

	if ( ! meetings.length ) {
		/*
		 * No logo strip here.
		 *
		 * MeetingHub shows five platform marks, because choosing between them is
		 * the thing its empty state has to answer. This plugin has one platform,
		 * so a row of one logo says nothing the page title has not, and 'Works
		 * with Google Meet' under a button reading Create meeting is a sentence
		 * nobody needs to read.
		 */
		return (
			<div className="gmt-am">
				<EmptyState
					icon={ <CameraGlyph /> }
					tone="brand"
					title={ langString( 'no_meetings_yet' ) }
					description={ __(
						'Pick a time. GoodMeet creates the Meet link and the calendar event.',
						'goodmeet'
					) }
					action={
						<Link className="gmt-am-btn gmt-am-btn--primary" to="/meeting/create">
							{ langString( 'create_new_meeting' ) }
						</Link>
					}
				/>
			</div>
		);
	}

	const allOnPageSelected = rows.length > 0 && rows.every( ( row ) => selected.includes( row.meeting.id ) );
	const someOnPageSelected = rows.some( ( row ) => selected.includes( row.meeting.id ) );

	/*
	 * "Some, but not all" has to be set as a DOM property.
	 *
	 * `indeterminate` is not an HTML attribute, so there is no JSX prop for it -
	 * React will not put it on the element and it cannot be expressed in the
	 * markup at all. Without this the select-all reads as empty while three of
	 * eight meetings are picked, which is the one state it exists to report.
	 *
	 * A callback ref rather than useRef plus useEffect, because everything from
	 * here down runs after the `loading` and `! meetings.length` early returns
	 * above. A hook placed here is skipped on the renders that return early and
	 * runs on the ones that do not, which changes the hook count between renders
	 * and takes the whole list down with it. A callback ref is not a hook, and
	 * it fires on every commit, so it cannot fall out of step.
	 */
	const markPartial = ( el ) => {
		if ( el ) {
			el.indeterminate = someOnPageSelected && ! allOnPageSelected;
		}
	};

	return (
		<div className="gmt-am">
			{ /*
			  * One tooltip for the screen.
			  *
			  * Anything here can opt in with `data-tooltip-id="gmt-tip"` and a
			  * `data-tooltip-content`, which is why the icon buttons no longer
			  * carry a `title`: the browser's own tooltip arrives late, in a grey
			  * slab, in a font nobody chose, and cannot be styled at all.
			  *
			  * The delays are the same as the settings hints use. 140ms open is
			  * what stops a row of marks flashing at somebody who is only moving
			  * the pointer across them; 80ms close keeps a deliberate hover from
			  * feeling sticky.
			  */ }
			<Tooltip
				id="gmt-tip"
				place="top"
				offset={ 8 }
				delayShow={ 140 }
				delayHide={ 80 }
				className="gmt-tip"
				classNameArrow="gmt-tip__arrow"
			/>

			{ /*
			  * The statistics band is gone, and only the live strip survived it.
			  *
			  * Of its four figures, "Upcoming" and "Needs attention" printed the
			  * same label and the same number as the filter tabs sitting directly
			  * beneath them - the same fact twice, 190px apart, and the tab was
			  * the copy you could act on. "This month" was the one genuine
			  * analytic and had nowhere else to go; "Registrations" was a padlock
			  * on a page that already ends in an upgrade band.
			  *
			  * A summary that repeats the navigation under it is not a summary,
			  * it is the same screen printed twice.
			  */ }
			<LiveNow />

			<div className="gmt-am-toolbar">
				<div className="gmt-am-tabs" role="tablist">
					{ FILTERS.map( ( entry ) => (
						<button
							key={ entry.id }
							type="button"
							role="tab"
							aria-selected={ filter === entry.id }
							className={ `gmt-am-tab${ filter === entry.id ? ' is-active' : '' }${
								'attention' === entry.id && counts.attention > 0 ? ' is-warning' : ''
							}` }
							onClick={ () => {
								setFilterChosen( true );
								setFilter( entry.id );
							} }
						>
							{ entry.label() }
							<span className="gmt-am-tab__count">{ counts[ entry.id ] }</span>
						</button>
					) ) }
				</div>

				<div className="gmt-am-tools">
					<input
						type="search"
						className="gmt-am-search"
						placeholder={ __( 'Search meetings', 'goodmeet' ) }
						value={ search }
						onChange={ ( event ) => setSearch( event.target.value ) }
						aria-label={ __( 'Search meetings by title', 'goodmeet' ) }
					/>

					{ /*
					  * No platform filter. This plugin ships one platform, so a control
					  * offering to narrow the list to it would never change what is shown.
					  */ }

					{ /*
					  * "Add new" joins the two controls it belongs with.
					  *
					  * It was alone on the header row while search and the platform
					  * filter sat on the row below, so three controls acting on one
					  * list were spread across two lines with the tabs in between.
					  * Last in the group and the only filled one, so it still reads
					  * as the primary action rather than a third filter.
					  *
					  * The plus leads the label, because it is the thing the eye
					  * lands on and "add" is what it means. Trailing it would read
					  * as a result rather than an action. `aria-hidden`, because
					  * "Add new" already names the control - a plus with its own
					  * accessible name would announce the button twice.
					  */ }
					<Link className="gmt-am-btn gmt-am-btn--primary gmt-am-tools__add" to="/meeting/create">
						<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" focusable="false" aria-hidden="true">
							<path d="M12 5v14" />
							<path d="M5 12h14" />
						</svg>
						{ langString( 'add_new' ) }
					</Link>
				</div>
			</div>

			{ selected.length > 0 && (
				<div className="gmt-am-bulk">
					<span>
						{ sprintf(
							/* translators: %s: a number of meetings. */
							_n( '%s meeting selected', '%s meetings selected', selected.length, 'goodmeet' ),
							selected.length
						) }
					</span>

					<button
						type="button"
						className="gmt-am-btn gmt-am-btn--danger"
						onClick={ () => {
							setMeetingToDelete( null );
							setShowModal( true );
						} }
					>
						{ __( 'Delete selected', 'goodmeet' ) }
					</button>
				</div>
			) }

			{ /*
			  * What the tab, the platform picker and the search box just did,
			  * said out loud.
			  *
			  * All three quietly replace the rows underneath them. On screen the
			  * counts in the tabs move and the table redraws, so the change is
			  * obvious; to a screen reader nothing happened at all - focus stays
			  * on the control that was used, and the part of the page that
			  * changed is somewhere else entirely.
			  *
			  * Outside the empty/table branch below on purpose, so "no meetings"
			  * is announced as readily as twelve of them.
			  *
			  * `polite` waits for a gap rather than interrupting, and it carries
			  * the count and nothing else: somebody who just typed into a search
			  * box knows what they searched for and wants to know how many came
			  * back.
			  */ }
			<span className="gmt-am-sr" role="status" aria-live="polite">
				{ sprintf(
					/* translators: %s: a number of meetings. */
					_n( '%s meeting', '%s meetings', visible.length, 'goodmeet' ),
					visible.length
				) }
			</span>

			{ rows.length < 1 ? (
				<EmptyState
					compact
					tone="neutral"
					icon={ 'attention' === filter ? <CheckGlyph /> : <SearchGlyph /> }
					title={
						'attention' === filter
							? __( 'Nothing needs attention', 'goodmeet' )
							: __( 'No meetings match this view', 'goodmeet' )
					}
					description={
						'attention' === filter
							? __(
								'No clashes, no missing passwords, nothing undated. This list is clean.',
								'goodmeet'
							)
							: __(
								'Nothing here matches the tab, platform and search you have set.',
								'goodmeet'
							)
					}
					secondary={
						'attention' === filter ? null : (
							<button
								type="button"
								className="gmt-am-btn gmt-am-btn--quiet"
								onClick={ () => {
									setFilterChosen( true );
									setFilter( 'all' );
									setPlatform( 'all' );
									setSearch( '' );
									setPage( 1 );
								} }
							>
								{ __( 'Clear filters', 'goodmeet' ) }
							</button>
						)
					}
				/>
			) : (
				/*
				 * `is-picking` is on once anything is selected, and it holds every
				 * row's box open.
				 *
				 * Without it, picking a second meeting would mean hunting for a
				 * control that only appears under the pointer, one row at a time.
				 * The first pick is the signal that this is now what the screen is
				 * for, so the rest stop hiding.
				 */
				<div
					className={ `gmt-am-table${ selected.length > 0 ? ' is-picking' : '' }` }
					role="table"
				>
					<div className="gmt-am-head" role="row">
						{ /*
						  * The checkbox is back in a slot of its own at the head of the
						  * row.
						  *
						  * It briefly lived inside the platform tile, swapping the logo
						  * out on hover. That saved a column and cost the thing the
						  * column was there to show: the moment you reached for a row,
						  * the one mark telling you which app it runs on disappeared.
						  * A control should not be built out of the information beside
						  * it.
						  *
						  * It still hides at rest - an empty slot costs nothing to look
						  * at, where a column of empty boxes is the first thing the eye
						  * meets - and appears on hover, on focus, and once anything is
						  * picked.
						  */ }
						<span role="columnheader" className="gmt-am-cell gmt-am-cell--check">
							<input
								type="checkbox"
								className="gmt-am-box"
								ref={ markPartial }
								checked={ allOnPageSelected }
								onChange={ () =>
									setSelected(
										allOnPageSelected ? [] : rows.map( ( row ) => row.meeting.id )
									)
								}
								aria-label={ __( 'Select every meeting on this page', 'goodmeet' ) }
							/>
						</span>

						{ /*
						  * Header copy: a noun per column, naming what is in it.
						  *
						  * "When" became "Starts", which is the fact in the cell - a
						  * column of start times, not a column of vague temporal
						  * relation.
						  *
						  * No Platform column. MeetingHub needs one because it runs five
						  * platforms; every GoodMeet meeting is Google Meet, so the
						  * column would repeat the same logo on every row.
						  */ }
						<span role="columnheader" className="gmt-am-cell gmt-am-cell--main">
							{ __( 'Meeting', 'goodmeet' ) }
						</span>
						<span role="columnheader" className="gmt-am-cell gmt-am-cell--type">
							{ __( 'Type', 'goodmeet' ) }
						</span>
						<span role="columnheader" className="gmt-am-cell gmt-am-cell--when">
							{ __( 'Starts', 'goodmeet' ) }
						</span>
						<span role="columnheader" className="gmt-am-cell gmt-am-cell--actions">
							<span className="gmt-am-sr">{ langString( 'actions' ) }</span>
						</span>
					</div>

					{ rows.map( ( row ) => {
						const { meeting, start, status, minutes, webinar, recurring } = row;
						const clash = clashing.has( meeting.id );

						return (
							<div
								className={ `gmt-am-row is-${ status }${
									selected.includes( meeting.id ) ? ' is-picked' : ''
								}` }
								role="row"
								key={ meeting.id }
							>
								<span role="cell" className="gmt-am-cell gmt-am-cell--check">
									<input
										type="checkbox"
										className="gmt-am-box"
										checked={ selected.includes( meeting.id ) }
										onChange={ () =>
											setSelected( ( previous ) =>
												previous.includes( meeting.id )
													? previous.filter( ( id ) => id !== meeting.id )
													: [ ...previous, meeting.id ]
											)
										}
										aria-label={ sprintf(
											/* translators: %s: a meeting title. */
											__( 'Select %s', 'goodmeet' ),
											meeting.title
										) }
									/>
								</span>

								<span role="cell" className="gmt-am-cell gmt-am-cell--main">
									<span className="gmt-am-main__text">
									<button
										type="button"
										className="gmt-am-title"
										onClick={ () => navigate( `/meeting/edit/${ meeting.id }` ) }
									>
										{ meeting.title }
									</button>

									<span className="gmt-am-sub">
										{ /*
										  * What is left under the title once platform and type
										  * have columns of their own: how long it runs, and the
										  * two things that are wrong with it.
										  *
										  * The duration leads and carries no separator dot,
										  * because there is now nothing in front of it to
										  * separate it from.
										  */ }
										{ minutes > 0 ? (
											duration( minutes )
										) : (
											<span className="gmt-am-sub__muted">
												{ __( 'No duration', 'goodmeet' ) }
											</span>
										) }

										{ /*
										  * No separator dot before a pill. The dot exists to part
										  * two runs of plain text; a chip already has an edge of
										  * its own, and a dot in front of it just adds a speck.
										  */ }
										{ row.noPassword && 'past' !== status && (
											<span className="gmt-am-flag">{ __( 'No password', 'goodmeet' ) }</span>
										) }

										{ clash && (
											<span className="gmt-am-flag is-clash">{ __( 'Overlaps', 'goodmeet' ) }</span>
										) }
									</span>
									</span>
								</span>

								{ /*
								  * Type only. The repeat glyph that used to sit beside this
								  * chip has moved to the Starts column and become words - see
								  * `repeatLabel`.
								  */ }
								<span role="cell" className="gmt-am-cell gmt-am-cell--type">
									<span className={ `gmt-am-kind${ webinar ? ' is-webinar' : '' }` }>
										{ webinar ? __( 'Webinar', 'goodmeet' ) : __( 'Meeting', 'goodmeet' ) }
									</span>
								</span>

								<span role="cell" className="gmt-am-cell gmt-am-cell--when">
									{ null === start ? (
										<span className="gmt-am-when is-muted">{ __( 'Not scheduled', 'goodmeet' ) }</span>
									) : (
										<>
											{ /*
											  * A real `<time>`, because the visible words are
											  * relative and the row carried no absolute date
											  * anywhere. "Tomorrow, 4:41 AM" is the friendliest
											  * thing to read and the least useful thing to copy,
											  * quote in a ticket, or hand to anything that parses
											  * a page - and a screen reader got only that phrase
											  * too. `datetime` puts the instant back without
											  * changing a pixel.
											  */ }
											<time
												className="gmt-am-when"
												dateTime={ new Date( start ).toISOString() }
											>
												{ `${ dateLabel( start, now ) }, ${ timeLabel( start ) }` }
											</time>

											{ /*
											  * The relative caption appears only when it says
											  * something the line above it does not.
											  *
											  * "in 2 days" under "Tue, 2 Sep" is worth the row;
											  * "in 5 hours" under "Today" is the same instant
											  * rendered twice, and it was rendered twice on every
											  * row within a day of now - which is most of the rows
											  * anyone is looking at.
											  *
											  * "live now" has gone from here too, now that the
											  * status column says Live one cell to the left. Two
											  * cells on one row reporting the same state is the
											  * same duplication this caption already avoids for
											  * dates, and the pill is the one that can be scanned
											  * down a column.
											  */ }
											{ /*
											  * One caption, and three things compete for it.
											  * The order is what each one is worth.
											  *
											  * 1. Live. The only state the timestamp above
											  *    cannot imply, because "running now" needs the
											  *    duration too. It is also the only one anybody
											  *    has to act on immediately.
											  * 2. The cadence, for a recurring meeting. Written
											  *    down nowhere else on the screen.
											  * 3. The relative day, which is the weakest of the
											  *    three - it is the date above, restated - so it
											  *    yields to either of the others and stays away
											  *    entirely when the date already says Today or
											  *    Tomorrow.
											  *
											  * Two captions under one time would be a paragraph
											  * in a table cell, which is why they queue rather
											  * than stack.
											  */ }
											{ 'live' === status ? (
												<span className="gmt-am-rel is-live">
													<span className="gmt-am-rel__dot" aria-hidden="true" />
													{ __( 'Live now', 'goodmeet' ) }
												</span>
											) : recurring ? (
												<span className="gmt-am-rel is-repeat">
													{ repeatLabel( row.recurrence ) }
												</span>
											) : (
												! isNamedDay( start, now ) && (
													<span className="gmt-am-rel">{ relativeLabel( start, now ) }</span>
												)
											) }
										</>
									) }
								</span>

								<span role="cell" className="gmt-am-cell gmt-am-cell--actions">
									{ /*
									  * A button only when there is something to press.
									  *
									  * Every row used to carry "Open", which went to the public
									  * meeting page - the same destination as "View meeting page"
									  * in the menu beside it. Two controls, one URL, on every
									  * row. The title is already the way into a meeting, so the
									  * duplicate is gone and the button is kept for the one case
									  * that is urgent and has no other route: joining something
									  * that is running now.
									  *
									  * It leads the cluster rather than following Edit. Joining
									  * is the most urgent thing on a live row, and putting the
									  * one loud control on the outside leaves the two quiet icon
									  * buttons sitting together on the inside, which is the
									  * grouping the eye actually reads.
									  *
									  * The accessible name is one whole string, not "Join" plus
									  * a screen-reader span. The span held `__( ' %s' )`, which
									  * has no translatable content: a translator sees a space and
									  * a placeholder and can do nothing with it, and the two
									  * halves could not be reordered for a language that needs
									  * the title first. Same pattern as the row checkbox above.
									  */ }
									{ 'live' === status ? (
										<a
											className="gmt-am-btn gmt-am-btn--row is-live"
											href={ meeting.settings.url }
											target="_blank"
											rel="noopener noreferrer"
											aria-label={ sprintf(
												/* translators: %s: a meeting title. */
												__( 'Join %s', 'goodmeet' ),
												meeting.title
											) }
										>
											{ __( 'Join', 'goodmeet' ) }
										</a>
									) : (
										/*
										 * Holds the width Join would have taken, so the two
										 * controls after it sit at the same place on every row.
										 *
										 * Without it Edit moved 46px sideways the moment a
										 * meeting went live, and a column of controls that
										 * shifts as you read down it is most of why this cell
										 * looked disorderly. Reserving with a copy of the real
										 * label rather than a fixed pixel width keeps it correct
										 * in a language where "Join" is a longer word.
										 *
										 * `visibility: hidden` rather than a class that only
										 * paints nothing: it takes the space, takes no clicks,
										 * and is gone from the accessibility tree.
										 */
										<span className="gmt-am-btn gmt-am-btn--row gmt-am-join-slot" aria-hidden="true">
											{ __( 'Join', 'goodmeet' ) }
										</span>
									) }

									{ /*
									  * Edit, as a control rather than as a word.
									  *
									  * It was the meeting's title and nothing else: no affordance
									  * beyond the pointer changing, carrying the action people
									  * came to this screen to perform. Everything else on the row
									  * had a control of its own, so the most common intent was
									  * the only one you had to already know about. That is what
									  * the button fixed, and the button stays.
									  *
									  * The label beside the pencil does not. "Edit" repeated down
									  * twenty rows is a word the reader has already read, and it
									  * was the widest thing in a cell that was overflowing its
									  * own column. The pencil is still a visible, hoverable,
									  * focusable control with an accessible name and a tooltip,
									  * which is the thing that was missing before; only the
									  * repetition is gone.
									  */ }
									<RowCopyLink meeting={ meeting } />

									<button
										type="button"
										className="gmt-am-btn gmt-am-btn--row gmt-am-btn--icon"
										onClick={ () => navigate( `/meeting/edit/${ meeting.id }` ) }
										/* The row's own tooltip rather than the browser's:
										   same delay, same styling and same placement as
										   every other icon control on this screen. */
										data-tooltip-id="gmt-tip"
										data-tooltip-content={ __( 'Edit', 'goodmeet' ) }
										/*
										 * Contextualised, because Zoom Users has its own
										 * "Edit %s" where the %s is a person. One msgid
										 * for both handed a translator a single string
										 * to cover a meeting and a human being, which
										 * several languages inflect differently. The
										 * context splits them into two entries.
										 */
										aria-label={ sprintf(
											/* translators: %s: a meeting title. */
											_x( 'Edit %s', 'meeting', 'goodmeet' ),
											meeting.title
										) }
									>
										<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
											<path d="M12 20h9" />
											<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
										</svg>
									</button>

									<RowMenu
										meeting={ meeting }
										onDelete={ ( id ) => {
											setMeetingToDelete( id );
											setShowModal( true );
										} }
									/>
								</span>
							</div>
						);
					} ) }
				</div>
			) }

			{ totalPages > 1 && (
				<div className="gmt-am-pager">
					<button
						type="button"
						className="gmt-am-btn gmt-am-btn--quiet"
						disabled={ currentPage <= 1 }
						onClick={ () => setPage( currentPage - 1 ) }
					>
						{ langString( 'previous' ) }
					</button>

					<span className="gmt-am-pager__label">
						{ sprintf(
							/* translators: 1: current page, 2: total pages. */
							__( 'Page %1$s of %2$s', 'goodmeet' ),
							currentPage,
							totalPages
						) }
					</span>

					<button
						type="button"
						className="gmt-am-btn gmt-am-btn--quiet"
						disabled={ currentPage >= totalPages }
						onClick={ () => setPage( currentPage + 1 ) }
					>
						{ langString( 'next' ) }
					</button>
				</div>
			) }

			{ showModal && (
				<Modal
					title={
						null === meetingToDelete
							? __( 'Delete these meetings?', 'goodmeet' )
							: __( 'Delete this meeting?', 'goodmeet' )
					}
					/*
					 * What actually happens, because it is final.
					 *
					 * MeetingHub's copy promises the meeting stays in the trash for 30 days.
					 * Not here: goodmeet_delete_meeting() calls wp_delete_post() without
					 * forcing, and WordPress only trashes the core post and page types, so a
					 * goodmeet_meeting is removed outright - and the REST controller deletes
					 * the Google Calendar event first. Promising a trash that does not exist
					 * would be the one sentence on this dialog people rely on and the one that
					 * is wrong.
					 */
					description={
						null === meetingToDelete
							? sprintf(
								/* translators: %s: a number of meetings. */
								_n(
									'Guests can no longer join it, and its Google Calendar event is removed. This cannot be undone.',
									'Guests can no longer join them, and their Google Calendar events are removed. This cannot be undone.',
									selected.length,
									'goodmeet'
								),
								selected.length
							)
							: __( 'Guests can no longer join it, and its Google Calendar event is removed. This cannot be undone.', 'goodmeet' )
					}
					/*
					 * "Delete meeting", not "Delete".
					 *
					 * A destructive button should name what it destroys, so the
					 * label still says what will happen when it is the only thing
					 * being read - which, on a dialog somebody has already decided
					 * about, it usually is.
					 */
					confirmText={
						null === meetingToDelete
							? __( 'Delete meetings', 'goodmeet' )
							: __( 'Delete meeting', 'goodmeet' )
					}
					cancelText={ __( 'Keep it', 'goodmeet' ) }
					onConfirm={ confirmDelete }
					onCancel={ () => {
						setShowModal( false );
						setMeetingToDelete( null );
					} }
				/>
			) }
		</div>
	);
}
