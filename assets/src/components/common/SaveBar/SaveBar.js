import React, { useEffect, useRef, useState } from 'react';
import './SaveBar.css';

/**
 * A floating bar that exists only while a form has unsaved changes.
 *
 * Deliberately self-contained: no imports beyond React and its own stylesheet,
 * no build-time variables, no assumptions about the host project's markup,
 * strings or colours. Drop the folder into another codebase and it works.
 *
 * The shape is the point. A strip pinned across the page is the shape of a
 * toolbar - permanent furniture, part of the frame. This is not permanent: it
 * is a message about a temporary state, so it is a compact island that arrives
 * and leaves.
 *
 * It also owns the end of the interaction. The last beat of changing a setting
 * should be a confirmation, not a button still sitting there asking to be
 * pressed again - so it says what happened, in place, and goes. A toast in the
 * opposite corner would ask somebody to look away from the button they just
 * pressed to find out whether it worked.
 *
 * @see README.md
 */

const EXIT_MS = 320;
const HOLD_MS = 2000;

/*
 * Lucide `check` and `undo-2`, on one grid at one weight.
 *
 * Inlined rather than imported so the component has no icon-library
 * dependency. Both are drawn on a 24 grid: a hand-rolled undo arrow here once
 * used `a9 9 0 1 0`, a radius-9 sweep with the large-arc flag, which describes
 * most of a circle 18 units across inside a box 24 units wide. It overflowed,
 * was clipped, and read as a ring with a stray mark.
 */
const ICON = {
	saved: <path d="M20 6 9 17l-5-5" />,
	reverted: (
		<>
			<path d="M9 14 4 9l5-5" />
			<path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
		</>
	),
};

function Glyph( { name, size = 13 } ) {
	return (
		<svg
			width={ size }
			height={ size }
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.8"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			{ ICON[ name ] }
		</svg>
	);
}

function Spinner() {
	return (
		<svg className="savebar__spin" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
			<path d="M21 12a9 9 0 1 1-6.2-8.6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
		</svg>
	);
}

function Chevron( { open } ) {
	return (
		<svg
			className={ `savebar__chevron${ open ? ' is-open' : '' }` }
			width="14"
			height="14"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.4"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			<path d="m6 9 6 6 6-6" />
		</svg>
	);
}

/** English defaults. Every one is overridable through `labels`. */
export const DEFAULT_LABELS = {
	save: 'Save changes',
	saving: 'Saving...',
	discard: 'Discard',

	/*
	 * Functions, not templates, so a host can apply its own plural rules. A
	 * ternary on the word would be wrong in the many languages with more than
	 * two plural forms; a caller with an i18n library should pass _n() here.
	 */
	unsaved: ( n ) => `${ n } unsaved change${ 1 === n ? '' : 's' }`,
	saved: ( n ) => `${ n } change${ 1 === n ? '' : 's' } saved`,
	reverted: ( n ) => `${ n } change${ 1 === n ? '' : 's' } reverted`,
	listTitle: 'Unsaved changes',
};

/**
 * @param {Object}   props
 * @param {Array}    props.changes  `[{ key, label, from, to }]`, usually from useDirtyState.
 * @param {boolean}  props.saving   True while a save is in flight.
 * @param {Function} [props.onSave] Save handler. Return false to suppress the
 *                                  confirmation. Omit it to render the button
 *                                  as `type="submit"` for a form-driven screen.
 * @param {Function} [props.onDiscard] Put the form back. Omitting it hides the
 *                                  Discard button.
 * @param {number}   [props.savedSignal] Bump this when a save succeeds, for
 *                                  screens where the save is owned by a parent
 *                                  form rather than by `onSave`.
 * @param {Object}   [props.labels] Overrides for DEFAULT_LABELS.
 * @param {string}   [props.accent] Any CSS colour. Drives the dot and the
 *                                  primary button.
 * @param {string}   [props.align]  `center` (default) or `end`.
 * @param {string}   [props.className] Extra class on the island.
 */
