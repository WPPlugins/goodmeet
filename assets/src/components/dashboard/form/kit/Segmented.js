import React from 'react';

/*
 * A segmented control: one of these, always.
 *
 * Two buttons side by side, one tinted, is a pair of buttons that happen to
 * agree not to be pressed at the same time. Nothing in the shape says the
 * choice is exclusive, or that an answer already exists - the reader has to
 * infer both from the colour of one of them.
 *
 * A track says it in the shape. The group is one recessed object, the answer is
 * a raised tile inside it, and the two states are literally different heights
 * rather than two shades of the same box. It is also the pattern anybody using
 * a phone made in the last decade already knows, which is the whole argument
 * for it over something invented here.
 *
 * NOT for every row of small buttons, and the difference matters:
 *
 *   - `Presets` is a set of shortcuts above a control - Today, Tomorrow, Next
 *     week - and none of them being active is a normal state. A track would
 *     claim one of them is always the answer, which is a lie about the control
 *     underneath it. Those stay chips.
 *
 *   - The platform picker is exclusive, but it is five options carrying logos
 *     and it wraps to two lines. A track that wraps stops reading as one
 *     object. Those stay chips too.
 *
 * So: two to four short words, mutually exclusive, one always chosen.
 *
 * Native radios do the work, hidden rather than replaced, so the group keeps
 * arrow-key navigation and announces as a radio group. Same mechanism as the
 * platform picker, so the two controls behave identically under the hand even
 * though they look different.
 *
 * @param {string}   props.name     Radio group name, unique on the page.
 * @param {Array}    props.options  `[ { value, label } ]`
 * @param {string}   props.value    The chosen value.
 * @param {Function} props.onChange Called with the new value.
 * @param {string}   [props.label]  Accessible name for the group. Omit when a
 *                                  row label already names it and pass
 *                                  `labelledBy` instead.
 * @param {string}   [props.labelledBy] Id of the element that names the group.
 * @param {boolean}  [props.disabled]   Shows the answer, refuses to change it.
 */
/*
 * Whether a set of options wants a track rather than a dropdown.
 *
 * The rule the component documents, made countable, because the call sites
 * should not each be deciding it by eye. Two conditions:
 *
 *   - Two to four options. One is not a choice, and past four a list you can
 *     close is genuinely the better control.
 *
 *   - It fits the 340px control column. A track cannot wrap - a wrapped track
 *     stops reading as one object - so one that does not fit would push its
 *     tiles out of the column and break the alignment every other row keeps.
 *
 * The width is estimated rather than measured, because the answer is needed
 * during render and a measurement is only available after one. 28px is the
 * tile's own padding and 7.2px is the average advance of this face at 13.5px,
 * checked against every list this screen renders. The estimate lands within
 * ten pixels either way - Meeting/Webinar estimates 167 and measures 169, Day
 * or Weekdays estimates 145 and measures 151 - and the 320 cap leaves 20px of
 * headroom inside the 340px column, which is twice the error. Measured, the
 * widest track on any step of any platform is 289px.
 *
 * What it excludes, on the real lists: Zoom's registration types, 99 characters
 * across three options; Google Meet's four reminders and its transparency pair;
 * Webex's meeting types; and Zoom's recurrence, four options ending in "No
 * Fixed Time", which misses by nine pixels.
 *
 * @param {Array} options `[ { value, label } ]`
 * @return {boolean} True when a segmented control is the right control.
 */
export function fitsSegmented( options ) {
	if ( ! Array.isArray( options ) || options.length < 2 || options.length > 4 ) {
		return false;
	}

	const chars = options.reduce( ( total, option ) => total + String( option.label || '' ).length, 0 );

	return ( 28 * options.length ) + ( 7.2 * chars ) + 8 + ( 2 * ( options.length - 1 ) ) <= 320;
}

