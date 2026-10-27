import React, { useState, useEffect, useRef } from 'react';
import '../scss/tailwind.scss';
import '../scss/dashboard/_addon.scss';
import '../scss/settings/frontend-meetings.scss';
import { toast } from 'react-toastify';
import MhubToaster from '../components/common/MhubToaster';
import Spinner from '../components/common/Spinner';
import { isProActive, langString, copyToClipboard, proButtonLabel } from '../Helpers';
import { useGoodmeetAdmin } from './GoodmeetAdminContext';
import PageHeader from '../components/common/PageHeader';
import LockIcon from '../components/common/LockIcon';
import GetProModal from '../components/common/GetProModal';
import EmptyState from '../components/dashboard/EmptyState';
import '../components/dashboard/all-meetings.css';
import MhListbox from '../components/common/MhListbox';

const config = ( typeof window !== 'undefined' && window.goodmeetMeetingsData ) || {};

const SHORTCODE = '[goodmeet_frontend-meeting]';

/* ------------------------------------------------------------------ classes --
 *
 * Tailwind, scoped. `important: '.gmt-tw'` in tailwind.config.js emits every
 * utility as `.gmt-tw .gmt-*` at specificity (0,2,0), which is what lets a
 * label survive wp-admin's `a:active, a:focus, a:hover { color: <scheme blue> }`
 * at (0,1,1). The wrapper carrying `gmt-tw` cannot style itself, so the layout
 * starts one element in.
 *
 * The recipes below exist because a button is one object with six states, and
 * six states spelled out at every call site drift apart within a release. Colour
 * is re-declared on hover and focus rather than inherited, for the same
 * specificity reason.
 *
 * Measured on white unless noted: slate-900 17.85:1, slate-700 10.35:1,
 * slate-600 7.46:1, slate-500 4.76:1, brand 5.02:1, white on brand 5.02:1.
 */

const FOCUS = 'focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand';

const BTN = 'gmt-inline-flex gmt-items-center gmt-justify-center gmt-gap-2 gmt-min-h-[44px] gmt-rounded-[10px] gmt-border-0 gmt-text-[14px] gmt-font-semibold gmt-leading-none gmt-no-underline gmt-cursor-pointer gmt-transition gmt-duration-150 gmt-ease-out motion-reduce:gmt-transition-none';

/* Disabled is slate-600 on slate-200: 6.15:1. Disabled has to read as
   unavailable, not as unreadable. */
const BTN_PRIMARY = BTN + ' gmt-px-5 gmt-bg-brand gmt-text-white gmt-shadow-brand'
	+ ' hover:gmt-bg-brand-700 hover:gmt-text-white hover:gmt-shadow-brand-lift hover:-gmt-translate-y-px'
	+ ' focus-visible:gmt-text-white active:gmt-bg-brand-800 active:gmt-translate-y-0 active:gmt-shadow-brand'
	+ ' disabled:gmt-bg-slate-200 disabled:gmt-text-slate-600 disabled:gmt-shadow-none disabled:gmt-cursor-not-allowed'
	+ ' disabled:hover:gmt-bg-slate-200 disabled:hover:gmt-text-slate-600 disabled:hover:gmt-translate-y-0 '
	+ FOCUS;

/* slate-700 on slate-100: 9.45:1, and 8.40:1 once it hovers to slate-200. */
const BTN_SOFT = BTN + ' gmt-px-4 gmt-bg-slate-100 gmt-text-slate-700'
	+ ' hover:gmt-bg-slate-200 hover:gmt-text-slate-900 active:gmt-bg-slate-300'
	+ ' disabled:gmt-text-slate-600 disabled:gmt-cursor-not-allowed '
	+ FOCUS;

const BTN_QUIET = BTN + ' gmt-px-3 gmt-bg-transparent gmt-text-slate-600'
	+ ' hover:gmt-bg-slate-100 hover:gmt-text-slate-900 active:gmt-bg-slate-200'
	+ ' disabled:gmt-text-slate-500 disabled:gmt-cursor-not-allowed disabled:hover:gmt-bg-transparent '
	+ FOCUS;

/* 44px square, which is the minimum Fitts's-law target for a thumb. */
const BTN_ICON = 'gmt-inline-flex gmt-h-11 gmt-w-11 gmt-flex-none gmt-items-center gmt-justify-center'
	+ ' gmt-rounded-[10px] gmt-border-0 gmt-bg-slate-100 gmt-text-slate-700 gmt-cursor-pointer'
	+ ' gmt-transition gmt-duration-150 motion-reduce:gmt-transition-none'
	+ ' hover:gmt-bg-slate-200 hover:gmt-text-slate-900 active:gmt-bg-slate-300 '
	+ FOCUS;

/*
 * A word that acts.
 *
 * For the two controls that must not compete with anything: Change, which moves
 * the whole feature to another page, and Turn off, which takes it offline. Both
 * are rare and both are consequential, and a filled button beside Copy link is
 * how a reader ends up clicking one by reflex. slate-600 on white measures
 * 7.58:1, and the 44px target is bought with padding that is pulled back out by
 * a negative margin, so the hit area is full size while the word still sits
 * flush with the text around it.
 */
const BTN_LINK = 'gmt-inline-flex gmt-min-h-[44px] gmt-items-center gmt-gap-1 -gmt-mx-2 gmt-px-2'
	+ ' gmt-border-0 gmt-bg-transparent gmt-text-[13px] gmt-font-semibold gmt-text-slate-600 gmt-cursor-pointer'
	+ ' gmt-underline gmt-decoration-slate-300 gmt-underline-offset-[3px]'
	+ ' gmt-transition gmt-duration-150 motion-reduce:gmt-transition-none'
	+ ' hover:gmt-text-slate-900 hover:gmt-decoration-slate-500 active:gmt-text-slate-900'
	+ ' disabled:gmt-text-slate-500 disabled:gmt-cursor-not-allowed disabled:hover:gmt-text-slate-500 '
	+ FOCUS;

/*
 * A 44px square action sitting beside a field.
 *
 * Both of the things done to the address are the same size and the same shape:
 * take a copy of it, or go and look at it. They sit in a row with the field
 * they act on, which is what makes them read as belonging to it rather than to
 * the page.
 *
 * `box-border` is load bearing on the anchor. wp-admin sets `box-sizing:
 * border-box` on button, input, select and textarea and on nothing else, so the
 * same recipe worn by an `<a>` renders taller than one worn by a `<button>`
 * unless it is set here - measured at 54px against 38px when this bit was
 * missed on the old header control.
 *
 * Colour is re-declared on hover and focus rather than inherited, because
 * wp-admin ships `a:active, a:focus, a:hover { color: <scheme blue> }` at
 * (0,1,1) and a scoped utility at (0,2,0) is what beats it.
 */
const ICON_ACTION = 'gmt-box-border gmt-inline-flex gmt-h-11 gmt-w-11 gmt-flex-none gmt-items-center gmt-justify-center'
	+ ' gmt-rounded-[10px] gmt-border gmt-border-solid gmt-cursor-pointer'
	+ ' gmt-transition gmt-duration-150 motion-reduce:gmt-transition-none '
	+ FOCUS;

const ICON_ACTION_REST = ' gmt-border-edge gmt-bg-white gmt-text-slate-700'
	+ ' hover:gmt-bg-slate-50 hover:gmt-text-slate-900 active:gmt-bg-slate-100';

/*
 * The page's own actions, in the corner this admin puts actions in.
 *
 * Both of them act on the address: take a copy of it, or go and look at it.
 * They are the two things done here repeatedly for years after the settings
 * below are set once and left alone, so they belong at the top of the screen
 * rather than inside a card.
 *
 * `box-border` is load bearing. wp-admin sets `box-sizing: border-box` on
 * button, input, select and textarea and on nothing else, so this recipe worn
 * by an `<a>` rendered 54px tall beside the same recipe worn by a `<button>` at
 * 38px until it was set here.
 *
 * #7D8BA1 rather than the `edge` token, because these two are the only controls
 * on the screen sitting on the page ground rather than on a white card, and a
 * boundary has to be distinguishable from both sides of itself: `edge` measures
 * 3.16:1 against the button's own white fill but 2.95:1 against the page, which
 * fails 1.4.11. This grey is 3.45:1 and 3.22:1.
 *
 * Neither is filled brand. Copying a link and opening a page are useful, not
 * decisions, and a solid blue button up here would outrank every control below.
 */
const BTN_HEADER = 'gmt-box-border gmt-inline-flex gmt-items-center gmt-justify-center gmt-gap-2 gmt-min-h-[40px] gmt-px-4'
	+ ' gmt-rounded-[10px] gmt-border gmt-border-solid gmt-bg-white gmt-shadow-card'
	+ ' gmt-text-[13.5px] gmt-font-semibold gmt-leading-none gmt-whitespace-nowrap'
	+ ' gmt-no-underline gmt-cursor-pointer gmt-transition gmt-duration-150 motion-reduce:gmt-transition-none'
	+ ' focus-visible:gmt-shadow-card hover:gmt-no-underline '
	+ FOCUS;

const BTN_HEADER_REST = ' gmt-border-[#7D8BA1] gmt-text-slate-700'
	+ ' hover:gmt-bg-slate-50 hover:gmt-text-slate-900 hover:gmt-border-slate-500'
	+ ' focus-visible:gmt-bg-slate-50 focus-visible:gmt-text-slate-900 active:gmt-bg-slate-100';

/* The success beat, held for 1.6s. emerald-700 on emerald-50 is 5.21:1 and the
   border 3.42:1 against the page. */
const BTN_HEADER_DONE = ' !gmt-bg-emerald-50 gmt-border-emerald-600 gmt-text-emerald-700'
	+ ' hover:gmt-text-emerald-700 focus-visible:gmt-text-emerald-700'
	+ ' gmt-animate-pop motion-reduce:gmt-animate-none';

const HEADLINE = 'gmt-m-0 gmt-p-0 gmt-text-[22px] gmt-font-semibold gmt-leading-[1.25] gmt-tracking-[-0.02em] gmt-text-slate-900';

const ADDRESS = 'gmt-break-words gmt-text-[20px] gmt-font-semibold gmt-leading-[1.3] gmt-tracking-[-0.02em] gmt-text-slate-900';

