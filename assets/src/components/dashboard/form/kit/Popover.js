import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { POP_PANEL } from './tokens';

/*
 * The panel that hangs off a control: a calendar, a list of times, a list of
 * options.
 *
 * Rendered into `document.body` rather than next to its trigger, for two
 * reasons that both bite in this plugin specifically. The edit screen wraps
 * every group in a Disclosure, and `DISC_CARD` carries `overflow-hidden` to
 * keep the card's corners round, so a panel rendered inside the row would be
 * cut off at the card's edge. And wp-admin stacks its own furniture - the
 * admin bar, the sticky notices - at z-indexes this screen does not control.
 *
 * A portal means the panel is positioned against the viewport instead, which
 * is why the position is recalculated on scroll and resize: `fixed` coordinates
 * taken once go stale the moment anything moves.
 *
 * `gmt-tw` on the portal's own wrapper is load bearing. Every utility in this
 * build compiles to `.gmt-tw .gmt-<utility>`, so a subtree hanging off
 * `<body>` has no ancestor carrying it and would render completely unstyled.
 * The toaster learned this the same way.
 *
 * Closing is deliberately on `pointerdown` rather than `click`: a click that
 * starts inside the panel and ends outside it is a drag, not a dismissal, and
 * on `click` a text selection inside a search box would close the thing being
 * searched.
 *
 * @param {Object}   props
 * @param {Object}   props.anchorRef The trigger to hang off.
 * @param {boolean}  props.open
 * @param {Function} props.onClose   Called for Escape and for an outside press.
 * @param {string}   [props.label]   Accessible name for the panel.
 * @param {number}   [props.width]   Fixed width. Defaults to the trigger's.
 * @param {string}   [props.className] Extra classes for the panel.
 */
export default function Popover( { anchorRef, open, onClose, label, width = 0, className = '', children } ) {
	const panelRef = useRef( null );
	const [ pos, setPos ] = useState( null );

	/* Position after the panel exists, so its measured height decides whether
	   it opens downwards or flips above the trigger. */
	useLayoutEffect( () => {
		if ( ! open ) {
			setPos( null );
			return undefined;
		}

		const place = () => {
			const anchor = anchorRef.current;
			const panel = panelRef.current;

			if ( ! anchor || ! panel ) {
				return;
			}

			const rect = anchor.getBoundingClientRect();
			const height = panel.offsetHeight;
			const panelWidth = width || Math.max( rect.width, 240 );
			const room = window.innerHeight - rect.bottom;

			/* Below unless it does not fit and there is more room above. */
			const flip = room < height + 12 && rect.top > room;
			const top = flip ? Math.max( 8, rect.top - height - 6 ) : rect.bottom + 6;

			const left = Math.max( 8, Math.min( rect.left, window.innerWidth - panelWidth - 8 ) );

			setPos( { top, left, width: panelWidth } );
		};

		place();

		/* `true` for the capture phase: the scroll that moves this panel is
		   usually on an ancestor, not on the window. */
		window.addEventListener( 'scroll', place, true );
		window.addEventListener( 'resize', place );

		return () => {
			window.removeEventListener( 'scroll', place, true );
			window.removeEventListener( 'resize', place );
		};
	}, [ open, width, anchorRef ] );

	useEffect( () => {
		if ( ! open ) {
			return undefined;
		}

		const onKey = ( event ) => {
			if ( 'Escape' === event.key ) {
				event.stopPropagation();
				onClose();
			}
		};

		const onDown = ( event ) => {
			const panel = panelRef.current;
			const anchor = anchorRef.current;

			if ( panel && panel.contains( event.target ) ) {
				return;
			}

			/* The trigger closes itself on click. Ignoring it here stops the
			   two handlers cancelling each other out into a reopen. */
			if ( anchor && anchor.contains( event.target ) ) {
				return;
			}

			onClose();
		};

		document.addEventListener( 'keydown', onKey, true );
		document.addEventListener( 'pointerdown', onDown, true );

		return () => {
			document.removeEventListener( 'keydown', onKey, true );
			document.removeEventListener( 'pointerdown', onDown, true );
		};
	}, [ open, onClose, anchorRef ] );

	if ( ! open ) {
		return null;
	}

	return createPortal(
		<div className="gmt-tw">
			<div
				ref={ panelRef }
				role="dialog"
				aria-label={ label }
				className={ `${ POP_PANEL } ${ className }`.trim() }
				style={ {
					position: 'fixed',
					top: pos ? pos.top : -9999,
					left: pos ? pos.left : -9999,
					width: pos ? pos.width : 'auto',
					/* Above the admin bar (100000 in wp-admin) and the notices
					   under it, which is the only reason this is a number
					   rather than a class. */
					zIndex: 100010,
					opacity: pos ? 1 : 0,
				} }
			>
				{ children }
			</div>
		</div>,
		document.body
	);
}
