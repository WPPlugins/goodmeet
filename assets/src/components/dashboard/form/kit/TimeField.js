import React, { useEffect, useId, useRef, useState } from 'react';
import moment from 'moment-timezone';

import Popover from './Popover';
import zoneOf from './zone';
import { POP_ITEM, POP_ITEM_ACTIVE, POP_ITEM_ON, TRIGGER, TRIGGER_ON } from './tokens';
import { langString } from '../../../../Helpers';

const { __ } = wp.i18n;

/*
 * The clock half of a start time.
 *
 * Fifteen minute steps, which is what meetings are actually booked on. The list
 * is the whole day rather than a set of hours to drill into, because scrolling
 * a list you can see beats opening a second panel, and the value already in the
 * field is scrolled to when it opens.
 *
 * Anything not on the quarter hour still survives: a meeting saved at 14:07
 * shows 2:07 PM on the trigger and simply matches no row in the list. Nothing
 * rounds a value the user did not touch.
 */

const STEP = 15;

export default function TimeField( { id, value, timezone, onChange, disabled = false, labelledBy, clock = false } ) {
	const zone = zoneOf( timezone );

	/*
	 * Two kinds of caller, one control.
	 *
	 * The start time is a moment in a timezone and travels as an ISO string. A
	 * recurrence time is a clock reading - "every Sunday at 17:00" - with no day
	 * attached, and the form stores exactly that. `clock` says which one is
	 * being handed in, and the value goes back out in the shape it arrived.
	 */
	const selected = clock
		? moment.tz( ( value || '00:00' ), 'HH:mm', zone )
		: ( value ? moment.tz( value, zone ) : moment.tz( zone ) );

	const rowId = useId();
	const anchorRef = useRef( null );
	const listRef = useRef( null );
	const [ open, setOpen ] = useState( false );

	const minutesNow = ( selected.hour() * 60 ) + selected.minute();

	/* The row the arrow keys are on. It starts on the value, or on the nearest
	   step below it when the value is off-grid. */
	const [ cursor, setCursor ] = useState( Math.floor( minutesNow / STEP ) * STEP );

	useEffect( () => {
		if ( open ) {
			setCursor( Math.floor( minutesNow / STEP ) * STEP );
		}
	}, [ open ] ); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect( () => {
		if ( ! open || ! listRef.current ) {
			return;
		}

		const row = listRef.current.querySelector( '[data-cursor="true"]' );

		if ( row ) {
			row.scrollIntoView( { block: 'center' } );
		}
	}, [ open, cursor ] );

	const slots = [ ...Array( ( 24 * 60 ) / STEP ).keys() ].map( ( index ) => index * STEP );

	const pick = ( minutes ) => {
		const next = selected.clone()
			.hour( Math.floor( minutes / 60 ) )
			.minute( minutes % 60 )
			.second( 0 );

		onChange( clock ? next.format( 'HH:mm' ) : next.format() );
		setOpen( false );

		if ( anchorRef.current ) {
			anchorRef.current.focus();
		}
	};

	const onKeyDown = ( event ) => {
		const last = ( 24 * 60 ) - STEP;

		const moves = {
			ArrowDown: Math.min( last, cursor + STEP ),
			ArrowUp: Math.max( 0, cursor - STEP ),
			PageDown: Math.min( last, cursor + ( STEP * 4 ) ),
			PageUp: Math.max( 0, cursor - ( STEP * 4 ) ),
			Home: 0,
			End: last,
		};

		if ( undefined !== moves[ event.key ] ) {
			event.preventDefault();
			setCursor( moves[ event.key ] );
			return;
		}

		if ( 'Enter' === event.key || ' ' === event.key ) {
			event.preventDefault();
			pick( cursor );
		}
	};

	const label = ( minutes ) => selected.clone()
		.hour( Math.floor( minutes / 60 ) )
		.minute( minutes % 60 )
		.format( 'h:mm A' );

	return (
		<>
			<button
				type="button"
				id={ id }
				ref={ anchorRef }
				disabled={ disabled }
				onClick={ () => setOpen( ! open ) }
				aria-haspopup="listbox"
				aria-expanded={ open }
				aria-labelledby={ labelledBy }
				className={ `${ TRIGGER } gmt-w-[126px] gmt-flex-none ${ open ? TRIGGER_ON : '' }`.trim() }
			>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="gmt-flex-none gmt-text-slate-500">
					<circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
					<path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
				</svg>

				<span className="gmt-flex-1 gmt-truncate">
					{ selected.format( 'h:mm A' ) }
				</span>
			</button>

			<Popover
				anchorRef={ anchorRef }
				open={ open }
				onClose={ () => setOpen( false ) }
				label={ langString( 'cm_pick_time' ) || __( 'Pick a time', 'goodmeet' ) }
				width={ 148 }
			>
				{ /* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */ }
				<div
					ref={ listRef }
					role="listbox"
					aria-activedescendant={ open ? `${ rowId }-${ cursor }` : undefined }
					tabIndex={ 0 }
					onKeyDown={ onKeyDown }
					className="gmt-max-h-[248px] gmt-overflow-y-auto gmt-outline-none"
				>
					{ slots.map( ( minutes ) => {
						const on = minutes === minutesNow;
						const at = minutes === cursor;

						return (
							<button
								key={ minutes }
								type="button"
								role="option"
								aria-selected={ on }
								id={ `${ rowId }-${ minutes }` }
								data-cursor={ at ? 'true' : 'false' }
								tabIndex={ -1 }
								onClick={ () => pick( minutes ) }
								className={ on ? POP_ITEM_ON : ( at ? POP_ITEM_ACTIVE : POP_ITEM ) }
							>
								{ label( minutes ) }
							</button>
						);
					} ) }
				</div>
			</Popover>
		</>
	);
}