export default function SaveBar( {
	changes = [],
	saving = false,
	onSave,
	onDiscard,
	savedSignal = 0,
	labels: labelOverrides,
	accent,
	align = 'center',
	className = '',
} ) {
	const labels = { ...DEFAULT_LABELS, ...labelOverrides };

	const [ open, setOpen ] = useState( false );
	const [ flash, setFlash ] = useState( null );
	const [ leaving, setLeaving ] = useState( false );
	const [ busy, setBusy ] = useState( false );
	const timers = useRef( [] );

	const count = changes.length;
	const dirty = 0 < count;

	/*
	 * The count as last worth saying.
	 *
	 * A save empties the list one render before the confirmation is set, and
	 * "0 changes saved" is never the right sentence. Holding the last real
	 * number means the confirmation names the work that was actually done.
	 */
	const lastCount = useRef( 0 );

	useEffect( () => {
		if ( 0 < count ) {
			lastCount.current = count;
		}
	}, [ count ] );

	useEffect( () => () => timers.current.forEach( clearTimeout ), [] );

	// Never restore already open against a different set of changes.
	useEffect( () => {
		if ( ! dirty ) {
			setOpen( false );
		}
	}, [ dirty ] );

	const say = ( tone, message ) => {
		timers.current.forEach( clearTimeout );
		setOpen( false );
		setFlash( { tone, message } );
		setLeaving( false );

		timers.current = [
			setTimeout( () => setLeaving( true ), HOLD_MS ),
			// Forgotten only once it is off screen, so nothing swaps under the fade.
			setTimeout( () => {
				setFlash( null );
				setLeaving( false );
			}, HOLD_MS + EXIT_MS ),
		];
	};

	/* For screens whose parent form owns the save. */
	const firstSignal = useRef( true );

	useEffect( () => {
		if ( ! savedSignal ) {
			return;
		}

		if ( firstSignal.current ) {
			firstSignal.current = false;
		}

		say( 'saved', labels.saved( lastCount.current || 1 ) );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ savedSignal ] );

	const handleSave = async () => {
		const n = count;

		// Held visible across the await, so the island never dips out between
		// the list emptying and the confirmation arriving.
		setBusy( true );

		const ok = await onSave();

		if ( false !== ok ) {
			say( 'saved', labels.saved( n ) );
		}

		setBusy( false );
	};

	const handleDiscard = () => {
		const n = count;

		onDiscard();
		say( 'reverted', labels.reverted( n ) );
	};

	if ( ! dirty && ! flash && ! busy ) {
		return null;
	}

	const showingFlash = flash && ! dirty;
	const style = accent ? { '--savebar-accent': accent } : undefined;

	return (
		<div
			className={ `savebar savebar--${ align }${ showingFlash ? ' is-' + flash.tone : '' }${ leaving ? ' is-leaving' : '' } ${ className }`.trim() }
			style={ style }
			role="status"
		>
			{ /* The list rides above the island, anchored to it, so it opens
			     upward and can never sit over Discard or Save. It is a child of
			     the island for that anchor, with live announcements switched off
			     so editing the list does not read out through the status role. */ }
			{ dirty && open && (
				<div className="savebar-list" role="region" aria-label={ labels.listTitle } aria-live="off">
					<ul>
						{ changes.map( ( change ) => (
							<li key={ change.key }>
								<span className="savebar-list__field">{ change.label }</span>
								<span className="savebar-list__from">{ change.from }</span>
								<span className="savebar-list__arrow" aria-hidden="true">&#8594;</span>
								<span className="savebar-list__to">{ change.to }</span>
							</li>
						) ) }
					</ul>
				</div>
			) }

			{ showingFlash ? (
				<p className="savebar__flash">
					<span className={ `savebar__badge is-${ flash.tone }` }>
						<Glyph name={ flash.tone } />
					</span>
					{ flash.message }
				</p>
			) : (
				<>
					{ /* A quiet pulse rather than a static dot: the island has just
					     arrived and the eye should land on it once, not be nagged. */ }
					<span className="savebar__dot" aria-hidden="true">
						<span className="savebar__ping" />
						<span className="savebar__core" />
					</span>

					<button
						type="button"
						className="savebar__count"
						aria-expanded={ open }
						onClick={ () => setOpen( ! open ) }
					>
						<span>{ labels.unsaved( count ) }</span>
						<Chevron open={ open } />
					</button>

					{ /* Separates what is unsaved from what you can do about it.
					     Without it the count reads as a third button. */ }
					<span className="savebar__sep" aria-hidden="true" />

					{ onDiscard && (
						<button type="button" className="savebar__discard" disabled={ saving || busy } onClick={ handleDiscard }>
							{ labels.discard }
						</button>
					) }

					<button
						type={ onSave ? 'button' : 'submit' }
						className="savebar__save"
						disabled={ saving || busy }
						onClick={ onSave ? handleSave : undefined }
					>
						{ saving || busy ? <Spinner /> : <Glyph name="saved" size={ 15 } /> }
						{ saving || busy ? labels.saving : labels.save }
					</button>
				</>
			) }
		</div>
	);
}
