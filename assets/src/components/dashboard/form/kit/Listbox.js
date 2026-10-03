import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

import Popover from './Popover';
import { INPUT, POP_ITEM, POP_ITEM_ACTIVE, POP_ITEM_ON, TRIGGER, TRIGGER_ON } from './tokens';
import { langString } from '../../../../Helpers';

const { __ } = wp.i18n;

/*
 * A dropdown for a list worth looking at.
 *
 * The native `<select>` is the right control for a short list and the wrong one
 * for the timezone row, which holds well over a hundred options behind a menu
 * that cannot be styled, cannot be searched, and on Windows opens as a plain
 * scrolling column somewhere near the control. Finding "Asia/Dhaka" in it means
 * scrolling past a hundred rows or knowing to type fast enough for the
 * platform's own typeahead.
 *
 * So the long lists get this: the same box, a panel that matches the rest of
 * the kit, and a filter as soon as the list is long enough to need one. Short
 * lists keep the native control, which is better than anything hand-built - it
 * is one tab stop, it opens on the platform's own gesture, and on a phone it is
 * the system wheel.
 *
 * The filter is plain substring matching over the label. No fuzzy scoring: a
 * timezone list is a list of names people already know, and a match that
 * reorders itself while you type is harder to hit than one that only shrinks.
 */

/*
 * Anything that is not a segmented control comes here.
 *
 * The threshold was eight, on the reasoning that a native select is the better
 * control for a short list - one tab stop, the platform's own gesture, the
 * system wheel on a phone. All true, and all beside the point on this screen:
 * two to four options that fit are already a segmented control, so what a
 * native select actually rendered here was everything that did not fit that
 * rule - the weekday row, the recurrence patterns, the duration minutes, the
 * host list with its long labels - each opening a Windows menu in the middle of
 * a form that looks nothing like one.
 *
 * Four is the count that matters: a four-option list only reaches a select at
 * all when its labels are too long to sit in a segmented control, and at that
 * width a system menu is exactly the wrong answer.
 *
 * Three is the same case. At three a list that reached here was still drawn
 * as a native select, so a row like Send updates ("All guests", "Guests
 * outside your organization", "Don't send") opened a system menu, full field
 * width, beside segmented siblings and the kit's own dropdowns.
 *
 * Above the second number a filter earns its place in the panel as well.
 */
export const LONG_LIST = 2;
const FILTER_AT = 12;

