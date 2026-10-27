import React from 'react';

/*
 * Settings you can see but cannot change yet.
 *
 * The first attempt at this put a lock on the tab itself. That collided with
 * the one other lock on the screen - the Pro badge - so three tabs came out
 * looking like paid features when they are simply a step ahead of the reader.
 * The second attempt was a dismissible line saying the settings would apply
 * later, which is a reminder rather than a flow: it explains the situation and
 * then leaves you in it.
 *
 * This is the third shape and the honest one. Nothing is hidden and nothing is
 * refused: the tabs open, the real settings are underneath, and the notice above
 * them says what to do and carries the button that does it. Seeing what is
 * behind the connection is the reason to make it.
 *
 * The content is `inert`, which is the part that matters and the part usually
 * missed. A blur is a picture of being disabled - by itself the fields stay
 * focusable, so a keyboard lands inside a wall of blurred text with nothing to
 * explain why. `inert` takes the whole subtree out of the tab order and off the
 * accessibility tree in one attribute, and `pointer-events` backs it up for the
 * browsers that are still catching up.
 *
 * @param {Object}   props
 * @param {string}   props.title    What to do, in one line.
 * @param {string}   props.action   The button's words.
 * @param {Function} props.onAction Takes the reader to the screen that connects.
 * @param {Node}     props.children The settings themselves, shown but inert.
 */

function PlugGlyph() {
	return (
		<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false" className="gmt-shrink-0">
			<path d="M7 2.6v4M13 2.6v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
			<path d="M4.6 6.6h10.8v3a5.4 5.4 0 0 1-10.8 0v-3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
			<path d="M10 15v2.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
		</svg>
	);
}

const MhConnectGate = ( { title, action, onAction, children } ) => (
	<div className="gmt-tw">
		{ /*
		  * Above the settings, not floating over them. A panel centred on top of
		  * blurred content reads as a modal the reader has to dismiss; this reads
		  * as the first thing on the page, which is what it is.
		  */ }
		<div
			className={
				'gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-x-4 gmt-gap-y-3 gmt-mb-4 ' +
				'gmt-px-5 gmt-py-4 gmt-rounded-[14px] gmt-bg-brand-50 ' +
				'gmt-shadow-[inset_0_0_0_1px_rgba(24,128,56,0.16)]'
			}
		>
			<span className="gmt-text-brand-600">
				<PlugGlyph />
			</span>

			<p className="gmt-m-0 gmt-flex-1 gmt-min-w-[220px] gmt-font-sans gmt-text-brand-800 gmt-text-sm gmt-font-medium gmt-leading-5">
				{ title }
			</p>

			<button
				type="button"
				onClick={ onAction }
				className={
					'gmt-inline-flex gmt-items-center gmt-justify-center gmt-shrink-0 ' +
					'gmt-min-h-10 gmt-px-5 gmt-border-0 gmt-rounded-lg gmt-cursor-pointer ' +
					'gmt-bg-brand gmt-text-white gmt-font-sans gmt-text-sm gmt-font-semibold ' +
					'hover:gmt-bg-brand-hover hover:gmt-text-white focus:gmt-text-white ' +
					'focus-visible:gmt-outline focus-visible:gmt-outline-2 ' +
					'focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand ' +
					'gmt-transition-colors gmt-duration-200 motion-reduce:gmt-transition-none'
				}
			>
				{ action }
			</button>
		</div>

		{ /*
		  * `inert` as a string, not a boolean: this React does not know the
		  * attribute, and only a string value reaches the DOM intact.
		  */ }
		<div
			inert=""
			aria-hidden="true"
			className="gmt-select-none gmt-pointer-events-none gmt-blur-[2px] gmt-opacity-60"
		>
			{ children }
		</div>
	</div>
);

export default MhConnectGate;