/* ------------------------------------------------------------------- icons -- */

const icon = ( path, size, width ) => (
	<svg
		width={ size }
		height={ size }
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={ width }
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		focusable="false"
	>
		{ path }
	</svg>
);

const Icons = {
	copy: icon(
		<>
			<rect x="9" y="9" width="12" height="12" rx="2" />
			<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
		</>,
		15,
		1.9
	),
	tick: icon( <path d="M20 6 9 17l-5-5" />, 15, 2.6 ),
	tickLarge: icon( <path d="M20 6 9 17l-5-5" />, 30, 2.6 ),
	open: icon(
		<>
			<path d="M15 3h6v6" />
			<path d="M10 14 21 3" />
			<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
		</>,
		15,
		1.9
	),
	chevron: icon( <path d="m9 18 6-6-6-6" />, 14, 2.2 ),
	plus: icon( <path d="M12 5v14M5 12h14" />, 14, 2.2 ),
	close: icon(
		<>
			<path d="M18 6 6 18" />
			<path d="m6 6 12 12" />
		</>,
		17,
		2.1
	),
	arrow: icon(
		<>
			<path d="M5 12h14" />
			<path d="m12 5 7 7-7 7" />
		</>,
		15,
		2.1
	),

	/* One per row on the overview, in its own tinted tile. Four rows of plain
	   labels read as a form and are told apart only by reading them; a mark
	   gives the eye a left edge to run down. */
	people: icon(
		<>
			<path d="M13 4h3a2 2 0 0 1 2 2v14" />
			<path d="M2 20h3M13 20h9M10 12v.01" />
			<path d="M13 4.56v16.16a1 1 0 0 1-1.24.97L5 20V5.56a2 2 0 0 1 1.52-1.94l4-1A2 2 0 0 1 13 4.56Z" />
		</>,
		16,
		1.9
	),
	file: icon(
		<>
			<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
			<path d="M14 3v5h5" />
		</>,
		16,
		1.9
	),
	link: icon(
		<>
			<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
			<path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
		</>,
		16,
		1.9
	),
	code: icon(
		<>
			<path d="m16 18 6-6-6-6" />
			<path d="m8 6-6 6 6 6" />
		</>,
		16,
		2.1
	),
};

/* ------------------------------------------------------------------- parts --
 *
 * The four pieces the settings screen is built from.
 *
 * It used to be built from `MhSettingsGroup` + `MhSwitcher` + `MhSelect` +
 * `MhDisclosure`, which are written for a platform tab with a dozen rows: the
 * label column is `width: 30%` and the control wrapper caps at 320px, so on a
 * 1600px admin most of every row was empty and four settings still ran the
 * length of the window. That layout is the right answer to thirteen rows and
 * the wrong answer to three.
 *
 * These are deliberately local rather than shared. They exist to make one
 * screen fit its own content; promoting them would only invite the same
 * one-size-fits-all problem from the other direction.
 */

const CARD = 'gmt-rounded-2xl gmt-border gmt-border-solid gmt-border-slate-200 gmt-bg-white gmt-shadow-card';

/*
 * A card's name and the line that says what it governs, at the scale
 * `MhSettingsGroup` already uses on every other settings screen in this plugin:
 * 16px/700 for the title, 13px/400 slate-500 for the summary under it, 3px
 * between them, 18px of padding around the head.
 *
 * The title was 14px/600, which is the row label's own weight one size up - so
 * the card had two voices at nearly the same volume and no first among them.
 * The step to 16px/700 is what makes it read as the name of a section rather
 * than as another label.
 *
 * The summary is the part that answers "what is this for", and every group on
 * the Google Meet tabs already carries one. This screen was the only
 * one that did not.
 */
const CARD_TITLE = 'gmt-m-0 gmt-p-0 gmt-text-[16px] gmt-font-bold gmt-leading-[24px] gmt-tracking-[-0.01em] gmt-text-slate-900';

/* slate-500 is 4.76:1 on the card: a caption, not a second heading. */
const CARD_SUMMARY = 'gmt-m-0 gmt-mt-[3px] gmt-p-0 gmt-text-[13px] gmt-font-normal gmt-leading-[19px] gmt-text-slate-500';

const CARD_HEAD_BOX = 'gmt-flex gmt-flex-wrap gmt-items-center gmt-justify-between gmt-gap-x-6 gmt-gap-y-3'
	+ ' gmt-border-0 gmt-border-b gmt-border-solid gmt-border-slate-100 gmt-px-[18px] gmt-pb-4 gmt-pt-[18px]';

/**
 * A setting: what it is on the left, the control on the right.
 *
 * @param {Object} props
 * @param {string} props.label   The setting's name.
 * @param {string} [props.htmlFor] Id of the control, so the name is clickable.
 * @param {string} [props.hint]  One line, and only where the control's effect
 *                               cannot be worked out by looking at it.
 * @param {React.Node} props.children The control.
 */
/**
 * @param {boolean} [props.muted] The row governs something the master switch has
 *                                turned off. Its text recedes to slate-500,
 *                                4.76:1, which is unavailable rather than
 *                                unreadable - the control itself is separately
 *                                `disabled`, so the look and the behaviour agree.
 */
const Row = ( { label, htmlFor, hint, hintLive, muted, children } ) => (
	<div
		className={
			/*
			 * The label and its control sit next to each other, not at opposite ends
			 * of the card.
			 *
			 * This was `justify-between`, which pins the control to the card's right
			 * edge. That reads well while the card is around 600px and badly the
			 * moment it is not: with the settings card at 952px the label ended at
			 * 230px and its control began at 725px, so every row asked the eye to
			 * cross 590px of nothing to find out what the setting was set to. A
			 * fixed label column and a fixed control column keep the pair together
			 * and let the leftover width be card padding, which is quiet, rather
			 * than a gap, which is not.
			 */
			/*
			 * The row's own metrics, taken from `.gmt-sl-group .gmt-form-group`:
			 * 10px 18px of padding, a 44px floor, and 20px between the label and its
			 * control.
			 *
			 * The horizontal 18px is not cosmetic. The card head is padded 18px and
			 * these rows were padded 20px, so the card's title sat two pixels left of
			 * every label under it - the kind of misalignment nobody names but
			 * everybody feels.
			 */
			'gmt-flex gmt-min-h-[44px] gmt-flex-wrap gmt-items-center gmt-gap-x-5 gmt-gap-y-3 gmt-px-[18px] gmt-py-2.5'
			+ ' gmt-group gmt-transition-colors gmt-duration-150 motion-reduce:gmt-transition-none hover:gmt-bg-slate-100'
		}
	>
		<div className="gmt-w-[240px] gmt-max-w-full gmt-flex-none">
			{ /* A real `label` with `htmlFor`, so the name is part of the target.
			     `gmt-w-auto` is forced because the settings stylesheet still
			     carries `width: 30% !important` for labels, and an !important can
			     only be answered by an !important. */ }
			<label
				htmlFor={ htmlFor }
				/*
				 * 14px at weight 400, which is what `.gmt-sl-group .gmt-form-group >
				 * label` sets for every settings row in this plugin. This was 13.5px
				 * semibold, half a step smaller and two steps heavier - so the labels
				 * read as headings competing with the card title above them, and the
				 * rows looked chunkier than the same rows on the Google Meet tabs.
				 *
				 * A row label does not need weight to be found: it is the only text on
				 * its side of the row, at 17.85:1, with a control opposite it. Weight
				 * is what tells the card's name apart from the settings under it, and
				 * spending it here left nothing for the title to be louder than.
				 */
				/*
				 * 14px / 500 / 20px in slate-800, given as an exact spec off the
				 * screen this one has to sit beside.
				 *
				 * It was 400 in slate-900, taken from `.gmt-sl-group > label` in
				 * settings-list.scss. That rule says 400 and slate-900, so a label
				 * here matched the stylesheet and still did not match the screen -
				 * one more reason to measure the rendered thing rather than read the
				 * rule.
				 *
				 * The two together are a deliberate ink hierarchy rather than two
				 * arbitrary greys: slate-900 is the section's own name, slate-800 is
				 * `$slate-800`, which _tw.scss documents as the ink this plugin uses
				 * for content, at 12.6:1 on a card. The half step of weight is what
				 * lets a label lead its row without competing with the title above it.
				 */
				className={ '!gmt-w-auto gmt-m-0 gmt-block gmt-text-[14px] gmt-font-medium gmt-leading-[20px]' + ( muted ? ' gmt-text-slate-500' : ' gmt-text-slate-800' ) + ( htmlFor ? ' gmt-cursor-pointer' : '' ) }
			>
				{ label }
			</label>

			{ /*
			  * `small.description`'s own numbers: 12.5px at 400, 18px of leading,
			  * 3px under the label, slate-500. This was slate-600 with `leading-snug`
			  * and a 6px gap - close enough to look right on its own and wrong beside
			  * the same line on the Google Meet tabs.
			  *
			  * slate-500 is 4.76:1 on the card, which is the lightest grey that
			  * clears AA for text.
			  */ }
			{ hint && (
				<p
					/*
					 * The switch's line is the only one that changes while the reader is
					 * standing on the page, and what it changes to is the consequence of
					 * the thing they just did. `polite` announces it after the switch's
					 * own state, so a screen reader hears "off" and then why that
					 * matters. Every other hint on the screen is static and gets nothing.
					 */
					aria-live={ hintLive ? 'polite' : undefined }
					/*
					 * 12px under the label, which is what the Google Meet tabs
					 * actually put there - measured, not read off the rule.
					 *
					 * `small.description` sets `margin-top: 3px`, and taking that number
					 * at face value is the mistake. It is a flex child of a label that is
					 * `display: flex; gap: 8px; flex-wrap: wrap`, and it carries
					 * `flex-basis: 100%`, so it wraps to its own line and collects the
					 * 8px row gap as well. Measured on the real markup: label text
					 * bottom 137, description top 149.
					 *
					 * At 3px the pair read as one block and the label stopped leading its
					 * own row, which is what made this screen feel unlike the others even
					 * with every font value identical.
					 */
					className="gmt-m-0 gmt-mt-3 gmt-text-[12.5px] gmt-font-normal gmt-leading-[18px] gmt-text-slate-500 group-hover:gmt-text-slate-600"
				>
					{ hint }
				</p>
			) }
		</div>

		{ /*
		  * 320px, and the number is set by content rather than taste. "Who can
		  * create" shows every role that qualifies, and at 280px "Editor, Author,
		  * Contributor, Subscriber" clipped the moment an administrator granted
		  * the one role most of them will grant. 320px holds it.
		  */ }
		<div className="gmt-w-[320px] gmt-max-w-full gmt-flex-none">{ children }</div>
	</div>
);

