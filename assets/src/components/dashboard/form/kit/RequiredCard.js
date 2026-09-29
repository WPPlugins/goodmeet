import React from 'react';

import { BTN_PRIMARY, PANEL_FLUSH, ROWS } from './tokens';

/*
 * The required fields, and the button.
 *
 * On a card of its own because the three groups below are cards already;
 * without one, the two fields somebody actually has to fill in floated on the
 * page ground while the thirty-five they can ignore each had a surface. Weight
 * running backwards against importance.
 *
 * The primary action sits inside this card rather than at the foot of the
 * page, and that is the whole argument of the screen: every field below has a
 * working default, so the form is complete here. Putting the button after the
 * optional groups would say the opposite - that you are expected to go through
 * them first.
 *
 * There is exactly one of these buttons. The old screen carried two, a sticky
 * one at the top and one at the bottom, both labelled Create Meeting.
 *
 * @param {Object}   props
 * @param {string}   props.action    The button's label.
 * @param {boolean}  props.isSaving
 * @param {string}   props.savingLabel
 */
export default function RequiredCard( { action, savingLabel, isSaving, children } ) {
	return (
		<div className={ `${ PANEL_FLUSH } gmt-mb-4` }>
			<div className={ ROWS }>
				{ children }
			</div>

			<div className="gmt-px-[18px] gmt-py-4 gmt-shadow-[inset_0_1px_0_#F1F5F9]">
				<button type="submit" className={ BTN_PRIMARY } disabled={ isSaving }>
					{ isSaving && (
						<svg
							className="gmt-animate-spin gmt-flex-none"
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							focusable="false"
							aria-hidden="true"
						>
							<circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.3" />
							<path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
						</svg>
					) }

					{ isSaving ? savingLabel : action }
				</button>
			</div>
		</div>
	);
}
