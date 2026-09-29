import React from 'react';

const pad = ( value ) => String( value ).padStart( 2, '0' );

/**
 * One countdown unit: a boxed number with its label underneath.
 *
 * The label sits outside the box, as in the supplied design.
 *
 * @param {Object} props       Component props.
 * @param {number} props.value The number, padded to two digits.
 * @param {string} props.unit  The unit label, already translated.
 * @return {JSX.Element} The unit.
 */
function Unit( { value, unit } ) {
	return (
		<div className="pro-modal__unit">
			<div className="pro-modal__unit-box">
				<span className="pro-modal__digit">{ pad( value ) }</span>
			</div>
			<span className="pro-modal__unit-label">{ unit }</span>
		</div>
	);
}

/**
 * The four boxes.
 *
 * `aria-hidden` is deliberate and stays. A polite live region announcing once a
 * second talks over everything else in the dialog and makes it unusable with a
 * screen reader; the urgency line above already carries the meaning, and a
 * countdown is decoration on top of it.
 *
 * @param {Object} props        Component props.
 * @param {Object} props.left   `{ days, hours, minutes, seconds }`.
 * @param {Object} props.labels The four unit labels, already translated.
 * @return {JSX.Element} The row.
 */
export default function Countdown( { left, labels } ) {
	return (
		<div aria-hidden="true" className="pro-modal__countdown">
			<Unit value={ left.days } unit={ labels.days } />
			<Unit value={ left.hours } unit={ labels.hours } />
			<Unit value={ left.minutes } unit={ labels.minutes } />
			<Unit value={ left.seconds } unit={ labels.seconds } />
		</div>
	);
}