/**
 * The switch.
 *
 * Same metrics as `.gmt-switch-field` in settings-list.scss and for the same
 * reasons: 44x24 track, 20px knob, `inset 0 0 0 1px rgba(15,23,42,0.45)` as the
 * off boundary because slate-200 on white is 1.19:1 and WCAG 1.4.11 asks 3:1 of
 * a control's edge, brand fill when on so it is its own boundary. That
 * stylesheet cannot simply be reused: every selector in it starts
 * `.gmt-form-group .input-wrapper`, and this screen has neither.
 *
 * The input is `sr-only`, not hidden, so it keeps its place in the tab order,
 * and the 44x44 label around it is the target.
 *
 * @param {Object} props
 * @param {string} props.id
 * @param {string} props.label   The feature's own name, which is what a screen
 *                               reader should announce. The word printed beside
 *                               the switch is its state, not its name, and a
 *                               control announced as "Live, switch, on" says the
 *                               same thing twice and never says what it governs.
 * @param {boolean} props.checked
 * @param {Function} props.onChange
 * @param {boolean} [props.disabled]
 */
const Switch = ( { id, label, checked, onChange, disabled } ) => (
	<div className="gmt-flex gmt-justify-end">
		<label
			htmlFor={ id }
			className={
				'gmt-relative gmt-inline-flex gmt-h-11 gmt-w-11 gmt-items-center gmt-justify-center'
				+ ( disabled ? ' gmt-cursor-not-allowed' : ' gmt-cursor-pointer' )
			}
		>
			<input
				type="checkbox"
				id={ id }
				className="gmt-peer gmt-sr-only"
				checked={ checked }
				onChange={ onChange }
				disabled={ disabled }
				aria-label={ label }
			/>

			<span
				aria-hidden="true"
				className="gmt-h-6 gmt-w-11 gmt-rounded-full gmt-bg-slate-200 gmt-shadow-[inset_0_0_0_1px_rgba(15,23,42,0.45)] gmt-transition gmt-duration-150 motion-reduce:gmt-transition-none peer-hover:gmt-bg-slate-300 peer-checked:gmt-bg-brand peer-checked:gmt-shadow-none peer-checked:peer-hover:gmt-bg-brand-700 peer-disabled:gmt-opacity-60 peer-focus-visible:gmt-outline peer-focus-visible:gmt-outline-2 peer-focus-visible:gmt-outline-offset-2 peer-focus-visible:gmt-outline-brand"
			/>

			<span
				aria-hidden="true"
				className="gmt-pointer-events-none gmt-absolute gmt-left-0.5 gmt-top-3 gmt-h-5 gmt-w-5 gmt-rounded-full gmt-bg-white gmt-shadow-[0_1px_2px_rgba(15,23,42,0.25)] gmt-transition-transform gmt-duration-150 motion-reduce:gmt-transition-none peer-checked:gmt-translate-x-5"
			/>
		</label>
	</div>
);

/* ------------------------------------------------------------------- modal -- */

/*
 * The wizard's shell.
 *
 * A dialog rather than a section of the page, because a wizard's whole value is
 * that nothing else is competing for the click. Everything below is what makes
 * a dialog an actual dialog rather than a div that looks like one: focus moves
 * in on open and returns to the trigger on close, Tab cycles inside it, Escape
 * closes it, a click on the backdrop closes it, and the page behind cannot
 * scroll. Skip any one of those and a keyboard user is stranded behind an
 * overlay they cannot see.
 *
 * `mousedown` on the backdrop, not `click`: with `click`, a drag that starts
 * inside the panel and releases outside it closes the dialog, which is how
 * somebody selecting an address loses their place.
 */
