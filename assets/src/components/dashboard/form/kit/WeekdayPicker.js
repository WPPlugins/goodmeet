import React from 'react';

import FormRow from './FormRow';
import { MOTION_COLORS } from '../../../common/tokens';
import { langString } from '../../../../Helpers';

/*
 * The days a weekly meeting repeats on.
 *
 * Seven day buttons in the control column, on the row grammar every other
 * field uses. Two passes got here and the middle one is the interesting one.
 *
 * It was seven native checkboxes under a `fieldset` and `legend`, laid out as
 * its own block because - the reasoning went - a row pairs one label with one
 * control, and this is one label against seven. That reasoning is what put a
 * full-width band across the middle of a card whose every other row reads
 * label-left, control-right: the label sat above its own controls, the row's
 * left edge moved, and the seven boxes ran the width of the card in a
 * different visual language from every control around them.
 *
 * The premise was wrong. A row pairs one label with one *answer*, and "which
 * days" is one answer that happens to be a set - the same shape as the
 * segmented controls two rows above, which are also several controls under one
 * label and sit in the column without trouble. `FormRow` already knows how to
 * do this: `group` names the row with a span instead of a `for` that could
 * only ever point at one of the seven, and `wide` lifts the 340px cap so the
 * days fit on one line.
 *
 * What is kept from that pass is its actual finding, which was an accessibility
 * bug: `MhCheckbox` put seven inputs under a single `<label>` belonging to none
 * of them, so a screen reader announced the group's name as the first
 * checkbox's accessible name and the other six had none at all. Every day here
 * is a real checkbox with its own label and its own full day name.
 *
 * The caller keeps the array. `onChange` receives the whole list with one
 * entry's `checked` flipped, which is the shape both platforms' handlers
 * already expect - the state stays exactly where it was.
 *
 * @param {Object}   props
 * @param {string}   props.label      What the set answers. "Repeats on".
 * @param {string}   [props.hint]     Under the label, as on any other row.
 * @param {Array}    props.weekdays   `[ { label, checked }, ... ]`
 * @param {Function} props.onChange   Called with the whole list, one flipped.
 */

/*
 * Sunday first, which is the order all eight builders already use. The lookup
 * below matches on the label rather than trusting the index, so a caller that
 * starts on Monday still gets the right short name.
 */
const DAYS = [ 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday' ];

/**
 * The three-letter form of a localised day name.
 *
 * @param {string} label The full day name the caller supplied.
 * @param {number} index Its position, used only when the name is unrecognised.
 * @return {string} Three letters, or the first three of whatever came in.
 */
function shortFor( label, index ) {
	const matched = DAYS.findIndex( ( key ) => langString( key ) === label );
	const key = DAYS[ -1 === matched ? index : matched ];

	return ( key && langString( `${ key }_short` ) ) || String( label || '' ).slice( 0, 3 );
}

/*
 * 44px square, which is the touch target floor, and the reason the names are
 * abbreviated: seven full names measure about 580px against the 480 this
 * column has, so they wrapped to a second line.
 *
 * The checked style is chosen in JS rather than through `peer-checked`, and
 * that is deliberate. Tailwind emits utilities in its own order, so a base
 * background and a variant that overrides it can land the wrong way round in
 * the sheet - it has already happened twice on this screen, once leaving a
 * selected calendar day invisible. React knows which days are on, so each state
 * gets its own complete class string and nothing has to win a cascade.
 *
 * Focus is an outline rather than a ring for the same reason: the ring would be
 * a second `box-shadow` competing with the one drawing the chip's edge.
 */
const DAY_BASE = `gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-11 gmt-h-11 gmt-rounded-[10px] gmt-text-[13px] gmt-font-semibold gmt-select-none peer-focus-visible:gmt-outline peer-focus-visible:gmt-outline-2 peer-focus-visible:gmt-outline-offset-2 peer-focus-visible:gmt-outline-[#188038] ${ MOTION_COLORS }`;

/* #8492A6 is the house's control edge, from the secondary button: 3.14:1 on
   white, where #CBD5E1 would be 1.47:1 and effectively not there. */
const DAY_OFF = `${ DAY_BASE } gmt-bg-white gmt-text-slate-600 gmt-shadow-[inset_0_0_0_1px_#8492A6] hover:gmt-bg-slate-50 hover:gmt-text-slate-900`;

/* Filled against outlined, so the selected days differ in shape and not only in
   colour. White on brand measures 5.4:1. */
const DAY_ON = `${ DAY_BASE } gmt-bg-brand gmt-text-white hover:gmt-bg-[#146C30] gmt-shadow-[0_1px_2px_rgba(24,128,56,0.24)]`;

export default function WeekdayPicker( { label, hint, weekdays = [], onChange } ) {
	return (
		<FormRow label={ label } hint={ hint } group wide>
			{ ( id ) => (
				<div
					role="group"
					aria-labelledby={ `${ id }-label` }
					className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-1.5"
				>
					{ weekdays.map( ( day, index ) => (
						<label key={ day.label } className="gmt-inline-flex gmt-cursor-pointer">
							<input
								type="checkbox"
								checked={ !! day.checked }
								onChange={ () => onChange(
									weekdays.map( ( entry, position ) => (
										position === index ? { ...entry, checked: ! entry.checked } : entry
									) )
								) }
								className="gmt-sr-only gmt-peer"
							/>

							{ /*
							  * The full name is the accessible name; the three
							  * letters are decoration. Both in the tree would
							  * have a screen reader announce "Sun Sunday".
							  */ }
							<span className="gmt-sr-only">{ day.label }</span>

							<span aria-hidden="true" className={ day.checked ? DAY_ON : DAY_OFF }>
								{ shortFor( day.label, index ) }
							</span>
						</label>
					) ) }
				</div>
			) }
		</FormRow>
	);
}
