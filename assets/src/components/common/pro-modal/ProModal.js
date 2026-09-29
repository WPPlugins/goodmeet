import React, { useCallback, useId, useRef } from 'react';

import Countdown from './Countdown';
import useCountdown from './useCountdown';
import useModalBehavior from './useModalBehavior';

/*
 * The Pro upgrade modal.
 *
 * Portable on purpose. Nothing in this folder imports from outside it, reads a
 * global, or runs any i18n of its own: every string arrives translated, so the
 * component can sit in a plugin with a different text domain and a different
 * settings object without being edited. Styling is one BEM block in
 * pro-modal.css, re-themed by overriding custom properties on `.pro-modal`.
 *
 * Shape: an illustration, a heading, an optional urgency line and countdown, one
 * button, and an optional text link under it. One primary action, always.
 */

const CloseIcon = () => (
	<svg
		width="11"
		height="11"
		viewBox="0 0 12 12"
		fill="none"
		aria-hidden="true"
		focusable="false"
	>
		<path
			d="M1.5 1.5l9 9M10.5 1.5l-9 9"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
		/>
	</svg>
);

/**
 * @param {Object}   props                Component props.
 * @param {boolean}  props.isOpen         Whether to render at all.
 * @param {Function} props.onClose        Closes the dialog. Must be stable - wrap
 *                                        it in `useCallback`, or the focus trap
 *                                        re-arms on every unrelated render.
 * @param {string}   props.heading        The dialog's title, and its accessible name.
 * @param {Object}   props.action         The one button: `{ label, url, title }`.
 * @param {string}   [props.artUrl]       Decorative illustration. Omit to draw none.
 * @param {string}   [props.urgency]      Supporting line under the heading.
 * @param {Object}   [props.countdown]    Unit labels `{ days, hours, minutes,
 *                                        seconds }`. Omit to hide the clock, which
 *                                        also means no interval is ever started.
 * @param {Object}   [props.secondary]    Text link: `{ label, url, newTabHint }`.
 * @param {string}   [props.closeLabel]   Accessible name for the close button.
 * @return {?JSX.Element} The dialog, or null when closed.
 */
export default function ProModal( {
	isOpen,
	onClose,
	heading,
	action,
	artUrl = '',
	urgency = '',
	countdown = null,
	secondary = null,
	closeLabel = 'Close',
} ) {
	const cardRef = useRef( null );
	const closeRef = useRef( null );
	const overlayRef = useRef( null );

	/*
	 * The heading is the accessible name, by reference rather than by a second
	 * copy of the words. An `aria-label` beside a visible `<h2>` is two strings
	 * that can disagree, and this pair used to: the dialog announced one string
	 * while the heading read another.
	 */
	const titleId = useId();

	const left = useCountdown( { active: isOpen && !! countdown } );

	useModalBehavior( {
		isOpen,
		onClose,
		cardRef,
		initialFocusRef: closeRef,
	} );

	/*
	 * Close on the scrim, but only when the gesture began there too.
	 *
	 * A plain click handler on the overlay closes the dialog when a drag that
	 * started on the heading finishes past the card's edge, which is what happens
	 * every time somebody selects the text. Recording where the pointer went down
	 * is what tells a click on the backdrop apart from a release over it.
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

	return (
		<div
			ref={ overlayRef }
			className="pro-modal"
			role="dialog"
			aria-modal="true"
			aria-labelledby={ titleId }
			onMouseDown={ onPointerDown }
			onClick={ onClick }
		>
			<div ref={ cardRef } className="pro-modal__card">
				<button
					ref={ closeRef }
					type="button"
					className="pro-modal__close"
					aria-label={ closeLabel }
					onClick={ onClose }
				>
					<CloseIcon />
				</button>

				{ /* Decorative: the heading below says everything this shows. */ }
				{ artUrl && (
					<img
						className="pro-modal__art"
						src={ artUrl }
						alt=""
						width="389"
						height="132"
					/>
				) }

				<h2 id={ titleId } className="pro-modal__title">
					{ heading }
				</h2>

				{ urgency && <p className="pro-modal__urgency">{ urgency }</p> }

				{ countdown && left && (
					<Countdown left={ left } labels={ countdown } />
				) }

				<a
					className="pro-modal__cta"
					href={ action.url }
					title={ action.title || undefined }
				>
					{ action.label }
				</a>

				{ secondary && (
					<div className="pro-modal__secondary-wrap">
						{ /*
						  * Off-site, so it opens in a new tab and says so for a
						  * screen reader. The dialog closes behind it: one still
						  * sitting over the screen somebody left reads as a page
						  * that never answered the click.
						  */ }
						<a
							className="pro-modal__secondary"
							href={ secondary.url }
							target="_blank"
							rel="noopener noreferrer"
							onClick={ onClose }
						>
							{ secondary.label }
							{ secondary.newTabHint && (
								<span className="pro-modal__sr-only">
									{ ' ' }
									{ secondary.newTabHint }
								</span>
							) }
						</a>
					</div>
				) }
			</div>
		</div>
	);
}