export default function Listbox( { id, name, value, onChange, options = [], disabled = false, width = 0, ariaLabel } ) {
	const rowId = useId();
	const anchorRef = useRef( null );
	const listRef = useRef( null );
	const searchRef = useRef( null );

	const [ open, setOpen ] = useState( false );
	const [ query, setQuery ] = useState( '' );
	const [ cursor, setCursor ] = useState( 0 );

	/* Option lists on this screen mix strings and numbers - a select posts
	   strings whatever the source held - so every comparison goes through
	   String() rather than trusting the types to agree. */
	const same = ( a, b ) => String( a ?? '' ) === String( b ?? '' );

	const chosen = options.find( ( option ) => same( option.value, value ) );

	const shown = useMemo( () => {
		const needle = query.trim().toLowerCase();

		if ( ! needle ) {
			return options;
		}

		return options.filter( ( option ) => String( option.label ).toLowerCase().includes( needle ) );
	}, [ options, query ] );

	const filtered = options.length >= FILTER_AT;

	useEffect( () => {
		if ( ! open ) {
			setQuery( '' );
			return;
		}

		const at = options.findIndex( ( option ) => same( option.value, value ) );
		setCursor( at < 0 ? 0 : at );

		if ( filtered && searchRef.current ) {
			searchRef.current.focus();
		} else if ( listRef.current ) {
			listRef.current.focus();
		}
	}, [ open ] ); // eslint-disable-line react-hooks/exhaustive-deps

	/* Keep the keyboard's row in view, including the one it lands on when the
	   filter shortens the list under it. */
	useEffect( () => {
		if ( ! open || ! listRef.current ) {
			return;
		}

		const row = listRef.current.querySelector( '[data-cursor="true"]' );

		if ( row ) {
			row.scrollIntoView( { block: 'nearest' } );
		}
	}, [ open, cursor, query ] );

	const close = () => {
		setOpen( false );

		if ( anchorRef.current ) {
			anchorRef.current.focus();
		}
	};

	const pick = ( option ) => {
		if ( ! option ) {
			return;
		}

		onChange( name, option.value );
		close();
	};

	const onKeyDown = ( event ) => {
		if ( 'ArrowDown' === event.key || 'ArrowUp' === event.key ) {
			event.preventDefault();

			const step = 'ArrowDown' === event.key ? 1 : -1;

			setCursor( Math.max( 0, Math.min( shown.length - 1, cursor + step ) ) );
			return;
		}

		if ( 'Home' === event.key || 'End' === event.key ) {
			event.preventDefault();
			setCursor( 'Home' === event.key ? 0 : shown.length - 1 );
			return;
		}

		if ( 'Enter' === event.key ) {
			event.preventDefault();
			pick( shown[ cursor ] );
			return;
		}

		if ( 'Tab' === event.key ) {
			setOpen( false );
		}
	};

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
				aria-label={ ariaLabel }
				className={ `${ TRIGGER } ${ width ? '' : 'gmt-w-full' } ${ open ? TRIGGER_ON : '' }`.trim() }
				style={ width ? { width } : undefined }
			>
				<span className="gmt-flex-1 gmt-truncate">
					{ chosen ? chosen.label : ( options[ 0 ] ? options[ 0 ].label : '' ) }
				</span>

				<svg
					width="16"
					height="16"
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					className={ `gmt-flex-none gmt-text-slate-500 gmt-transition-transform gmt-duration-150 motion-reduce:gmt-transition-none ${ open ? 'gmt-rotate-180' : '' }`.trim() }
				>
					<path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			</button>

			<Popover
				anchorRef={ anchorRef }
				open={ open }
				onClose={ () => setOpen( false ) }
				label={ ariaLabel }
				width={ width ? Math.max( width, 160 ) : 0 }
			>
				{ filtered && (
					<div className="gmt-p-1 gmt-pb-1.5">
						<input
							ref={ searchRef }
							type="text"
							value={ query }
							onChange={ ( event ) => {
								setQuery( event.target.value );
								setCursor( 0 );
							} }
							onKeyDown={ onKeyDown }
							placeholder={ langString( 'cm_filter' ) || __( 'Type to filter', 'goodmeet' ) }
							aria-label={ langString( 'cm_filter' ) || __( 'Type to filter', 'goodmeet' ) }
							className={ `${ INPUT } gmt-w-full gmt-min-h-9 gmt-text-[13.5px]` }
						/>
					</div>
				) }

				{ /* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */ }
				<div
					ref={ listRef }
					role="listbox"
					aria-activedescendant={ open ? `${ rowId }-${ cursor }` : undefined }
					tabIndex={ filtered ? -1 : 0 }
					onKeyDown={ filtered ? undefined : onKeyDown }
					className="gmt-max-h-[264px] gmt-overflow-y-auto gmt-outline-none"
				>
					{ ! shown.length && (
						<p className="gmt-m-0 gmt-px-2.5 gmt-py-3 gmt-text-[13px] gmt-text-slate-500">
							{ langString( 'cm_no_matches' ) || __( 'Nothing matches that.', 'goodmeet' ) }
						</p>
					) }

					{ shown.map( ( option, index ) => {
						const on = same( option.value, value );
						const at = index === cursor;

						return (
							<button
								key={ String( option.value ) }
								type="button"
								role="option"
								aria-selected={ on }
								id={ `${ rowId }-${ index }` }
								data-cursor={ at ? 'true' : 'false' }
								tabIndex={ -1 }
								onClick={ () => pick( option ) }
								className={ on ? POP_ITEM_ON : ( at ? POP_ITEM_ACTIVE : POP_ITEM ) }
							>
								<span className="gmt-flex-1 gmt-truncate">{ option.label }</span>

								{ on && (
									<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="gmt-flex-none">
										<path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
									</svg>
								) }
							</button>
						);
					} ) }
				</div>
			</Popover>
		</>
	);
}
