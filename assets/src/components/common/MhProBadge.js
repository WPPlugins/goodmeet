import React from 'react';
import { langString } from '../../Helpers';

/*
 * The paid tier, in one place.
 *
 * It was six copies of a `<span className="gmt-pro-tag">` across the switch,
 * the select, the input, the creatable select and two report screens, styled
 * from a stylesheet three of them could not reach - two of the six carried
 * inline `style` objects to patch the difference back out.
 *
 * What it looked like: a flat amber pill, then a glossy amber pill. Both were
 * the same shape and weight as the neutral "Upcoming" chip beside them, only
 * yellower, so the one chip on the screen that is selling something read as a
 * warning label. The gloss made it worse - a highlight-and-bevel gold badge is
 * the house style of about 2009.
 *
 * This one borrows the authority the screen already has: the ink of the black
 * button on the Connect tab, with the gold as the type rather than the ground.
 * Dark on a light page is rare enough to carry weight at 19px, and it holds
 * that weight at twenty-two instances down a settings list without turning the
 * page yellow.
 *
 * `gmt-tw` rides on the wrapper rather than an ancestor, because Tailwind's
 * scope has to be a *parent* of the utilities and this badge has to work in
 * places that never heard of the settings cards - the report tables included.
 * The wrapper is layout-free for the same reason: it inherits whatever gap or
 * margin its host row already sets.
 *
 * @param {Object}   props
 * @param {Function} [props.onClick]   Opens the upgrade dialog. Without one the
 *                                     badge is a caption, not a control, and it
 *                                     says so by not taking focus.
 * @param {string}   [props.className] Positioning from the host, e.g. the
 *                                     absolute placement the input and select
 *                                     variants rely on.
 */

/*
 * A closed padlock, and deliberately not a spark or a crown.
 *
 * A spark is the house mark of machine-generated interface art, and on a badge
 * that already had a gradient and an inner highlight it made the whole thing
 * look auto-produced. A crown asserts a tier and says nothing else.
 *
 * The lock is the only one of the three that answers the question the row
 * actually raises: the switch beside it will not move, and this is why. The
 * shackle is drawn closed, because it is.
 */
function LockGlyph() {
	return (
		<svg
			width="9"
			height="10"
			viewBox="0 0 10 11"
			fill="none"
			aria-hidden="true"
			focusable="false"
			className="gmt-shrink-0"
		>
			{ /* The shackle: a stroke rather than a filled shape, so it stays open
			     at 9px instead of blocking up into a lump. */ }
			<path
				d="M2.9 4.4V3.2a2.1 2.1 0 0 1 4.2 0v1.2"
				stroke="currentColor"
				strokeWidth="1.25"
				strokeLinecap="round"
			/>
			{ /*
			  * Body and keyhole as one path with an even-odd fill, so the hole is
			  * genuinely transparent. Drawing it as a circle in the ground colour
			  * was quicker and wrong: the ground moves to #16294A on hover, and a
			  * hard-coded hole would have sat there as a stale dark dot.
			  */ }
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M2.7 4.4h4.6a1.5 1.5 0 0 1 1.5 1.5v2.9a1.5 1.5 0 0 1-1.5 1.5H2.7a1.5 1.5 0 0 1-1.5-1.5V5.9a1.5 1.5 0 0 1 1.5-1.5Zm2.3 2a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9Z"
				fill="currentColor"
			/>
		</svg>
	);
}

const MhProBadge = ( { onClick, className = '' } ) => {
	const interactive = 'function' === typeof onClick;

	/*
	 * Flat.
	 *
	 * The gradient and the inner highlight went the same way as the spark. A
	 * vertical gradient with a light top edge is bevelling - it was the look of
	 * a button in 2009 and it is the look of a generated badge now, and three
	 * effects stacked on an object 19px tall is two more than it can carry.
	 *
	 * What is left is the plugin's own ink, flat, with the gold doing all the
	 * work as type. One solid colour reads as deliberate at this size in a way
	 * that a gradient never does.
	 */
	const face = [
		'gmt-inline-flex gmt-items-center gmt-gap-[5px]',
		'gmt-h-[19px] gmt-px-2 gmt-border-0 gmt-rounded',
		'gmt-bg-[#0A1B33] gmt-text-[#F0C271]',
		'gmt-font-sans gmt-text-[10px] gmt-font-bold gmt-uppercase',
		'gmt-tracking-[0.08em] gmt-leading-none gmt-whitespace-nowrap',
		'gmt-transition-colors gmt-duration-200',
	].join( ' ' );

	const live = interactive
		? [
			'gmt-cursor-pointer',

			/* The whole face lifts one step rather than growing a shadow. */
			'hover:gmt-bg-[#16294A] hover:gmt-text-[#F6D08A]',
			'active:gmt-bg-[#0A1B33]',
			'focus-visible:gmt-outline focus-visible:gmt-outline-2',
			'focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand',
			'motion-reduce:gmt-transition-none',
		].join( ' ' )
		: 'gmt-cursor-default motion-reduce:gmt-transition-none';

	const label = (
		<>
			<LockGlyph />
			{ langString( 'pro' ) }
		</>
	);

	return (
		<span className={ `gmt-tw ${ className }`.trim() }>
			{ interactive ? (
				<button type="button" className={ `${ face } ${ live }` } onClick={ onClick }>
					{ label }
				</button>
			) : (
				<span className={ `${ face } ${ live }` }>{ label }</span>
			) }
		</span>
	);
};

export default MhProBadge;
