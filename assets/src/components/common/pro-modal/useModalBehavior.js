import { useEffect } from 'react';

/* What a keyboard can reach, minus anything the layout is currently hiding. */
const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Everything a dialog owes the keyboard and the page behind it.
 *
 * Five concerns, one hook, because all five begin when the dialog opens and end
 * when it closes: initial focus, Escape, the tab trap, focus restore, and the
 * scroll lock. Split across separate effects they drift apart, and the one that
 * matters most - restoring focus to whatever opened the dialog - only works if it
 * is captured in the same effect that later gives it back.
 *
 * `onClose` must be stable. If the caller rebuilds it every render, this effect
 * tears down and re-runs on every unrelated state change: focus is yanked back to
 * the initial element mid-interaction, and `opener` is recaptured as that element,
 * so focus is never restored to the control that actually opened the dialog. Wrap
 * it in `useCallback`.
 *
 * @param {Object}  options                  Options.
 * @param {boolean} options.isOpen           Whether the dialog is mounted and visible.
 * @param {Function} options.onClose         Closes the dialog. Must be stable.
 * @param {Object}  options.cardRef          Ref to the dialog panel, for the tab trap.
 * @param {Object}  options.initialFocusRef  Ref to the element focused on open.
 * @return {void}
 */
export default function useModalBehavior( {
	isOpen,
	onClose,
	cardRef,
	initialFocusRef,
} ) {
	useEffect( () => {
		if ( ! isOpen ) {
			return undefined;
		}

		/*
		 * Whatever had focus is the control that opened this. Focus goes back to
		 * it on close, so a keyboard user is returned to the switch they pressed
		 * rather than to the top of the document.
		 *
		 * The ancestor chain is captured with it, because the opener is not
		 * always still there to go back to. A control can open this dialog and
		 * remove itself in the same gesture - DriveHub's module picker closes
		 * itself and opens this - and focusing a detached node silently does
		 * nothing, which drops focus onto <body>. The next Tab then restarts at
		 * the very top of the document, which is exactly the place a keyboard
		 * user had just navigated away from.
		 *
		 * On close the first ancestor still in the document is focused instead,
		 * so the reader resumes inside the region they were working in.
		 */
		const active = document.activeElement;

		/*
		 * `<body>` is not an opener. When the control that opened this dialog is
		 * removed in the same gesture, React has already detached it by the time
		 * this effect runs, and `document.activeElement` has fallen back to the
		 * body - so there is nothing to hand focus to and the check has to be for
		 * a real element, not merely a non-null one.
		 */
		const opener = active && active !== document.body ? active : null;

		/*
		 * The dialog's own ancestors, as the fallback.
		 *
		 * Taken from the panel rather than from the opener, because the opener
		 * may already be gone while the tree this dialog was rendered into is
		 * still standing. The first few entries unmount with the dialog; the ones
		 * past them are the host app's containers, and the nearest of those still
		 * in the document is where a reader should resume.
		 */
		const ancestors = [];

		for (
			let node = cardRef.current && cardRef.current.parentElement;
			node && node !== document.body;
			node = node.parentElement
		) {
			ancestors.push( node );
		}

		if ( initialFocusRef && initialFocusRef.current ) {
			initialFocusRef.current.focus();
		}

		const onKeyDown = ( event ) => {
			if ( 'Escape' === event.key ) {
				onClose();
				return;
			}

			if ( 'Tab' !== event.key || ! cardRef.current ) {
				return;
			}

			/*
			 * `offsetParent` is the visibility test. A selector alone collects
			 * controls inside a branch the dialog is not currently rendering, and
			 * tab then lands on something nobody can see.
			 */
			const focusable = [
				...cardRef.current.querySelectorAll( FOCUSABLE ),
			].filter( ( el ) => null !== el.offsetParent );

			if ( ! focusable.length ) {
				return;
			}

			const first = focusable[ 0 ];
			const last = focusable[ focusable.length - 1 ];

			if ( event.shiftKey && document.activeElement === first ) {
				event.preventDefault();
				last.focus();
			} else if ( ! event.shiftKey && document.activeElement === last ) {
				event.preventDefault();
				first.focus();
			}
		};

		document.addEventListener( 'keydown', onKeyDown );

		/*
		 * The page behind a modal must not scroll.
		 *
		 * Hiding the overflow also takes the scrollbar away, and the page then
		 * widens into the space it used to occupy - a 15px jump on Windows,
		 * happening right behind a scrim where it is perfectly visible. The
		 * gutter is measured and given back as padding so nothing moves.
		 *
		 * Both previous inline values are restored rather than cleared, so a host
		 * that was already locking scroll or padding the body for its own reasons
		 * is not quietly reset by this dialog closing.
		 */
		const previousOverflow = document.body.style.overflow;
		const previousPadding = document.body.style.paddingRight;
		const gutter = window.innerWidth - document.documentElement.clientWidth;

		document.body.style.overflow = 'hidden';

		if ( gutter > 0 ) {
			const current = parseFloat(
				window.getComputedStyle( document.body ).paddingRight
			) || 0;

			document.body.style.paddingRight = `${ current + gutter }px`;
		}

		return () => {
			document.removeEventListener( 'keydown', onKeyDown );
			document.body.style.overflow = previousOverflow;
			document.body.style.paddingRight = previousPadding;

			if ( opener && opener.isConnected && 'function' === typeof opener.focus ) {
				opener.focus();
				return;
			}

			const fallback = ancestors.find( ( node ) => node.isConnected );

			if ( ! fallback ) {
				return;
			}

			/*
			 * A container is not focusable on its own, so it is made so and left
			 * that way.
			 *
			 * `tabindex="-1"` is programmatic focus only - it is explicitly not a
			 * tab stop, which is the same mechanism a skip-link target uses - so
			 * leaving it costs the keyboard order nothing. Taking it off again
			 * after the call is what costs something: removing the attribute from
			 * the element that currently holds focus blurs it, and focus lands
			 * back on <body>, which is the bug this branch exists to prevent.
			 */
			if ( ! fallback.hasAttribute( 'tabindex' ) ) {
				fallback.setAttribute( 'tabindex', '-1' );
			}

			fallback.focus();
		};
	}, [ isOpen, onClose, cardRef, initialFocusRef ] );
}
