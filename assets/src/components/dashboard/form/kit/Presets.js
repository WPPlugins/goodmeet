import React from 'react';

import { MOTION_COLORS, RING } from '../../../common/tokens';

/*
 * A row of one-click answers above a fiddly control.
 *
 * Two controls on this form cost far more than they are worth. A date and time
 * picker is the most awkward interaction on the screen, and almost every
 * meeting starts today, tomorrow, or a week from now. Duration is two dropdowns
 * for an answer that is nearly always thirty, forty five or sixty minutes.
 *
 * The presets do not replace either control. They sit above it, and the control
 * stays exactly where it was for the answers a preset cannot give. That is the
 * whole trick: the common case becomes one click, and the uncommon case costs
 * nothing extra.
 *
 * A preset that matches the current value reads as selected, so the row doubles
 * as a statement of where things stand rather than only as a set of buttons.
 *
 * @param {Array}    props.options `[ { label, value, active } ]`
 * @param {Function} props.onPick  Called with the option.
 */
export default function Presets( { options = [], onPick, label } ) {
	if ( ! options.length ) {
		return null;
	}

	return (
		<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-1.5 gmt-mb-2" role="group" aria-label={ label }>
			{ options.map( ( option ) => (
				<button
					key={ option.label }
					type="button"
					onClick={ () => onPick( option ) }
					aria-pressed={ option.active }
					className={ `gmt-inline-flex gmt-items-center gmt-h-8 gmt-px-2.5 gmt-rounded-lg gmt-border-0 gmt-text-[12.5px] gmt-font-medium gmt-cursor-pointer ${ MOTION_COLORS } ${ RING } ${
						option.active
							? 'gmt-bg-[#EEF4FE] gmt-text-[#0A52D0] gmt-font-semibold gmt-shadow-[inset_0_0_0_1px_#C7DCFD]'
							: 'gmt-bg-white gmt-text-slate-600 hover:gmt-text-slate-900 gmt-shadow-[inset_0_0_0_1px_#E2E8F0] hover:gmt-bg-slate-50'
					}` }
				>
					{ option.label }
				</button>
			) ) }
		</div>
	);
}
