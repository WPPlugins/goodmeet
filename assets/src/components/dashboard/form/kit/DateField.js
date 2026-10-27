import React, { useEffect, useRef, useState } from 'react';
import moment from 'moment-timezone';

import Popover from './Popover';
import zoneOf from './zone';
/* MOTION_COLORS and RING live in common/tokens; the kit consumes them without
   re-exporting, so they must be imported from their own home. */
import { MOTION_COLORS, RING } from '../../../common/tokens';
import { TRIGGER, TRIGGER_ON } from './tokens';
import { langString } from '../../../../Helpers';

const { __ } = wp.i18n;

/*
 * The day half of a start time.
 *
 * This replaces `react-datetime` on these rows, which asked one control for two
 * different answers - the day and the clock time - through one text box and one
 * pop-up. That is why the field read "09/04/2026 3:16 PM": a format nobody
 * types, holding two facts that are decided at different moments. A meeting is
 * "next Tuesday" first and "at half two" second.
 *
 * The library also brought its own 2015 stylesheet, and restyling a table of
 * `rdtDay` cells to look like the rest of this kit is more code than drawing
 * the grid, not less.
 *
 * The value handed in and out is whatever the form already holds: an ISO string
 * in the meeting's own timezone. Picking a day moves the day and nothing else,
 * so the time survives, which is the same promise the presets above the row
 * make.
 */

/*
 * One background per state, never a base one plus an override.
 *
 * Tailwind emits its utilities in its own order in this build, so a base
 * `bg-transparent` sitting in the same class string as `bg-brand` is a coin
 * toss, not a cascade. It lost: the chosen day rendered as white text on a
 * transparent cell, which is to say as an empty square in the middle of the
 * month.
 */
const CELL = `gmt-flex gmt-items-center gmt-justify-center gmt-w-9 gmt-h-9 gmt-rounded-[10px] gmt-border-0 gmt-text-[13px] gmt-cursor-pointer ${ MOTION_COLORS } ${ RING }`;

const CELL_IDLE = `${ CELL } gmt-bg-transparent gmt-text-slate-700 hover:gmt-bg-slate-100 hover:gmt-text-slate-900`;
const CELL_MUTED = `${ CELL } gmt-bg-transparent gmt-text-slate-400 hover:gmt-bg-slate-100`;
const CELL_ON = `${ CELL } gmt-bg-brand gmt-font-semibold gmt-text-white hover:gmt-bg-[#146C30]`;

/* Today, when today is not the chosen day: a ring rather than a fill, so the
   two never compete for the same meaning. */
const CELL_TODAY = `${ CELL } gmt-bg-white gmt-font-semibold gmt-text-[#146C30] gmt-shadow-[inset_0_0_0_1px_#C6E9D0] hover:gmt-bg-[#F0FAF3]`;

const CELL_OFF = 'gmt-flex gmt-items-center gmt-justify-center gmt-w-9 gmt-h-9 gmt-rounded-[10px] gmt-border-0 gmt-bg-transparent gmt-text-[13px] gmt-text-slate-300 gmt-cursor-not-allowed';

const NAV = `gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-8 gmt-h-8 gmt-rounded-lg gmt-border-0 gmt-bg-transparent gmt-text-slate-600 hover:gmt-bg-slate-100 hover:gmt-text-slate-900 gmt-cursor-pointer ${ MOTION_COLORS } ${ RING }`;

