import React, { useId, useState } from 'react';

import { MOTION_COLORS, RING } from '../../../common/tokens';
import { DISC_CHEVRON, GROUP_SUMMARY, HEAD_DIVIDE, ROW_LINE, ROWS } from './tokens';

/*
 * A few secondary rows folded away at the foot of a card.
 *
 * `Disclosure` is a card of its own, which is right between cards and too
 * heavy inside one. This is the same behaviour as a row: one quiet button
 * with a chevron, and the rows it opens directly under it.
 *
 * The rows stay mounted and are hidden with `hidden`, so a closed group still
 * submits its fields exactly as before. The layout class goes on only while
 * open, for the reason spelled out above `DISC_PANEL`.
 *
 * @param {Object}      props
 * @param {string}      props.label    The button's words, e.g. "More options".
 * @param {string}      [props.summary] What is inside, in a few words.
 * @param {JSX.Element} props.children The rows.
 */
export default function MoreRows( { label, summary, children } ) {
	const [ open, setOpen ] = useState( false );
	const panelId = useId();

	return (
		<>
			<button
				type="button"
				className={ `${ ROW_LINE } gmt-flex gmt-items-center gmt-gap-2 gmt-w-full gmt-min-h-[48px] gmt-px-[18px] gmt-py-3 gmt-m-0 gmt-border-0 gmt-bg-transparent gmt-text-left gmt-cursor-pointer gmt-text-[14px] gmt-font-medium gmt-leading-5 gmt-text-slate-900 hover:gmt-bg-slate-50 active:gmt-bg-slate-100 ${ MOTION_COLORS } ${ RING }` }
				aria-expanded={ open }
				aria-controls={ panelId }
				onClick={ () => setOpen( ( value ) => ! value ) }
			>
				<svg
					className={ `${ DISC_CHEVRON } ${ open ? 'gmt-rotate-90' : '' }` }
					width="16"
					height="16"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.25"
					strokeLinecap="round"
					strokeLinejoin="round"
					focusable="false"
					aria-hidden="true"
				>
					<path d="m9 18 6-6-6-6" />
				</svg>
				<span className="gmt-flex-none gmt-whitespace-nowrap">{ label }</span>
				{ summary && ! open && <span className={ `${ GROUP_SUMMARY } gmt-min-w-0 gmt-font-normal gmt-truncate` }>{ summary }</span> }
			</button>

			<div className={ open ? `${ ROWS } ${ HEAD_DIVIDE }` : '' } id={ panelId } hidden={ ! open }>
				{ children }
			</div>
		</>
	);
}