const SELECTORS = 'button:not([disabled]), a[href], select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const Modal = ( { open, labelledBy, onClose, children } ) => {
	const panelRef = useRef( null );

	useEffect( () => {
		if ( ! open ) {
			return undefined;
		}

		const panel = panelRef.current;
		const returnTo = document.activeElement;
		const items = () => Array.from( panel ? panel.querySelectorAll( SELECTORS ) : [] );
		const first = items()[ 0 ];

		if ( first ) {
			first.focus();
		}

		const onKeyDown = ( event ) => {
			if ( 'Escape' === event.key ) {
				event.stopPropagation();
				onClose();

				return;
			}

			if ( 'Tab' !== event.key ) {
				return;
			}

			const focusable = items();

			if ( ! focusable.length ) {
				return;
			}

			const edge = event.shiftKey ? focusable[ 0 ] : focusable[ focusable.length - 1 ];

			if ( document.activeElement === edge ) {
				event.preventDefault();
				( event.shiftKey ? focusable[ focusable.length - 1 ] : focusable[ 0 ] ).focus();
			}
		};

		document.addEventListener( 'keydown', onKeyDown, true );

		const previousOverflow = document.body.style.overflow;

		document.body.style.overflow = 'hidden';

		return () => {
			document.removeEventListener( 'keydown', onKeyDown, true );
			document.body.style.overflow = previousOverflow;

			if ( returnTo && returnTo.focus ) {
				returnTo.focus();
			}
		};
	}, [ open, onClose ] );

	if ( ! open ) {
		return null;
	}

	return (
		/*
		 * The dialog carries its own Tailwind scope.
		 *
		 * `important: '.gmt-tw'` emits every utility as `.gmt-tw .gmt-*`, so a
		 * mount outside that wrapper gets no styling at all - not degraded, none.
		 * This dialog is rendered from three places and only two of them are
		 * inside `shell()`: the settings overview builds its own container, so
		 * finishing setup dropped the reader onto that branch with the dialog
		 * still open and every class inert. The rail became a numbered list, the
		 * backdrop vanished, and the panel fell into the page flow underneath the
		 * settings groups.
		 *
		 * Fixing it at the call sites would fix it three times and break again at
		 * the fourth. The wrapper cannot style itself, which is why it is an outer
		 * element with nothing on it - the same shape the confirm dialog in
		 * components/dashboard/Modal.js already uses.
		 */
		<div className="gmt-tw">
			<div
				className="gmt-fixed gmt-inset-0 gmt-z-[100000] gmt-flex gmt-items-center gmt-justify-center gmt-bg-slate-900/50 gmt-p-4 gmt-backdrop-blur-[2px] gmt-animate-fade motion-reduce:gmt-animate-none"
				onMouseDown={ ( event ) => {
					if ( event.target === event.currentTarget ) {
						onClose();
					}
				} }
			>
				<div
					ref={ panelRef }
					role="dialog"
					aria-modal="true"
					aria-labelledby={ labelledBy }
					/*
					 * No `overflow-hidden` here.
					 *
					 * It was rounding the panel's corners by clipping, which also
					 * clipped the page picker's popup: measured, the list ran 180px
					 * past the panel and elementFromPoint found nothing at its lower
					 * edge, so the options were not merely hidden but unclickable.
					 *
					 * The corners are rounded by the parts that touch them instead -
					 * the footer below - which costs one class and clips nothing.
					 */
					className="gmt-relative gmt-w-[min(560px,100%)] gmt-rounded-3xl gmt-bg-white gmt-shadow-float gmt-ring-1 gmt-ring-slate-200 gmt-animate-panel motion-reduce:gmt-animate-none"
				>
					{ children }
				</div>
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ glyph -- */

/**
 * One mark for the feature, used on both states.
 *
 * Three things in one object: a camera says meeting, the person inside it says a
 * member rather than an administrator, and the badge says they make it
 * themselves. It is deliberately the same camera silhouette `CameraGlyph` uses
 * on All Meetings - that screen is meetings, this one is meetings members make,
 * and the two marks should read as a family.
 *
 * Duotone rather than a plain outline: the soft fill under the stroke is what
 * makes it read as drawn rather than as a pictogram, at no cost in legibility.
 * Nine drawings were rendered at true tile size before this one was kept,
 * because none of it can be judged from the source - a camera inside a page
 * frame reads as a bank card, two heads inside the camera read as eyes, a
 * sparkle reads as magic rather than as making something, and a crown says which
 * plan while saying nothing about the feature.
 *
 * The plus is white, not the tile's background colour. The badge under it is
 * opaque brand, so white holds at 5.02:1 on it whatever tint the tile is - and
 * the neutral variant of that tile is a different grey, which a knocked-out
 * background colour would have quietly got wrong.
 *
 * The licence state is carried by the button underneath, not by the tile.
 */
/*
 * A schedule with one slot taken.
 *
 * The heading already says members create their own meetings, so the tile does
 * not need to say it a second time in pictures. What it adds is the part the
 * words leave out: a booking has landed in the calendar without anyone here
 * touching it, and the slots under it are still open.
 *
 * It replaces a video camera wearing a plus badge. That drawing had two
 * problems. It named the category rather than this feature, since every meeting
 * screen in the plugin could wear a camera. And a rounded shape with a circled
 * plus welded to one corner is the single most generic mark in the admin
 * dashboard idiom.
 *
 * The taken slot spans the row rather than sitting in a grid of four. Tested
 * against four separate cells at the 24px this actually renders at: the cells
 * blur into a texture, the wide bar stays a bar.
 */
function MemberSlotGlyph() {
	const line = {
		stroke: 'currentColor',
		strokeWidth: 1.7,
		strokeLinecap: 'round',
		strokeLinejoin: 'round',
		fill: 'none',
	};

	/* The open slots. Held back so the taken one is the only solid mass. */
	const open = { fill: 'currentColor', fillOpacity: 0.2, stroke: 'none' };

	return (
		<svg width="24" height="24" viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true">
			{ /* The frame and its two hangers. */ }
			<rect x="2.6" y="4.4" width="18.8" height="17" rx="3.4" { ...line } />
			<path d="M2.6 9.6h18.8" { ...line } />
			<path d="M7.6 2.7v3.3M16.4 2.7v3.3" { ...line } />

			{ /* Taken, and first: the soonest row is where the eye lands. */ }
			<rect x="5.5" y="12.1" width="13" height="3.3" rx="1.6" fill="currentColor" stroke="none" />

			{ /* Still free. */ }
			<rect x="5.5" y="16.9" width="5.2" height="3.3" rx="1.6" { ...open } />
			<rect x="13.3" y="16.9" width="5.2" height="3.3" rx="1.6" { ...open } />
		</svg>
	);
}

/* ------------------------------------------------------------------ screen -- */

/*
 * Frontend Meetings.
 *
 * Three screens, and each one has exactly one job.
 *
 *   Nothing set up  ->  a landing screen that says what the feature is.
 *   Setting up      ->  a wizard in a dialog: one question per step, ending in
 *                       a success step that is designed rather than implied.
 *   Set up          ->  an overview: what is on, where it lives, what links to
 *                       it, and every control that changes any of that.
 *
 * The earlier version put all three on one card. That made the rail permanent
 * furniture on a screen somebody visits for years after setup is done, and it
 * left the finish of the flow undesigned - the last step just silently became a
 * different card. A wizard that never says "done" is a wizard the reader has to
 * guess their way out of.
 *
 * `frontend_addon` defaults to 1 on a fresh Pro install, and the wizard makes
 * sure of it before showing the success step, so "Done" is never a lie.
 */
/*
 * `embedded` is for hosting this screen inside another page's section (it was
 * Settings → Frontend → Frontend form until the screen got its menu item back;
 * nothing passes it today). There the section already names the screen, and the
 * Settings page already renders the upgrade dialog and the toaster, so this
 * drops its page header, its column and its own copies of both. Standalone it
 * is unchanged.
 */
const FrontendMeetingsApp = ( { embedded = false } = {} ) => {
	const [ enabled, setEnabled ] = useState( false );
	const [ pageId, setPageId ] = useState( 0 );
	const [ pages, setPages ] = useState( [] );
	const [ menus, setMenus ] = useState( [] );
	const [ menuId, setMenuId ] = useState( 0 );
	const [ pageMenus, setPageMenus ] = useState( [] );

	/*
	 * The host page was chosen and has since been deleted.
	 *
	 * The status endpoint has always reported this, and this screen has always
	 * thrown it away: with the page gone it is absent from `pages`, so `page`
	 * resolved to null and the reader was shown the never-configured zero state.
	 * Their page had been deleted and the screen said nothing, which invites
	 * them to make a second one and leaves the first still trashed.
	 */
	const [ pageMissing, setPageMissing ] = useState( false );
	const [ loading, setLoading ] = useState( true );
	const [ busy, setBusy ] = useState( false );
	const [ copied, setCopied ] = useState( false );
	const [ codeCopied, setCodeCopied ] = useState( false );
	const [ wizardOpen, setWizardOpen ] = useState( false );
	const [ wizardStep, setWizardStep ] = useState( 0 );

	/*
	 * What the wizard's page field is showing, which is not what is saved.
	 * The field used to be bound straight to `pageId` and to write on change,
	 * so moving through the options with the keyboard attached the shortcode to
	 * every page the selection passed over. 0 means "make a new one".
	 */
	const [ wizardChoice, setWizardChoice ] = useState( 0 );

	/* Ticked by default: a page nothing links to is the commonest way this
	   feature ends up set up and unreachable. */
	const [ addToMenu, setAddToMenu ] = useState( true );
	const { openProModal } = useGoodmeetAdmin();

	const copyTimer = useRef( null );
	const codeTimer = useRef( null );

	/*
	 * The stored permalink carries a protocol and a trailing slash, neither of
	 * which anybody reads. Splitting host from path lets the host sit back in
	 * grey so the part that identifies the page is what stands out.
	 */
	const prettyUrl = ( url ) => {
		const bare = String( url || '' ).replace( /^https?:\/\//, '' ).replace( /\/$/, '' );
		const cut = bare.indexOf( '/' );

		return cut < 0 ? { host: bare, path: '' } : { host: bare.slice( 0, cut ), path: bare.slice( cut ) };
	};

	const licensed = isProActive();
	const page = pages.find( ( item ) => item.id === pageId ) || null;

	/*
	 * A site with no classic menus - a block theme, usually - has nothing this
	 * screen can write into, so the Share step is dropped from the wizard
	 * entirely rather than offered and then failed.
	 */
	const canShare = menus.length > 0;
	const inMenu = pageMenus.length > 0;

	/*
	 * The wizard is a question and a receipt, not a sequence.
	 *
	 * It carried a numbered rail over two or three steps depending on whether
	 * the site had menus. Only one of those was ever a step: "Done" takes no
	 * input, decides nothing and cannot be returned to, which makes it a result.
	 * Numbering it promised work that did not exist, and a rail whose length
	 * changes with site configuration tells the reader nothing they can act on.
	 *
	 * Where a menu exists, choosing one is now a line on the same screen rather
	 * than a screen of its own, so the whole job is one decision with an
	 * optional extra attached.
	 */
	const wizardDone = wizardStep > 0;

	useEffect( () => {
		const load = async () => {
			// The setup routes come with GoodMeet Pro; the locked screen reads nothing.
			if ( ! licensed ) {
				setLoading( false );
				return;
			}

			try {
				const [ settings, status ] = await Promise.all( [
					wp.apiFetch( { path: '/goodmeet/v2/settings/addon', method: 'GET' } ),
					wp.apiFetch( { path: '/goodmeet/v2/settings/frontend-meetings/page-status', method: 'GET' } ),
				] );

				if ( settings ) {
					setEnabled( Boolean( settings.frontend_addon ) );
				}

				if ( status ) {
					setPageId( status.selected_id || 0 );
					setPages( status.pages || [] );
					setMenus( status.menus || [] );
					setPageMenus( status.page_menus || [] );
					setPageMissing( Boolean( status.selected_missing ) );
					setMenuId( status.menus && status.menus.length ? status.menus[ 0 ].id : 0 );
				}
			} catch ( error ) {
				toast.error( langString( 'error_fetching_data' ) );
			} finally {
				setLoading( false );
			}
		};

		load();

		return () => {
			clearTimeout( copyTimer.current );
			clearTimeout( codeTimer.current );
		};
	}, [] );

	/*
	 * Posts only the keys this screen owns, which is safe because the save
	 * handler merges rather than replaces, so `multivendor_addon` survives here
	 * untouched, which the Integrations screen owns.
	 */
	const save = async ( changes ) => {
		const response = await wp.apiFetch( {
			path: '/goodmeet/v2/settings/addon',
			method: 'POST',
			data: { goodmeet_addons_settings: changes },
		} );

		if ( ! response || ! response.addon_settings_saved ) {
			throw new Error( 'goodmeet_save_failed' );
		}
	};

	const copyText = async ( text, message ) => {
		const ok = await copyToClipboard( text );

		if ( ok ) {
			toast.success( message );
		}

		return ok;
	};

	/*
	 * Reaching the success step turns the feature on if it was off.
	 *
	 * Otherwise the wizard can end on the word "Done" over a page nobody can
	 * actually reach, which is worse than no success step at all.
	 */
	/*
	 * The one ending, used by both paths into it.
	 *
	 * The menu was a step of its own and is now a tick on the setup screen, so
	 * writing the menu item belongs here rather than in a panel the reader has
	 * to pass through. A page already in a menu is left alone: adding it twice
	 * is not what the tick offered.
	 */
	const finishWizard = async ( pageIdForMenu, alreadyInMenu ) => {
		const target = pageIdForMenu || pageId;

		if ( addToMenu && canShare && menuId && target && ! alreadyInMenu ) {
			try {
				const response = await wp.apiFetch( {
					path: '/goodmeet/v2/settings/frontend-meetings/page-menu',
					method: 'POST',
					data: { page_id: target, menu_id: menuId },
				} );

				if ( response && response.menu_updated ) {
					setPageMenus( [ { id: response.menu_id, name: response.menu_name } ] );
				}
			} catch ( error ) {
				/* The page is set up either way, so this reports and carries on
				   rather than failing the whole flow over a navigation link. */
				toast.error( langString( 'fm_menu_failed' ) );
			}
		}

		await finish();
	};

	const finish = async () => {
		/*
		 * The save happens before the step moves, not after. This used to show
		 * the success panel and then try to turn the feature on, so a failed
		 * request left the word "Done" standing over a page nobody could reach -
		 * the exact thing the switch here exists to prevent.
		 */
		if ( ! enabled ) {
			try {
				await save( { frontend_addon: true } );
				setEnabled( true );
			} catch ( error ) {
				toast.error( langString( 'settings_failed_update' ) );

				return;
			}
		}

		setWizardStep( 1 );
	};

	const handleToggle = async () => {
		if ( busy ) {
			return;
		}

		const next = ! enabled;

		setEnabled( next );
		setBusy( true );

		try {
			await save( { frontend_addon: next } );
		} catch ( error ) {
			// Put the switch back where the reader left it, then say so.
			setEnabled( ! next );
			toast.error( langString( 'settings_failed_update' ) );
		} finally {
			setBusy( false );
		}
	};

	const handleCreate = async () => {
		if ( busy ) {
			return;
		}

		setBusy( true );

		try {
			const response = await wp.apiFetch( {
				path: '/goodmeet/v2/settings/frontend-meetings/page',
				method: 'POST',
			} );

			if ( ! response || ! response.page_created ) {
				throw new Error( 'goodmeet_create_failed' );
			}

			/*
			 * The endpoint always hands back a published page. `status` must be
			 * set, or the overview reads the page as a draft. A reused page is
			 * already in the list, so it is replaced rather than listed twice.
			 */
			setPages( ( current ) => [
				{
					id: response.page_id,
					title: response.title,
					url: response.view_url,
					has_shortcode: true,
					status: 'publish',
				},
				...current.filter( ( item ) => item.id !== response.page_id ),
			] );
			setPageId( response.page_id );
			setWizardChoice( response.page_id );
			setPageMenus( [] );
			setPageMissing( false );

			/*
			 * The endpoint hands back the page it already made rather than making
			 * a second one, so this is sometimes a selection and not a creation.
			 * Saying "created" either way would be the screen claiming to have
			 * done something it did not do.
			 */
			if ( response.reused ) {
				toast.success( langString( 'fm_page_reused' ) );
			}

			await finishWizard( response.page_id, false );
		} catch ( error ) {
			toast.error( langString( 'fm_create_failed' ) );
		} finally {
			setBusy( false );
		}
	};

	/*
	 * Choosing an existing page attaches the shortcode in the same gesture.
	 *
	 * Saving the choice and then warning that the page has no form on it was an
	 * earlier design, and it invented an error state that need not exist. Doing
	 * both here means that failure cannot happen.
	 */
	const handleChoose = async ( event, advance ) => {
		const next = parseInt( event.target.value, 10 ) || 0;
		const previous = pageId;

		setPageId( next );

		if ( ! next ) {
			try {
				await save( { host_page_id: 0 } );
				setPageMenus( [] );
			} catch ( error ) {
				setPageId( previous );
				toast.error( langString( 'settings_failed_update' ) );
			}

			return;
		}

		setBusy( true );

		try {
			await wp.apiFetch( {
				path: '/goodmeet/v2/settings/frontend-meetings/page-shortcode',
				method: 'POST',
				data: { page_id: next },
			} );

			await save( { host_page_id: next } );

			setPages( ( current ) =>
				current.map( ( item ) => ( item.id === next ? { ...item, has_shortcode: true } : item ) )
			);

			/*
			 * A different page has a different answer to "what links to this",
			 * and the screen cannot know it without asking. Re-read rather than
			 * assume, so the Share step is never shown or skipped on a stale
			 * fact.
			 */
			const status = await wp.apiFetch( {
				path: '/goodmeet/v2/settings/frontend-meetings/page-status',
				method: 'GET',
			} );

			setPageMenus( ( status && status.page_menus ) || [] );
			setPageMissing( false );

			const chosen = pages.find( ( item ) => item.id === next );

			toast.success( langString( 'fm_form_added' ).replace( '%s', chosen ? chosen.title : '' ) );

			if ( advance ) {
				await finishWizard( next, !! ( status && status.page_in_menu ) );
			}
		} catch ( error ) {
			setPageId( previous );
			toast.error( langString( 'fm_update_failed' ) );
		} finally {
			setBusy( false );
		}
	};

	const handleAddToMenu = async ( advance ) => {
		if ( busy || ! page || ! menuId ) {
			return;
		}

		setBusy( true );

		try {
			const response = await wp.apiFetch( {
				path: '/goodmeet/v2/settings/frontend-meetings/page-menu',
				method: 'POST',
				data: { page_id: page.id, menu_id: menuId },
			} );

			if ( ! response || ! response.menu_updated ) {
				throw new Error( 'goodmeet_menu_failed' );
			}

			setPageMenus( [ { id: response.menu_id, name: response.menu_name } ] );
			toast.success( langString( 'fm_added_to_menu' ).replace( '%s', response.menu_name || '' ) );

			if ( advance ) {
				await finish();
			}
		} catch ( error ) {
			toast.error( langString( 'fm_menu_failed' ) );
		} finally {
			setBusy( false );
		}
	};

	const handleCopyCode = async () => {
		if ( ! await copyText( SHORTCODE, langString( 'fm_shortcode_copied' ) ) ) {
			return;
		}

		setCodeCopied( true );
		clearTimeout( codeTimer.current );
		codeTimer.current = setTimeout( () => setCodeCopied( false ), 1600 );
	};

	const handleCopyLink = async () => {
		if ( ! page || ! await copyText( page.url, langString( 'fm_link_copied' ) ) ) {
			return;
		}

		setCopied( true );
		clearTimeout( copyTimer.current );
		copyTimer.current = setTimeout( () => setCopied( false ), 1600 );
	};

	/*
	 * Focus follows the panel.
	 *
	 * Every step is driven by a footer button that unmounts itself: press
	 * "Create a page" and the control you were standing on disappears, so focus
	 * falls back to the document body. A keyboard reader is then outside the
	 * dialog with nothing announced, and a screen reader says nothing at all
	 * about the step that just arrived. Sending focus to the new heading names
	 * the step and puts the reader back inside.
	 */
	useEffect( () => {
		if ( ! wizardOpen ) {
			return;
		}

		const heading = document.getElementById( 'gmt-fm-wizard-title' );

		if ( heading ) {
			heading.focus();
		}
	}, [ wizardOpen, wizardStep ] );

	const openWizard = () => {
		setWizardStep( 0 );
		setWizardChoice( 0 );
		setWizardOpen( true );
	};

	/*
	 * Take the page named in the field and move on.
	 *
	 * Creating a new one is its own control now, so this has a single errand
	 * and cannot be reached without a selection - the primary that calls it is
	 * disabled until there is one.
	 */
	const handleWizardNext = () => {
		if ( busy || ! wizardChoice ) {
			return;
		}

		handleChoose( { target: { value: wizardChoice } }, true );
	};

	const toaster = embedded ? null : (
		<MhubToaster />
	);
	const proModal = embedded ? null : <GetProModal />;

	if ( loading ) {
		return <Spinner />;
	}

	const shell = ( children ) => (
		<div className={ embedded ? '' : 'settings-container' }>
			{ ! embedded && (
				<PageHeader
					title={ langString( 'frontend_meetings_title' ) }
					description={ langString( 'frontend_meetings_intro' ) }
				/>
			) }

			<div className="gmt-tw">
				<div className={ embedded ? 'gmt-font-sans' : 'gmt-pb-10 gmt-font-sans' }>{ children }</div>
			</div>

			{ proModal }
			{ toaster }
		</div>
	);

	/* --- no licence: a pitch, and nothing else --------------------------- */

	/*
	 * Both zero states use the plugin's shared `EmptyState`, which is what All
	 * Meetings empties into. They had been a two-column card of their own, which
	 * is a third answer to "there is nothing here yet" in a plugin that wrote
	 * that component precisely to stop having more than one.
	 *
	 * The `.gmt-am` wrapper is not decoration: `.gmt-am-btn--primary` is scoped
	 * to it, so the button inside is unstyled without it.
	 */
	/*
	 * The four states assign to one variable rather than returning from four
	 * places, so the dialog below can be rendered once.
	 *
	 * It used to be rendered inside three of them. Choosing a page sets
	 * `pageId`, which makes `page` resolve, which switches this component from
	 * the zero-state branch to the overview branch - a different subtree, so
	 * React unmounted the open dialog and mounted a new one. The backdrop and
	 * panel animations replayed from nothing, which is the flicker between the
	 * two steps, and the focus trap was rebuilt mid-flow.
	 */
	let screen = null;

	if ( ! licensed ) {
		screen = shell(
			<div className="gmt-am">
				<EmptyState
					icon={ <MemberSlotGlyph /> }
					tone="brand"
					title={ langString( 'fm_locked_h' ) }
					description={ langString( 'fm_intro_desc' ) }
					action={
						<button type="button" className="gmt-am-btn gmt-am-btn--primary" onClick={ openProModal }>
							<LockIcon />
							{ proButtonLabel( langString( 'upgrade_to_unlock' ) ) }
						</button>
					}
				/>
			</div>
		);
	}

	/* --- the wizard ------------------------------------------------------ */

	/*
	 * Clamped, because `steps` is derived from the site's menus and `wizardStep`
	 * is not. If the list ever shrinks under a reader standing on the last step,
	 * an unclamped index reads past the end and both the panel and the footer
	 * render nothing: an open modal with a rail at the top and a void beneath it.
	 */
	/*
	 * `hint` is the address, which is what tells two pages with the same title
	 * apart, and it is also what MhListbox searches on alongside the label.
	 */
	const wizardPageOptions = pages.map( ( item ) => ( {
		value: item.id,
		label: item.title,
		hint: prettyUrl( item.url ).path,
	} ) );

	const chosenPage = pages.find( ( item ) => item.id === wizardChoice ) || null;

	/*
	 * A page the menu already links to gets no "Also add it to" tick: the
	 * finish step skips it anyway, so a ticked box there promised nothing.
	 */
	const chosenMenuName = ( menus.find( ( item ) => item.id === menuId ) || menus[ 0 ] || {} ).name || '';
	const chosenMenuHasPage = !! ( chosenPage && menuId && ( chosenPage.menu_ids || [] ).includes( menuId ) );

	const wizard = (
		<Modal open={ wizardOpen } labelledBy="gmt-fm-wizard-title" onClose={ () => setWizardOpen( false ) }>
			{ /*
			  * The close control, and nothing else. There is no rail to hold, so
			  * there is no bar: it sits in the panel's own corner on both screens.
			  *
			  * `z-10` is load bearing, not tidiness. The body below carries
			  * `animate-fade`, and an animation declared with `fill-mode: both`
			  * leaves the element a stacking context after it finishes, even though
			  * its computed opacity is back to 1 and it has no transform. The body
			  * is the later sibling, so it then painted over this absolutely
			  * positioned header and swallowed every click on the close button.
			  *
			  * Measured with elementsFromPoint at the button's own centre: the top
			  * three hits were the body and its content, with the button fourth.
			  * Dropping the animation fixes it and so does this; this keeps the
			  * transition.
			  */ }
			<header className="gmt-absolute gmt-right-0 gmt-top-0 gmt-z-10 gmt-flex gmt-items-center gmt-px-6 gmt-py-4">

				<button
					type="button"
					className={ BTN_ICON + ' gmt-h-9 gmt-w-9 gmt-bg-transparent hover:gmt-bg-slate-100' }
					onClick={ () => setWizardOpen( false ) }
					aria-label={ langString( 'fm_close' ) }
				>
					{ Icons.close }
				</button>
			</header>

			{ /*
			  * Keyed on which of the two panels is showing, so the body is a new
			  * element when it changes and the fade actually runs. 160ms: the swap
			  * should register as a change and not as waiting, which is the whole of
			  * Doherty's budget here.
			  *
			  * This is a content change inside a dialog that stays mounted. It was
			  * not the cause of the flicker - that was the whole dialog being
			  * destroyed and rebuilt - but with the dialog stable the swap is the
			  * only movement left, and it may as well be deliberate.
			  */ }
			<div
				key={ wizardDone ? 'done' : 'setup' }
				className="gmt-px-8 gmt-py-8 gmt-animate-fade motion-reduce:gmt-animate-none"
			>
				{ ! wizardDone && (
					<>
						<h2 id="gmt-fm-wizard-title" tabIndex={ -1 } className={ HEADLINE + ' focus:gmt-outline-none' }>
							{ langString( 'fm_zero_h' ) }
						</h2>

						{ /*
						  * A page picker that picks pages, and a separate way to make
						  * one.
						  *
						  * The field used to carry "Create a new page" as its default
						  * value, which put an action inside a list of nouns: the
						  * control is a page picker, so every value in it should be a
						  * page, and its resting state should be "nothing chosen yet"
						  * rather than a decision already made on the reader's behalf.
						  *
						  * So the list holds pages, the primary carries the reader
						  * forward once one is chosen, and making a new page is a quiet
						  * button of its own underneath. Nothing acts on change: the
						  * field used to write on every keystroke, which attached the
						  * shortcode to each page a keyboard reader arrowed past.
						  *
						  * With no pages on the site at all the picker is not rendered.
						  * A select with nothing selectable is furniture, and the only
						  * honest thing left to offer is the one button that makes one.
						  */ }
						{ pages.length > 0 ? (
							<>
								{ /*
								  * No visible caption above the field.
								  *
								  * The title asks where members create meetings and the field
								  * answers it; an uppercase "CHOOSE AN EXISTING PAGE" between
								  * them was a third piece of text saying the same thing, in the
								  * loudest treatment on the panel. That eyebrow earns its place
								  * in a settings row, where a dozen controls need telling apart.
								  * Here there is one.
								  *
								  * Nothing is lost to a screen reader: MhListbox renders the
								  * label it is given as screen-reader-only text and points
								  * aria-labelledby at it, so the control keeps its name.
								  */ }

								{ /*
								  * MhListbox, not a native select.
								  *
								  * A select's open list is drawn by the operating system, so
								  * no stylesheet reaches it: on Windows it is a white box with
								  * a blue highlight bar whatever the field below it looks like.
								  * That is why this component exists at all - its own header
								  * records the same request being made about the platform
								  * filter - and using a select here was the mistake it was
								  * written to stop.
								  *
								  * Each row carries its address on a second line, which is the
								  * only way to tell two pages named "Create a Meeting" apart.
								  *
								  * No mark on the rows. A tick in a dropdown means "this is the
								  * one you picked" in every list anybody has ever used, and it
								  * was being used here to mean "this page already holds the
								  * shortcode" - so a row nobody had chosen wore a tick, and the
								  * component's real selected state, a brand tint and a heavier
								  * label, had to argue with it. The address answers the question
								  * the mark was added for.
								  */ }
								<MhListbox
									id="gmt-fm-wizard-page"
									label={ langString( 'fm_choose_existing' ) }
									options={ wizardPageOptions }
									value={ wizardChoice }
									onChange={ ( value ) => setWizardChoice( parseInt( value, 10 ) || 0 ) }
									placeholder={ langString( 'fm_select_page' ) }
									disabled={ busy }
									className="gmt-mt-6 gmt-w-full"
								/>

								{ /*
								  * Recognition, not recall.
								  *
								  * Choosing a page from a list of titles asks the reader
								  * to trust that "Contact" is the Contact they mean. The
								  * address is the only thing that settles it, and it is
								  * the address members will be sent to, so it belongs on
								  * screen at the moment of choosing rather than one step
								  * later on the overview. It appears only once something
								  * is chosen, so the screen at rest is unchanged.
								  */ }
								{ /*
								  * Not the ADDRESS recipe: that one is 20px semibold, sized to
								  * be the subject of the Share and Done steps. Here the address
								  * supports a control rather than being the headline, so it is
								  * quiet enough to read as a caption.
								  */ }
								{ chosenPage && (
									<p className="gmt-mb-0 gmt-mt-2.5 gmt-break-words gmt-text-[13px] gmt-leading-snug gmt-text-slate-700">
										<span className="gmt-text-slate-500">
											{ prettyUrl( chosenPage.url ).host }
										</span>
										{ prettyUrl( chosenPage.url ).path }
									</p>
								) }

								{ /* The other path, kept quiet and kept honest: it says what
								     it does, and it is the only control here that acts
								     without a selection. The plus is what makes it read as
								     an action at a glance rather than as a sentence. */ }
								<button
									type="button"
									className={ BTN_LINK + ' gmt-mt-3' }
									onClick={ handleCreate }
									disabled={ busy }
								>
									{ busy && ! wizardChoice
										? langString( 'fm_creating' )
										: (
											<>
												{ Icons.plus }
												{ langString( 'fm_or_create_new' ) }
											</>
										) }
								</button>

								{ /*
								  * What used to be the Share step.
								  *
								  * Choosing a menu was a screen of its own with a Skip button
								  * on it, which is a whole panel asking one optional question.
								  * As a line here it is answered in passing, and the reader
								  * never has to learn that the flow has a second page.
								  *
								  * Ticked by default because a page nothing links to is the
								  * commonest way this feature ends up set up and unreachable.
								  */ }
								{ canShare && chosenMenuHasPage && (
									<p className="gmt-mb-0 gmt-mt-4 gmt-flex gmt-items-center gmt-gap-2 gmt-text-[13.5px] gmt-text-slate-600">
										<span className="gmt-text-emerald-600">{ Icons.tick }</span>
										{ langString( 'fm_already_menu' ).replace( '%s', chosenMenuName ) }
									</p>
								) }

								{ canShare && ! chosenMenuHasPage && (
									<label className="gmt-mt-4 gmt-flex gmt-cursor-pointer gmt-select-none gmt-items-center gmt-gap-2.5 gmt-text-[13.5px] gmt-text-slate-700">
										<input
											type="checkbox"
											className="gmt-m-0 gmt-h-4 gmt-w-4 gmt-flex-none gmt-cursor-pointer gmt-accent-brand"
											checked={ addToMenu }
											onChange={ () => setAddToMenu( ! addToMenu ) }
											disabled={ busy }
										/>
										{ langString( 'fm_also_menu' ).replace( '%s', chosenMenuName ) }
									</label>
								) }
							</>
						) : (
							<p className={ ADDRESS + ' gmt-mb-0 gmt-mt-6 gmt-text-[14px] gmt-text-slate-600' }>
								{ langString( 'fm_no_pages' ) }
							</p>
						) }
					</>
				) }

				{ wizardDone && (
					<div className="gmt-text-center">
						{ /*
						  * The beat the flow is remembered by. emerald-700 on
						  * emerald-50 measures 5.21:1, and the mark overshoots
						  * once on arrival rather than fading in.
						  */ }
						<span className="gmt-mx-auto gmt-flex gmt-h-16 gmt-w-16 gmt-items-center gmt-justify-center gmt-rounded-full gmt-bg-emerald-50 gmt-text-emerald-700 gmt-animate-stamp motion-reduce:gmt-animate-none">
							{ Icons.tickLarge }
						</span>

						<h2 id="gmt-fm-wizard-title" tabIndex={ -1 } className={ HEADLINE + ' gmt-mt-5 focus:gmt-outline-none' }>
							{ langString( 'fm_done_h' ) }
						</h2>

						<p className={ ADDRESS + ' gmt-mb-0 gmt-mt-2 gmt-text-[16px]' }>
							<span className="gmt-font-medium gmt-text-slate-500">{ prettyUrl( page ? page.url : '' ).host }</span>
							{ prettyUrl( page ? page.url : '' ).path }
						</p>
					</div>
				) }
			</div>

			<footer className="gmt-flex gmt-items-center gmt-justify-between gmt-gap-3 gmt-rounded-b-3xl gmt-border-0 gmt-border-t gmt-border-solid gmt-border-slate-100 gmt-bg-slate-50 gmt-px-6 gmt-py-4">
				{ ! wizardDone && (
					<>
						<button type="button" className={ BTN_QUIET } onClick={ () => setWizardOpen( false ) }>
							{ langString( 'fm_close' ) }
						</button>

						{ /*
						  * The primary carries the reader to the next step, and says so.
						  *
						  * It used to change identity with the field - "Create a page"
						  * or "Use this page" - so the one button the reader was aiming
						  * at kept becoming a different button underneath them. It has
						  * one job in this step now: take the page named above and move
						  * on. Making a new page is the quiet control beside the field,
						  * where the reader is already looking.
						  *
						  * Disabled until something is chosen, because with nothing
						  * selected there is nothing for it to continue with. With no
						  * pages on the site at all there is no picker, so it falls back
						  * to being the button that makes one - the only move available.
						  */ }
						<button
							type="button"
							className={ BTN_PRIMARY }
							onClick={ pages.length ? handleWizardNext : handleCreate }
							disabled={ busy || ( pages.length > 0 && ! wizardChoice ) }
						>
							{ pages.length
								? langString( busy ? 'fm_adding' : 'fm_continue' )
								: langString( busy ? 'fm_creating' : 'fm_create_page' ) }
							{ ! busy && pages.length > 0 && Icons.arrow }
						</button>
					</>
				) }

				{ wizardDone && (
					<>
						<a
							className={ BTN_QUIET + ' gmt-no-underline hover:gmt-no-underline' }
							href={ page ? page.url : '#' }
							target="_blank"
							rel="noreferrer"
						>
							{ Icons.open }
							{ langString( 'fm_open_page' ) }
						</a>

						<button
							type="button"
							className={ BTN_PRIMARY + ( copied ? ' gmt-animate-pop motion-reduce:gmt-animate-none' : '' ) }
							onClick={ handleCopyLink }
						>
							{ copied ? Icons.tick : Icons.copy }
							{ langString( 'fm_copy_link' ) }
						</button>
					</>
				) }
			</footer>
		</Modal>
	);

	/* --- the page was chosen and has since been deleted ------------------ */

	/*
	 * Separate from the zero state on purpose. Both end in the same button, but
	 * "you have not set this up" and "the thing you set up was deleted" are
	 * different facts, and only one of them explains why a link that used to
	 * work now does not. The endpoint has always reported this; the screen threw
	 * it away and fell through to the zero state, which invites the reader to
	 * build a second page and leaves the first one still in the trash.
	 */
	if ( ! screen && pageMissing ) {
		screen = shell(
			<>
				<div className="gmt-am">
					{ /*
					  * Brand, not neutral. The component reserves neutral for the
					  * result of a search or a filter; this state ends in a primary
					  * that makes something, which is what brand is for. It also
					  * measures: the neutral tile renders its glyph at 2.34:1 and
					  * the brand tile at 5.31:1.
					  */ }
					<EmptyState
						icon={ <MemberSlotGlyph /> }
						tone="brand"
						title={ langString( 'fm_gone_h' ) }
						description={ langString( 'fm_gone_desc' ) }
						action={
							<button type="button" className="gmt-am-btn gmt-am-btn--primary" onClick={ openWizard }>
								{ langString( 'fm_gone_action' ) }
							</button>
						}
					/>
				</div>
			</>
		);
	}

	/* --- nothing set up yet: say what this is, then get out of the way --- */

	if ( ! screen && ! page ) {
		screen = shell(
			<>
				<div className="gmt-am">
					<EmptyState
						icon={ <MemberSlotGlyph /> }
						tone="brand"
						title={ langString( 'fm_intro_h' ) }
						description={ langString( 'fm_intro_desc' ) }
						action={
							<button type="button" className="gmt-am-btn gmt-am-btn--primary" onClick={ openWizard }>
								{ langString( 'fm_setup' ) }
							</button>
						}
					/>
				</div>
			</>
		);
	}

	/* --- set up: two cards, one you set and one you take away ------------ */

	/*
	 * Three settings and three routes in, and that is the whole screen.
	 *
	 * No status band across the top: a switch has a position, and that is the
	 * status. A badge saying OPEN above a screen whose job is settings is the
	 * same fact told twice.
	 *
	 * Saving stays immediate rather than going through MhSaveBar. Choosing a page
	 * writes the shortcode into that page and adding a menu item writes a menu
	 * item: those are actions, not pending edits, and a Save button implying they
	 * could be discarded would be a lie.
	 */
	/*
	 * Guarded, because this block is no longer reached by falling out of an early
	 * return. Every line below reads `page`, and the three states above resolve
	 * with `page` null: unlicensed, host page deleted, and nothing set up yet.
	 * Without the guard the first of them would throw on `page.url`.
	 */
	if ( ! screen ) {
		const address = prettyUrl( page.url );

		/*
		 * Whether members can actually get to this, which is not the same question
		 * as whether the switch is on.
		 *
		 * The head said "Live" the moment the switch was on, and the reason it might
		 * not be - a draft page - sat two rows below in amber, so the screen
		 * contradicted itself in two places at once. Three things have to be true
		 * before anybody can create a meeting, and the status endpoint has always
		 * reported all three; only the first was being read.
		 *
		 *   the switch is on
		 *   the page is published, so a member can open it
		 *   the page still holds the shortcode, so there is a form on it
		 *
		 * The third is the one that breaks silently long after setup: somebody edits
		 * the page, drops the block, and the feature is off without anything being
		 * switched off. Nothing in this admin said so until now.
		 */
		const published = 'publish' === page.status;
		const hasForm = false !== page.has_shortcode;

		/*
		 * The line under the card's title. It is the section's own summary while
		 * everything is working, and the specific problem while it is not, so the
		 * screen never spends a line on a warning that does not apply and never
		 * leaves a fault unexplained.
		 */
		/*
		 * The line under the switch's own label, and it always says what is true
		 * right now rather than warning about a hypothetical. It belongs to the
		 * switch rather than to the card, because the switch is what changes it.
		 */
		let state = 'live';
		let reason = langString( 'fm_live_desc' );

		if ( ! enabled ) {
			state = 'off';
			reason = langString( 'fm_enable_desc' );
		} else if ( ! published ) {
			state = 'unreachable';
			reason = 'private' === page.status
				? langString( 'fm_page_private' )
				: langString( 'fm_page_draft' );
		} else if ( ! hasForm ) {
			state = 'unreachable';
			reason = langString( 'fm_state_no_form' );
		}

		const pageOptions = [ { value: 0, label: langString( 'fm_not_set' ) } ].concat(
			pages.map( ( item ) => ( {
				value: item.id,
				label: item.title,
				hint: prettyUrl( item.url ).path,
			} ) )
		);

		const headerActions = (
			<>
				{ /*
				  * Two actions, both on the address, in the corner this admin puts
				  * actions in. Copy first, because handing the link to somebody is
				  * what this screen is visited for; open second, because checking
				  * the page is the rarer errand.
				  */ }
				<button
					type="button"
					className={ BTN_HEADER + ( copied ? BTN_HEADER_DONE : BTN_HEADER_REST ) }
					onClick={ handleCopyLink }
				>
					{ copied ? Icons.tick : Icons.copy }
					{ langString( copied ? 'fm_copied' : 'fm_copy_link' ) }
				</button>
	
				<a
					className={ BTN_HEADER + BTN_HEADER_REST }
					href={ page.url }
					target="_blank"
					rel="noreferrer"
				>
					{ Icons.open }
					{ langString( 'fm_open_page' ) }
				</a>
			</>
		);

		screen = (
			<div className={ embedded ? '' : 'settings-container' }>
				{ /*
				  * One Tailwind scope over the header and the cards both, so the two
				  * share their edges and the button in the header needs no scope of
				  * its own. The element carrying `gmt-tw` cannot style itself, which
				  * is why it is bare.
				  *
				  * No width cap here. `.settings-container` already caps the page at
				  * 1420px and centres it, which is the column every GoodMeet screen
				  * shares; a second cap inside it only pulled this screen's content in
				  * from the edge its own header action was sitting on.
				  */ }
				<div className="gmt-tw">
				{ embedded ? (
					/* The section above already carries the title; keep the two
					   actions on the address, right-aligned over the cards. */
					<div className="gmt-flex gmt-flex-wrap gmt-justify-end gmt-gap-2 gmt-mb-4">
						{ headerActions }
					</div>
				) : (
					<PageHeader
						title={ langString( 'frontend_meetings_title' ) }
						description={ langString( 'frontend_meetings_intro' ) }
					>
						{ headerActions }
					</PageHeader>
				) }

					<div className={ embedded ? 'gmt-font-sans' : 'gmt-pb-10 gmt-font-sans' }>
						{ /*
						  * Two cards across, not two cards down.
						  *
						  * The left card is what you set; the right card is what you take away
						  * with you. Those are the only two reasons anybody opens this screen.
						  *
						  * The right card is a fixed 400px rather than an equal half. It holds
						  * two short fields and their actions, and nothing in it grows: an equal
						  * half spent 270px of that card on air. The settings card takes the rest,
						  * which is where the width is actually worth something.
						  *
						  * No `items-start`, so the two stretch to a common height. A grid row
						  * stretches by default and this deliberately lets it: two cards side by
						  * side that stop at different heights read as unfinished, and the
						  * shorter one gaining a little room under its last row costs nothing.
						  *
						  * `minmax(0, 1fr)` rather than `1fr`: a `1fr` track refuses to go below
						  * its content's min-content width, and one long page title in the picker
						  * then pushes the whole grid wider than the window. The Integrations rail
						  * had the same bug and the same fix.
						  */ }
						<div className="gmt-grid gmt-gap-5 lg:gmt-grid-cols-[minmax(0,1fr)_400px]">
							<section className={ CARD } aria-labelledby="gmt-fm-access-title">
								{ /*
								  * The card's name and what it governs, and nothing else.
								  *
								  * The master switch used to sit up here beside the title. That
								  * made it the only control on the screen not shaped like a
								  * setting, which is backwards: it is the most consequential
								  * setting in the card, and putting it in the chrome hid the one
								  * thing it needs - a label saying what it does.
								  */ }
								<div className={ CARD_HEAD_BOX }>
									<div className="gmt-min-w-0 gmt-flex-1">
										<h2 id="gmt-fm-access-title" className={ CARD_TITLE }>{ langString( 'fm_group_availability' ) }</h2>
										<p className={ CARD_SUMMARY }>{ langString( 'fm_group_availability_sub' ) }</p>
									</div>
								</div>

								{ /*
								  * The rows sit in a body carrying the head's own inset: 8px above and
								  * 12px below, which is what `.gmt-sl-group__body` sets. The rows carry
								  * 10px of their own, so these are the remainder of the card's 18 and 22.
								  */ }
								<div className="gmt-pb-3 gmt-pt-2">

									{ /*
									  * The switch, as a row like the two under it.
									  *
									  * Its label says what it does in the reader's words rather than
									  * naming the feature back at them, and the line under it always
									  * states what is true now - members can create, members cannot,
									  * or the specific reason they cannot reach the page - instead of
									  * warning about a hypothetical.
									  *
									  * The state word keeps its place next to the switch. A switch
									  * with no word beside it is why nobody is ever quite sure which
									  * way is on, and it is what makes a screenshot of this screen
									  * readable.
									  */ }
									<Row
										label={ langString( 'fm_enable' ) }
										htmlFor="gmt-fm-enable"
										hint={ reason }
										hintLive
									>
										<div className="gmt-flex gmt-flex-col gmt-gap-2.5">
											<div className="gmt-flex gmt-items-center gmt-gap-3">
												{ /* The switch leads, so it starts on the same x as the
												     two dropdowns below it and the controls read as a
												     column rather than a ragged edge. */ }
												<Switch
													id="gmt-fm-enable"
													label={ langString( 'fm_enable' ) }
													checked={ enabled }
													onChange={ handleToggle }
													disabled={ busy }
												/>

												<span className="gmt-inline-flex gmt-items-center gmt-gap-2">
													{ /*
													  * Dots measured on the card: emerald-600 3.77:1,
													  * amber-600 3.19:1, slate-500 4.76:1, all clear of
													  * the 3:1 a graphic carrying meaning has to meet.
													  * The ring breathes only while the feature is
													  * genuinely live, so the movement says something
													  * rather than decorating every state equally.
													  */ }
													<span className="gmt-relative gmt-flex gmt-h-2 gmt-w-2 gmt-flex-none" aria-hidden="true">
														{ 'live' === state && (
															<span className="gmt-absolute gmt-inset-0 gmt-rounded-full gmt-bg-emerald-600 gmt-animate-breathe motion-reduce:gmt-animate-none" />
														) }
														<span
															className={
																'gmt-relative gmt-h-2 gmt-w-2 gmt-rounded-full'
																+ ( 'live' === state ? ' gmt-bg-emerald-600' : '' )
																+ ( 'unreachable' === state ? ' gmt-bg-amber-600' : '' )
																+ ( 'off' === state ? ' gmt-bg-slate-500' : '' )
															}
														/>
													</span>

													{ /* emerald-700 5.48:1, amber-800 7.09:1, slate-600 7.58:1. */ }
													<span
														className={
															'gmt-text-[13px] gmt-font-semibold gmt-leading-none'
															+ ( 'live' === state ? ' gmt-text-emerald-700' : '' )
															+ ( 'unreachable' === state ? ' gmt-text-amber-800' : '' )
															+ ( 'off' === state ? ' gmt-text-slate-600' : '' )
														}
													>
														{ langString( 'fm_state_' + state ) }
													</span>
												</span>
											</div>

											{ /*
											  * The one break this screen can mend itself.
											  *
											  * A draft page is fixed in the editor and a switch is
											  * fixed by the switch, but a page that has lost the
											  * shortcode can be put right from here with the endpoint
											  * choosing a page already calls. Reporting a fault and
											  * leaving somebody to find the fix is the part of an
											  * admin screen people remember badly.
											  */ }
											{ 'unreachable' === state && published && ! hasForm && (
												<button
													type="button"
													className={ BTN_SOFT + ' gmt-w-full' }
													onClick={ () => handleChoose( { target: { value: pageId } }, false ) }
													disabled={ busy }
												>
													{ busy ? langString( 'fm_adding' ) : langString( 'fm_add_form' ) }
												</button>
											) }
										</div>
									</Row>

									{ /*
									  * No warning on this row any more.
									  *
									  * "Draft, so members cannot open it yet" used to sit here while
									  * the head two rows up said "Live", so the screen argued with
									  * itself. The head owns the answer to "can members reach this"
									  * and names the reason when the answer is no; this row answers
									  * "which page", which is all it was ever for.
									  */ }
									{ /*
									  * The address comes back as this row's hint, now that the field
									  * that used to carry it has gone from the other card. A page
									  * title is not an identifier - this very site has two pages
									  * called "Create a Meeting" - so without the address there is
									  * nothing on screen that says which one members are being sent
									  * to.
									  */ }
									<Row
										label={ langString( 'fm_page' ) }
										htmlFor="gmt-fm-page"
										hint={ address.host + address.path }
										muted={ ! enabled }
									>
										<MhListbox
											id="gmt-fm-page"
											label={ langString( 'fm_page' ) }
											options={ pageOptions }
											value={ pageId }
											onChange={ ( value ) => handleChoose( { target: { value } }, false ) }
											placeholder={ langString( 'fm_not_set' ) }
											disabled={ busy || ! enabled }
										/>
									</Row>

									{ /*
									  * The menu entry sits with the page picker, because it is a fact
									  * about the page rather than a thing you copy. It was in the
									  * other card while that card was "ways in"; that card is one
									  * subject now.
									  *
									  * Dropped entirely on a site with no menus rather than printed
									  * as an absence: on a block theme "No menus on this site" is
									  * permanently true and permanently unactionable.
									  */ }
									{ ( inMenu || canShare ) && (
										<Row label={ langString( 'fm_in_menu' ) } muted={ ! enabled }>
											{ /* The row states what is true before it offers to change
											     it. A select and a button on their own are an
											     instruction rather than an answer. */ }
											{ inMenu && (
												<p className="gmt-m-0 gmt-flex gmt-min-h-[44px] gmt-items-center gmt-gap-1.5 gmt-text-[13.5px] gmt-font-medium gmt-text-slate-900">
													<span className="gmt-flex gmt-text-emerald-700" aria-hidden="true">
														{ Icons.tick }
													</span>
													{ pageMenus.map( ( item ) => item.name ).join( ', ' ) }
												</p>
											) }

											{ ! inMenu && (
												<div className="gmt-flex gmt-flex-col gmt-gap-2">
													{ menus.length > 1 && (
														<MhListbox
															id="gmt-fm-menu-pick"
															label={ langString( 'fm_menu' ) }
															options={ menus.map( ( item ) => ( { value: item.id, label: item.name } ) ) }
															value={ menuId }
															onChange={ ( value ) => setMenuId( parseInt( value, 10 ) || 0 ) }
															disabled={ busy }
														/>
													) }

													<button
														type="button"
														className={ BTN_SOFT + ' gmt-w-full' }
														onClick={ () => handleAddToMenu( false ) }
														disabled={ busy }
													>
														{ busy ? langString( 'fm_adding' ) : langString( 'fm_add_to_menu' ) }
													</button>
												</div>
											) }
										</Row>
									) }
								</div>
							</section>

							{ /*
							  * One thing, explained.
							  *
							  * This card was "Ways in" and held the address, the shortcode and
							  * the menu entry. The address had two actions on it and they are
							  * now where actions belong on this admin, in the header's corner;
							  * the menu entry is a property of the page, so it moved next to the
							  * page picker that sets it.
							  *
							  * What is left is the one thing on this screen nobody can work out
							  * by looking at it. A link explains itself. A shortcode is a string
							  * you paste somewhere else, and the question it raises - why would
							  * I need this when the page already works? - has never been
							  * answered anywhere in this plugin.
							  */ }
							<aside className={ CARD } aria-labelledby="gmt-fm-shortcode-title">
								<div className={ CARD_HEAD_BOX }>
									<div className="gmt-min-w-0 gmt-flex-1">
										<h2 id="gmt-fm-shortcode-title" className={ CARD_TITLE }>{ langString( 'fm_shortcode' ) }</h2>
										<p className={ CARD_SUMMARY }>{ langString( 'fm_shortcode_sub' ) }</p>
									</div>
								</div>

								<div className="gmt-px-[18px] gmt-pb-5 gmt-pt-5">
									<div className="gmt-flex gmt-items-center gmt-gap-2">
										{ /*
										  * slate-900 with slate-100 mono on it, 16.30:1, and sized
										  * by `size` rather than stretched - a chip, not a bar. It
										  * is the only dark mass on the screen and it earns that
										  * now: this card exists for it, and there is nothing else
										  * in here for it to outshout.
										  */ }
										<input
											type="text"
											value={ SHORTCODE }
											readOnly
											size={ SHORTCODE.length + 1 }
											onFocus={ ( event ) => event.target.select() }
											aria-label={ langString( 'fm_shortcode' ) }
											className="gmt-m-0 gmt-h-11 gmt-min-w-0 !gmt-w-auto gmt-flex-none gmt-rounded-[10px] gmt-border-0 gmt-bg-slate-900 gmt-px-3.5 gmt-font-mono gmt-text-[12.5px] gmt-text-slate-100 gmt-shadow-none focus:gmt-outline focus:gmt-outline-2 focus:-gmt-outline-offset-2 focus:gmt-outline-brand"
										/>

										<button
											type="button"
											onClick={ handleCopyCode }
											aria-label={ langString( 'fm_copy_shortcode' ) }
											title={ langString( 'fm_copy_shortcode' ) }
											className={
												ICON_ACTION
												+ ( codeCopied
													/* emerald-700 on emerald-50 is 5.21:1. */
													? ' gmt-border-emerald-200 gmt-bg-emerald-50 gmt-text-emerald-700 gmt-animate-pop motion-reduce:gmt-animate-none'
													: ICON_ACTION_REST )
											}
										>
											{ codeCopied ? Icons.tick : Icons.copy }
										</button>
									</div>

									{ /*
									  * What it does, then why anybody would want it. Two sentences
									  * on a screen that carries none anywhere else, and they are
									  * here because this was asked for: a shortcode is the one
									  * control on this page whose purpose is not visible from its
									  * name. The second sentence is the one that matters - it
									  * stops somebody pasting this into the page that already has
									  * the form and wondering why they now have two.
									  */ }
									<p className="gmt-mb-0 gmt-mt-4 gmt-text-[12.5px] gmt-leading-[19px] gmt-text-slate-600">
										{ langString( 'fm_shortcode_guide' ) }
									</p>

									<p className="gmt-mb-0 gmt-mt-2 gmt-text-[12.5px] gmt-leading-[19px] gmt-text-slate-600">
										{ langString( 'fm_shortcode_note' ) }
									</p>
								</div>
							</aside>
						</div>

						{ /* A signpost, not a setting: quiet, and the last thing read.
						     slate-600 is 7.58:1 on the page ground and brand is 5.02:1. */ }
						<p className="gmt-mx-0.5 gmt-mb-0 gmt-mt-5 gmt-text-[12px] gmt-leading-relaxed gmt-text-slate-600">
							{ langString( 'fm_vendors_in' ) }{ ' ' }
							<a
								className={
									/*
									 * A colour change is not a focus state. Every other control on
									 * this screen draws the brand ring, and walking the tab order
									 * found this link as the one stop still falling back to the
									 * browser's own 1px black outline.
									 */
									'gmt-rounded-sm gmt-font-medium gmt-text-brand gmt-underline gmt-decoration-brand/40 gmt-underline-offset-2 hover:gmt-text-brand-700 hover:gmt-decoration-brand focus-visible:gmt-text-brand-700 '
									+ FOCUS
								}
								href={ `${ config.admin_base_url || '' }admin.php?page=goodmeet-integrations` }
							>
								{ langString( 'fm_integrations' ) }
							</a>
							.
						</p>
					</div>
				</div>

				{ proModal }
				{ toaster }
			</div>
		);
	}


	/*
	 * One dialog, in one place, whatever the screen behind it is doing.
	 *
	 * Keeping it at a fixed position in the tree is what lets it survive the
	 * switch from the zero state to the overview, which happens mid-flow the
	 * moment a page is chosen. Nothing about the dialog is recreated, so it does
	 * not flicker and the focus trap it installed stays installed.
	 */
	return (
		<>
			{ screen }
			{ wizard }
		</>
	);
};

export default FrontendMeetingsApp;
