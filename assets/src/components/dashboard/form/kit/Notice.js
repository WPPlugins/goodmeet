import React from 'react';

import { R_CONTROL, RING } from '../../../common/tokens';
import { langString } from '../../../../Helpers';

/*
 * Something went wrong, said the way a person would say it.
 *
 * This replaces a div that rendered the API's own words inside an `<h3>` with a
 * `<span onClick>` for a close button. Five things were wrong with that, and
 * only the last is cosmetic:
 *
 *   - It printed the platform's raw message. "Invalid access token." is a
 *     sentence Zoom writes for a developer reading a log. It tells the person
 *     running the site nothing about what happened, why, or what to do next.
 *   - It was an `<h3>`, so it announced as a heading and joined the page's
 *     outline. A failure is not a section.
 *   - Nothing carried `role`, so a screen reader never announced it at all. The
 *     message appeared silently for anyone not looking at that part of the page.
 *   - The dismiss control was a `span` with a click handler: not focusable, not
 *     operable from a keyboard, and with no accessible name.
 *   - It was rendered with `dangerouslySetInnerHTML` so that one code path
 *     could append a link, which meant every other path was piping a string
 *     from an external API straight into the DOM as markup.
 *
 * The shape here is the one that answers a person's three questions in order:
 * what happened, why, and what to do about it. The raw text is kept, but as a
 * quiet last line, because it is the thing support will ask for.
 *
 * @param {Object}   props
 * @param {string}   props.tone    'error' for something that failed, 'warn' for
 *                                 something that will fail if nothing changes.
 * @param {string}   props.title   What happened, in the reader's words.
 * @param {string}   props.body    What to do about it. One sentence.
 * @param {Object}   [props.action] `{ label, href }`, the way out.
 * @param {string}   [props.detail] The platform's own words, kept for support.
 * @param {Object}   [props.action] May carry `onClick` in place of `href`, and
 *                                 then renders as a button.
 * @param {Node}     [props.children] Extra content under the action, such as the
 *                                 result of whatever the action checked.
 * @param {Function} [props.onDismiss]
 */

const TONES = {
	/* #B42318 on #FEF3F2 is 6.05:1, and slate-700 on the same ground is 9.52:1. */
	error: {
		ground: 'gmt-bg-[#FEF3F2] gmt-shadow-[inset_0_0_0_1px_rgba(180,35,24,0.18)]',
		accent: 'gmt-text-[#B42318]',
		role: 'alert',
	},
	/* #B45309 on #FFFBEB is 4.84:1, and slate-700 on it is 9.99:1. */
	warn: {
		ground: 'gmt-bg-[#FFFBEB] gmt-shadow-[inset_0_0_0_1px_rgba(180,83,9,0.2)]',
		accent: 'gmt-text-[#B45309]',
		role: 'status',
	},
};

export default function Notice( { tone = 'error', title, body, action, detail, onDismiss, children } ) {
	const style = TONES[ tone ] || TONES.error;

	return (
		<div
			/*
			 * `alert` for a failure, because it has already happened and the
			 * person needs to know now. `status` for a warning, which is polite
			 * and waits for a gap rather than interrupting.
			 */
			role={ style.role }
			className={ `gmt-flex gmt-items-start gmt-gap-3 gmt-mb-3.5 gmt-p-3.5 ${ R_CONTROL } ${ style.ground }` }
		>
			<svg
				width="18"
				height="18"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2.2"
				strokeLinecap="round"
				strokeLinejoin="round"
				className={ `gmt-flex-none gmt-mt-px ${ style.accent }` }
				focusable="false"
				aria-hidden="true"
			>
				<circle cx="12" cy="12" r="9" />
				<path d="M12 8v4.5" />
				<path d="M12 16h.01" />
			</svg>

			<div className="gmt-min-w-0 gmt-flex-1">
				<p className={ `gmt-m-0 gmt-text-[14px] gmt-font-semibold gmt-leading-5 ${ style.accent }` }>
					{ title }
				</p>

				{ body && (
					<p className="gmt-m-0 gmt-mt-1 gmt-text-[13px] gmt-leading-[18px] gmt-text-slate-700">
						{ body }
					</p>
				) }

				{ /*
				  * A link when the way out is a place, a button when it is an
				  * action. `{ onClick }` renders a real button, so a check that
				  * calls an API is operable from the keyboard and announced as a
				  * control rather than dressed up as a link going nowhere.
				  */ }
				{ action && action.onClick && (
					<button
						type="button"
						onClick={ action.onClick }
						disabled={ !! action.disabled }
						className={ `gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-mt-2.5 gmt-h-8 gmt-px-3 ${ R_CONTROL } gmt-border-0 gmt-bg-white gmt-text-[13px] gmt-font-semibold gmt-cursor-pointer gmt-shadow-[inset_0_0_0_1px_rgba(15,23,42,0.12)] hover:gmt-bg-slate-50 disabled:gmt-cursor-not-allowed disabled:gmt-opacity-60 gmt-transition-colors gmt-duration-150 motion-reduce:gmt-transition-none ${ style.accent } ${ RING }` }
					>
						{ action.label }
					</button>
				) }

				{ action && ! action.onClick && (
					<a
						href={ action.href }
						className={ `gmt-inline-block gmt-mt-2 gmt-text-[13px] gmt-font-semibold gmt-underline ${ style.accent } hover:${ style.accent }` }
					>
						{ action.label }
					</a>
				) }

				{ children }

				{ /*
				  * The platform's own words, kept but demoted. It is the string
				  * support will ask for, and it is the one part of this notice
				  * nobody reading it casually needs.
				  */ }
				{ detail && (
					<p className="gmt-m-0 gmt-mt-2 gmt-text-[11.5px] gmt-leading-4 gmt-text-slate-500 gmt-font-mono gmt-break-words">
						{ detail }
					</p>
				) }
			</div>

			{ onDismiss && (
				<button
					type="button"
					onClick={ onDismiss }
					aria-label={ langString( 'dismiss_notice' ) }
					className={ `gmt-flex-none gmt-grid gmt-place-items-center gmt-w-8 gmt-h-8 gmt-rounded-lg gmt-border-0 gmt-bg-transparent gmt-cursor-pointer gmt-text-slate-500 hover:gmt-text-slate-900 hover:gmt-bg-black/5 gmt-transition-colors gmt-duration-150 motion-reduce:gmt-transition-none ${ RING }` }
				>
					<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" focusable="false" aria-hidden="true">
						<path d="M18 6 6 18M6 6l12 12" />
					</svg>
				</button>
			) }
		</div>
	);
}
