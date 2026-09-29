import React, { useCallback, useEffect, useRef } from 'react';

const { __ } = wp.i18n;

/*
 * The confirmation before something is destroyed.
 *
 * The version this replaces had its two buttons the wrong way round, and not as
 * a matter of taste: `.cancel-button` was `#f44336` and `.confirm-button` was
 * `#085df2`, so "Keep it" was the red one and "Delete" was the calm blue one.
 * Colour is the fastest signal in a dialog and the only one people read before
 * they have finished the sentence above it - anyone scanning for "avoid the red
 * one" was being aimed straight at Delete. Red now marks the button that
 * destroys, and the way out is quiet.
 *
 * Written in Tailwind against the theme in tailwind.config.js. `important:
 * '.gmt-tw'` scopes every utility behind that class, and a scoping element
 * cannot style itself, so the outermost node here is a bare `.gmt-tw` wrapper
 * and the overlay sits on its child - the pattern the config's own comment sets
 * out. Preflight is off, so the buttons below declare their own border, radius
 * and colours rather than inheriting a reset that never runs.
 *
 * Behaviour the old one did not have:
 *
 *   - `role="alertdialog"` with the title and body wired to it, so a screen
 *     reader announces what is about to happen rather than "dialog".
 *   - Focus moves to the safe button on open. Never to the destructive one: a
 *     dialog that opens with Delete focused turns a stray Enter into a deletion.
 *   - Escape closes it, and Tab is trapped inside the panel.
 *   - Focus returns to whatever opened it.
 *   - The backdrop closes on its own click only. The old handler listened for
 *     `mousedown` anywhere outside the panel, so a drag that began on the text
 *     inside and released outside cancelled the dialog.
 *
 * @param {Object}   props             Component props.
 * @param {string}   props.title       The question, as a question.
 * @param {string}   props.description What will happen, and what is recoverable.
 * @param {string}   props.confirmText Label for the destructive button.
 * @param {Function} props.onConfirm   Runs the destructive action.
 * @param {string}   props.cancelText  Label for the way out.
 * @param {Function} props.onCancel    Closes without acting.
 * @return {JSX.Element} The dialog.
 */
const Modal = ( { title, description, confirmText, onConfirm, cancelText, onCancel } ) => {
	const panel = useRef( null );
	const safeButton = useRef( null );
	const opener = useRef( null );

	// Captured before focus moves, so it can be handed back on close.
	useEffect( () => {
		opener.current = document.activeElement;

		if ( safeButton.current ) {
			safeButton.current.focus();
		}

		return () => {
			if ( opener.current && 'function' === typeof opener.current.focus ) {
				opener.current.focus();
			}
		};
	}, [] );

	const onKeyDown = useCallback(
		( event ) => {
			if ( 'Escape' === event.key ) {
				event.preventDefault();
				onCancel();
				return;
			}

			if ( 'Tab' !== event.key || ! panel.current ) {
				return;
			}

			/*
			 * The trap. Without it Tab walks out of the dialog and into the page
			 * behind it, which is still there and still clickable to a keyboard.
			 */
			const focusable = panel.current.querySelectorAll(
				'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
			);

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
		},
		[ onCancel ]
	);

	return (
		<div className="gmt-tw">
			<div
				className="gmt-fixed gmt-inset-0 gmt-z-[100000] gmt-flex gmt-items-center gmt-justify-center gmt-p-4 gmt-bg-slate-900/50 gmt-backdrop-blur-[2px] gmt-animate-fade"
				onMouseDown={ ( event ) => {
					if ( event.target === event.currentTarget ) {
						onCancel();
					}
				} }
				onKeyDown={ onKeyDown }
			>
				<div
					ref={ panel }
					role="alertdialog"
					aria-modal="true"
					aria-labelledby="gmt-modal-title"
					aria-describedby="gmt-modal-body"
					className="gmt-relative gmt-w-full gmt-max-w-[440px] gmt-rounded-2xl gmt-bg-white gmt-p-6 gmt-shadow-float gmt-animate-panel"
				>
					{ /*
					  * The dismiss is a quiet icon in the corner, not a bright glyph.
					  * It was a 28px blue times sign - the loudest thing in a dialog
					  * whose subject is a deletion.
					  */ }
					<button
						type="button"
						onClick={ onCancel }
						className="gmt-absolute gmt-right-3 gmt-top-3 gmt-inline-flex gmt-h-8 gmt-w-8 gmt-cursor-pointer gmt-items-center gmt-justify-center gmt-rounded-lg gmt-border-0 gmt-bg-transparent gmt-p-0 gmt-text-slate-400 gmt-transition-colors hover:gmt-bg-slate-100 hover:gmt-text-slate-600 focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand"
					>
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" focusable="false" aria-hidden="true">
							<path d="M18 6 6 18M6 6l12 12" />
						</svg>
						<span className="gmt-sr-only">{ __( 'Close', 'goodmeet' ) }</span>
					</button>

					{ /*
					  * The mark says "destructive" before a word is read. Red only
					  * here and on the button it belongs to, so the two read as one
					  * thing rather than as decoration.
					  */ }
					<span
						aria-hidden="true"
						className="gmt-mb-4 gmt-inline-flex gmt-h-11 gmt-w-11 gmt-items-center gmt-justify-center gmt-rounded-full gmt-bg-red-50 gmt-text-red-600"
					>
						<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" focusable="false">
							<path d="M3 6h18" />
							<path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
							<path d="M19 6v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6" />
							<path d="M10 11v6M14 11v6" />
						</svg>
					</span>

					<h2
						id="gmt-modal-title"
						className="gmt-m-0 gmt-text-[18px] gmt-font-semibold gmt-leading-tight gmt-tracking-[-0.01em] gmt-text-slate-900"
					>
						{ title }
					</h2>

					<p
						id="gmt-modal-body"
						className="gmt-mb-0 gmt-mt-2 gmt-text-[13.5px] gmt-leading-relaxed gmt-text-slate-600"
					>
						{ description }
					</p>

					{ /*
					  * The way out sits left of the thing it avoids, so the pointer
					  * meets it first travelling in from the panel, and the
					  * destructive button is never the one under the cursor by
					  * default.
					  */ }
					<div className="gmt-mt-6 gmt-flex gmt-items-center gmt-justify-end gmt-gap-2.5">
						<button
							ref={ safeButton }
							type="button"
							onClick={ onCancel }
							className="gmt-inline-flex gmt-min-h-[44px] gmt-cursor-pointer gmt-items-center gmt-rounded-[10px] gmt-border gmt-border-solid gmt-border-slate-200 gmt-bg-white gmt-px-4 gmt-text-[13.5px] gmt-font-semibold gmt-text-slate-700 gmt-transition-colors hover:gmt-border-slate-300 hover:gmt-bg-slate-50 hover:gmt-text-slate-900 focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand active:gmt-bg-slate-100"
						>
							{ cancelText }
						</button>

						<button
							type="button"
							onClick={ onConfirm }
							className="gmt-inline-flex gmt-min-h-[44px] gmt-cursor-pointer gmt-items-center gmt-rounded-[10px] gmt-border gmt-border-solid gmt-border-red-600 gmt-bg-red-600 gmt-px-4 gmt-text-[13.5px] gmt-font-semibold gmt-text-white gmt-transition-colors hover:gmt-border-red-700 hover:gmt-bg-red-700 hover:gmt-text-white focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-red-700 active:gmt-bg-red-800"
						>
							{ confirmText }
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Modal;
