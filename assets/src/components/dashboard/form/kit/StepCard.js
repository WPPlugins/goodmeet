import React from 'react';

import { GROUP_SUMMARY, GROUP_TITLE, HEAD_DIVIDE, PANEL_FLUSH, ROWS } from './tokens';

/*
 * One card inside a step.
 *
 * The rail carries the step's name, a short noun; this carries the question in
 * the reader's own words. They are deliberately different registers: "Access"
 * is what the thing is called, "Who can join?" is what you are answering.
 * Repeating the noun here as a heading would be the same fact twice.
 *
 * A step is usually one of these. It is more than one where the fields split
 * into groups that answer genuinely different questions, which on Jitsi's In
 * meeting step is the difference between a readable screen and twenty switches
 * in an unbroken column.
 *
 * @param {Object} props
 * @param {string} props.title   The question. Ends in a question mark when it
 *                               is one, which is most of the time.
 * @param {string} props.summary One line on what is inside, in the reader's
 *                               words. Optional, and left off where the title
 *                               already says everything.
 * @param {string} [props.note]  A quiet line under the rows. Used once, on the
 *                               first step, to say the rest is optional - which
 *                               is the thing a newcomer has no way to know.
 */
export default function StepCard( { title, summary, note, children } ) {
	return (
		<div className={ `${ PANEL_FLUSH } gmt-mb-3.5` }>
			{ title && (
				<div className="gmt-flex gmt-flex-col gmt-gap-0.5 gmt-px-[18px] gmt-pt-[18px] gmt-pb-[13px]">
					<span className={ GROUP_TITLE }>{ title }</span>
					{ summary && <span className={ GROUP_SUMMARY }>{ summary }</span> }
				</div>
			) }

			{ /*
			  * Four pixels at the bottom, so the card is inset by 18 all round.
			  *
			  * The last row's bottom edge IS the card's bottom edge - measured -
			  * so whatever air the final row leaves under its control is the
			  * card's own bottom inset. ROW now sets 14px of that, and the sides
			  * are 18px, so these four close the gap rather than papering over
			  * one: 18 top, 18 bottom, 18 left, 18 right.
			  *
			  * Here rather than on ROW or ROWS, because ROWS also wraps `Branch`,
			  * where a bottom pad would open a gap in the middle of a card
			  * instead of at its end.
			  */ }
			<div className={ `${ ROWS } gmt-pb-1 ${ title ? HEAD_DIVIDE : '' }` }>
				{ children }
			</div>

			{ note && (
				<p className="gmt-m-0 gmt-px-[18px] gmt-py-3 gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-500 gmt-shadow-[inset_0_1px_0_#F1F5F9]">
					{ note }
				</p>
			) }
		</div>
	);
}
