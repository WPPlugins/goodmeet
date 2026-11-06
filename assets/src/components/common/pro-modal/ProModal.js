import React, { useCallback, useEffect, useId, useRef } from 'react';

import Countdown from './Countdown';
import useCountdown from './useCountdown';
import useModalBehavior from './useModalBehavior';

/*
 * The Get Pro popup.
 *
 * Portable on purpose. Nothing in this folder imports from outside it, reads a
 * global, or runs any i18n of its own: every string and URL arrives as a prop,
 * so the component sits in any Sovlix plugin unedited. Styling is one BEM block
 * in pro-modal.css.
 *
 * Two layouts, chosen here: with a clock (a sovlix.com campaign with its timer
 * on), 520 x 458; without one, the card closes up to 400 so it never shows a
 * hole where the clock would be. One primary action, always.
 *
 * A long heading ("GoodMeet Pro is installed but not active") reads better
 * on two balanced lines than as one wide one: `twoLineHeading` moves the line
 * and the button down to make room. Not used together with a clock.
 */

const CloseIcon = () => (
	<svg width="16" height="16" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
		<path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
	</svg>
);

/**
 * @param {Object}   props                   Component props.
 * @param {boolean}  props.isOpen            Whether to render at all.
 * @param {Function} props.onClose           Closes the dialog. Must be stable (useCallback).
 * @param {string}   props.heading           The title, and the dialog's accessible name.
 * @param {boolean}  [props.twoLineHeading]  Wrap the title onto two balanced lines.
 * @param {Object}   props.action            The one button: `{ label, url, title }`.
 * @param {string}   [props.headingIcon]     Image before the title (the flame).
 * @param {string}   [props.artUrl]          Decorative illustration.
 * @param {Object}   [props.line]            Line under the title: `{ lead, ends, endingSoon, icon }`.
 *                                           `ends` and `endingSoon` only for a timed campaign;
 *                                           a line with only `lead` is plain text.
 * @param {string}   [props.endsAt]          A campaign's real end (ISO 8601). Drives the clock,
 *                                           the final stretch and onExpire.
 * @param {boolean}  [props.showClock]       Show the four-box clock (needs endsAt).
 * @param {number}   [props.finalHours]      Length of the final stretch. Default 72.
 * @param {Object}   [props.countdownLabels] `{ days, hours, minutes, seconds }`, translated.
 * @param {string}   [props.tone]            `ember` or `sky`: the seconds colour.
 * @param {Function} [props.onExpire]        Called once the end passes while open.
 * @param {Object}   [props.secondary]       Text link: `{ label, url, newTabHint }`.
 * @param {string}   [props.closeLabel]      Accessible name for the close button.
 * @return {?JSX.Element} The dialog, or null when closed.
 */
export default function ProModal( {
	isOpen,
	onClose,
	heading,
	twoLineHeading = false,
	action,
	headingIcon = '',
	artUrl = '',
	line = null,
	endsAt = '',
	showClock = false,
	finalHours = 72,
	countdownLabels = null,
	tone = 'ember',
	onExpire = null,
	secondary = null,
	closeLabel = 'Close',
} ) {
	const cardRef = useRef( null );
	const closeRef = useRef( null );
	const overlayRef = useRef( null );
	const titleId = useId();
	const lineId = useId();

	// Runs for any campaign while open, clock or not, so an end that passes with
	// the dialog up is noticed either way.
	// Once a minute is enough to notice the end when no clock is on screen.
	const left = useCountdown( { endsAt, active: isOpen && Boolean( endsAt ), every: showClock ? 1000 : 60000 } );
	const isFinal = Boolean( left ) && left.ms <= finalHours * 3600000;
	const hasClock = showClock && Boolean( left ) && Boolean( countdownLabels );

	useEffect( () => {
		if ( isOpen && endsAt && null === left && onExpire ) {
			onExpire();
		}
	}, [ isOpen, endsAt, left, onExpire ] );

	useModalBehavior( {
		isOpen,
		onClose,
		cardRef,
		initialFocusRef: closeRef,
	} );

	/*
	 * Close on the scrim, but only when the gesture began there too: a drag that
	 * starts on the heading and ends past the card edge is a text selection, not
	 * a click on the backdrop.
	 */
	const pressedOnScrim = useRef( false );

	const onPointerDown = useCallback( ( event ) => {
		pressedOnScrim.current = event.target === overlayRef.current;
	}, [] );

	const onClick = useCallback(
		( event ) => {
			if ( pressedOnScrim.current && event.target === overlayRef.current ) {
				onClose();
			}

			pressedOnScrim.current = false;
		},
		[ onClose ]
	);

	if ( ! isOpen ) {
		return null;
	}

	let lineEnd = null;

	if ( line && line.ends ) {
		lineEnd = isFinal ? <span className="pro-modal__soon">{ line.endingSoon }</span> : <span>{ line.ends }</span>;
	}

	const cardClass = [
		'pro-modal__card',
		hasClock ? '' : 'pro-modal__card--compact',
		twoLineHeading && ! hasClock ? 'pro-modal__card--two-line' : '',
		secondary ? '' : 'pro-modal__card--no-link',
		isFinal ? 'is-final' : '',
	]
		.filter( Boolean )
		.join( ' ' );

	return (
		<div
			ref={ overlayRef }
			className={ `pro-modal pro-modal--${ 'sky' === tone ? 'sky' : 'ember' }` }
			role="dialog"
			aria-modal="true"
			aria-labelledby={ titleId }
			aria-describedby={ line ? lineId : undefined }
			onMouseDown={ onPointerDown }
			onClick={ onClick }
		>
			<div ref={ cardRef } className={ cardClass }>
				<button ref={ closeRef } type="button" className="pro-modal__close" aria-label={ closeLabel } onClick={ onClose }>
					<CloseIcon />
				</button>

				{ /* Decorative: the heading says everything this shows. */ }
				{ artUrl && <img className="pro-modal__art" src={ artUrl } alt="" width="389" height="133" /> }

				<h2 className="pro-modal__title">
					{ headingIcon && <img className="pro-modal__title-icon" src={ headingIcon } alt="" width="24" height="24" /> }
					<span id={ titleId } className="pro-modal__title-text">
						{ heading }
					</span>
				</h2>

				{ line && (
					<p id={ lineId } className="pro-modal__line">
						{ line.icon && <img className="pro-modal__line-icon" src={ line.icon } alt="" width="12" height="12" /> }
						<span>
							{ line.lead }
							{ lineEnd && ' - ' }
						</span>
						{ lineEnd }
					</p>
				) }

				{ hasClock && <Countdown left={ left } labels={ countdownLabels } /> }

				<a className="pro-modal__cta" href={ action.url } title={ action.title || undefined }>
					{ action.label }
				</a>

				{ secondary && (
					<a className="pro-modal__secondary" href={ secondary.url } target="_blank" rel="noopener noreferrer" onClick={ onClose }>
						{ secondary.label }
						{ secondary.newTabHint && <span className="pro-modal__sr-only"> { secondary.newTabHint }</span> }
					</a>
				) }
			</div>
		</div>
	);
}