export default function Segmented( { name, options = [], value, onChange, label, labelledBy, disabled = false } ) {
	if ( ! options.length ) {
		return null;
	}

	/*
	 * Equal tiles read as one even control, but every tile then takes the
	 * widest label's width. Only do it when that still fits the 340px control
	 * column, with the same estimate fitsSegmented() uses; otherwise each tile
	 * keeps its own width.
	 */
	const longest = options.reduce( ( max, option ) => Math.max( max, String( option.label || '' ).length ), 0 );
	const even = ( options.length * ( 28 + ( 7.2 * longest ) ) ) + 8 + ( 2 * ( options.length - 1 ) ) <= 340;

	return (
		<div
			role="radiogroup"
			aria-label={ labelledBy ? undefined : label }
			aria-labelledby={ labelledBy }
			aria-disabled={ disabled || undefined }
			className={ `gmt-seg ${ even ? 'gmt-inline-grid gmt-grid-flow-col gmt-auto-cols-fr' : 'gmt-inline-flex' } gmt-items-center gmt-gap-0.5 gmt-p-1 gmt-rounded-[12px] ${ disabled ? 'gmt-bg-slate-50' : 'gmt-bg-slate-100' }` }
		>
			{ options.map( ( option ) => {
				/*
				 * Compared as text, because the option lists carry both types.
				 * Zoom writes its recurrence values as the strings '1' to '4'
				 * and its month order as the numbers 1 to 5, and `formData`
				 * holds whatever the last write put there - a native select's
				 * `event.target.value` is always a string, so a value that
				 * started as a number comes back as one after the first edit.
				 * Strict equality would leave the track with nothing selected
				 * on exactly those rows.
				 */
				const on = String( value ) === String( option.value );

				/*
				 * One complete class string per state, never a base plus an
				 * override: Tailwind emits arbitrary colour utilities ahead of
				 * the named palette in this build, so a `text-[#0A52D0]` loses
				 * to a `text-slate-600` sitting in the same string whichever is
				 * written last.
				 *
				 * The chosen tile is white with a lift, not a brand fill. A
				 * filled tile is the loudest thing this card can draw and it
				 * would out-shout the one control that actually needs the
				 * reader - the required name field one row above. The brand
				 * stays in the label's colour, which is where every other
				 * selected thing on this screen carries it.
				 */
				let state = on
					? 'gmt-bg-white gmt-text-[#0A52D0] gmt-font-semibold gmt-cursor-pointer gmt-shadow-[0_1px_2px_rgba(15,23,42,0.08),0_0_0_1px_rgba(15,23,42,0.05)]'
					: 'gmt-bg-transparent gmt-text-slate-600 hover:gmt-text-slate-900 hover:gmt-bg-white/60 gmt-font-medium gmt-cursor-pointer';

				/*
				 * A locked track still says which answer is in force, because
				 * that is a fact about the meeting and not about the licence.
				 * It just stops offering to change it: no hover, no pointer, and
				 * the tile keeps its lift so the row still reads as answered
				 * rather than as empty.
				 */
				if ( disabled ) {
					state = on
						? 'gmt-bg-white gmt-text-slate-500 gmt-font-semibold gmt-cursor-not-allowed gmt-shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
						: 'gmt-bg-transparent gmt-text-slate-400 gmt-font-medium gmt-cursor-not-allowed';
				}

				return (
					<label
						key={ option.value }
						className={ `gmt-opt gmt-relative gmt-inline-flex gmt-items-center gmt-justify-center gmt-h-8 gmt-px-3.5 gmt-rounded-[8px] gmt-border-0 gmt-text-[13.5px] gmt-leading-none gmt-whitespace-nowrap gmt-cursor-pointer gmt-transition-colors gmt-duration-150 motion-reduce:gmt-transition-none ${ state }` }
					>
						<input
							className="gmt-opt-input"
							type="radio"
							name={ name }
							value={ option.value }
							checked={ on }
							disabled={ disabled }
							onChange={ () => onChange( option.value ) }
						/>

						{ option.label }
					</label>
				);
			} ) }
		</div>
	);
}