const Chevron = ( { dir } ) => (
	<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
		<path
			d={ 'left' === dir ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6' }
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

export default function DateField( { id, value, timezone, onChange, min, disabled = false, labelledBy } ) {
	const zone = zoneOf( timezone );
	const selected = value ? moment.tz( value, zone ) : moment.tz( zone );

	const anchorRef = useRef( null );
	const gridRef = useRef( null );
	const [ open, setOpen ] = useState( false );
	const [ cursor, setCursor ] = useState( selected );

	/* Reopening starts from the value again, not from wherever the arrow keys
	   were left the last time. */
	useEffect( () => {
		if ( open ) {
			setCursor( value ? moment.tz( value, zone ) : moment.tz( zone ) );
		}
	}, [ open ] ); // eslint-disable-line react-hooks/exhaustive-deps

	/* The focused day owns the tab stop, so the grid is one stop rather than
	   forty two, and the arrow keys move within it. */
	useEffect( () => {
		if ( ! open || ! gridRef.current ) {
			return;
		}

		const active = gridRef.current.querySelector( '[data-cursor="true"]' );

		if ( active ) {
			active.focus();
		}
	}, [ open, cursor ] );

	const floor = min ? moment.tz( min, zone ).startOf( 'day' ) : null;
	const today = moment.tz( zone ).startOf( 'day' );

	const blocked = ( day ) => !! floor && day.isBefore( floor, 'day' );

	const pick = ( day ) => {
		if ( blocked( day ) ) {
			return;
		}

		/* The day moves, the clock does not. */
		const next = day.clone()
			.hour( selected.hour() )
			.minute( selected.minute() )
			.second( 0 );

		onChange( next.format() );
		setOpen( false );

		if ( anchorRef.current ) {
			anchorRef.current.focus();
		}
	};

	const onKeyDown = ( event ) => {
		const step = {
			ArrowLeft: [ -1, 'day' ],
			ArrowRight: [ 1, 'day' ],
			ArrowUp: [ -7, 'day' ],
			ArrowDown: [ 7, 'day' ],
			PageUp: [ -1, 'month' ],
			PageDown: [ 1, 'month' ],
		}[ event.key ];

		if ( step ) {
			event.preventDefault();
			setCursor( cursor.clone().add( step[ 0 ], step[ 1 ] ) );
			return;
		}

		if ( 'Home' === event.key ) {
			event.preventDefault();
			setCursor( cursor.clone().startOf( 'week' ) );
			return;
		}

		if ( 'End' === event.key ) {
			event.preventDefault();
			setCursor( cursor.clone().endOf( 'week' ) );
			return;
		}

		if ( 'Enter' === event.key || ' ' === event.key ) {
			event.preventDefault();
			pick( cursor );
		}
	};

	/* Six rows always, so the panel does not change height between a month
	   that needs five and one that needs six. */
	const first = cursor.clone().startOf( 'month' ).startOf( 'week' );
	const days = [ ...Array( 42 ).keys() ].map( ( offset ) => first.clone().add( offset, 'day' ) );

	const weekdays = [ ...Array( 7 ).keys() ].map( ( offset ) => first.clone().add( offset, 'day' ).format( 'dd' ) );

	return (
		<>
			<button
				type="button"
				id={ id }
				ref={ anchorRef }
				disabled={ disabled }
				onClick={ () => setOpen( ! open ) }
				aria-haspopup="dialog"
				aria-expanded={ open }
				aria-labelledby={ labelledBy }
				className={ `${ TRIGGER } gmt-flex-1 gmt-min-w-0 ${ open ? TRIGGER_ON : '' }`.trim() }
			>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="gmt-flex-none gmt-text-slate-500">
					<rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
					<path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
				</svg>

				<span className="gmt-flex-1 gmt-truncate">
					{ selected.format( 'ddd, D MMM YYYY' ) }
				</span>
			</button>

			<Popover
				anchorRef={ anchorRef }
				open={ open }
				onClose={ () => setOpen( false ) }
				label={ langString( 'cm_pick_date' ) || __( 'Pick a date', 'goodmeet' ) }
				width={ 300 }
				className="gmt-p-3"
			>
				<div className="gmt-flex gmt-items-center gmt-justify-between gmt-mb-2">
					<button
						type="button"
						className={ NAV }
						onClick={ () => setCursor( cursor.clone().subtract( 1, 'month' ) ) }
						aria-label={ langString( 'cm_prev_month' ) || __( 'Previous month', 'goodmeet' ) }
					>
						<Chevron dir="left" />
					</button>

					<span aria-live="polite" className="gmt-text-[13.5px] gmt-font-semibold gmt-text-slate-900">
						{ cursor.format( 'MMMM YYYY' ) }
					</span>

					<button
						type="button"
						className={ NAV }
						onClick={ () => setCursor( cursor.clone().add( 1, 'month' ) ) }
						aria-label={ langString( 'cm_next_month' ) || __( 'Next month', 'goodmeet' ) }
					>
						<Chevron dir="right" />
					</button>
				</div>

				<div className="gmt-grid gmt-grid-cols-7 gmt-gap-y-1 gmt-justify-items-center gmt-mb-1">
					{ weekdays.map( ( name ) => (
						<span key={ name } className="gmt-text-[11px] gmt-font-semibold gmt-uppercase gmt-tracking-[0.04em] gmt-text-slate-500">
							{ name }
						</span>
					) ) }
				</div>

				{ /* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */ }
				{ /*
				  * A group of buttons, not `role="grid"`.
				  *
				  * A grid has to be rows of gridcells, and this is forty two
				  * buttons in a CSS grid. Claiming the role without the shape
				  * tells a screen reader to announce coordinates it will not
				  * find, which is worse than claiming nothing: the buttons
				  * already carry the date, the pressed state and today.
				  */ }
				<div
					ref={ gridRef }
					role="group"
					aria-label={ cursor.format( 'MMMM YYYY' ) }
					onKeyDown={ onKeyDown }
					className="gmt-grid gmt-grid-cols-7 gmt-gap-y-0.5 gmt-justify-items-center"
				>
					{ days.map( ( day ) => {
						const off = blocked( day );
						const on = day.isSame( selected, 'day' );
						const isToday = day.isSame( today, 'day' );
						const outside = ! day.isSame( cursor, 'month' );
						const focused = day.isSame( cursor, 'day' );

						let className = outside ? CELL_MUTED : CELL_IDLE;

						if ( isToday && ! on ) {
							className = CELL_TODAY;
						}

						if ( on ) {
							className = CELL_ON;
						}

						if ( off ) {
							className = CELL_OFF;
						}

						return (
							<button
								key={ day.format( 'YYYY-MM-DD' ) }
								type="button"
								disabled={ off }
								data-cursor={ focused ? 'true' : 'false' }
								tabIndex={ focused ? 0 : -1 }
								aria-current={ isToday ? 'date' : undefined }
								aria-pressed={ on }
								onClick={ () => pick( day ) }
								aria-label={ day.format( 'dddd, D MMMM YYYY' ) }
								className={ className }
							>
								<span aria-hidden="true">{ day.date() }</span>
							</button>
						);
					} ) }
				</div>
			</Popover>
		</>
	);
}
