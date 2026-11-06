import React from 'react';

const pad = ( value ) => String( value ).padStart( 2, '0' );

/**
 * One countdown unit: a boxed number with its label underneath.
 *
 * @param {Object} props       Component props.
 * @param {string} props.value The number, already formatted.
 * @param {string} props.unit  The unit label, already translated.
 * @param {string} [props.mod] A modifier class for the unit.
 * @return {JSX.Element} The unit.
 */
function Unit( { value, unit, mod = '' } ) {
	return (
		<div className={ `pro-modal__unit${ mod ? ` ${ mod }` : '' }` }>
			<div className="pro-modal__unit-box">
				{ /* Keyed on the value so the seconds settle in on each tick. */ }
				<span className="pro-modal__digit" key={ value }>
					{ value }
				</span>
			</div>
			<span className="pro-modal__unit-label">{ unit }</span>
		</div>
	);
}

const Sep = () => <span className="pro-modal__sep" />;

/**
 * Days, hours, minutes and seconds, in the owner's SVG order and layout.
 *
 * `aria-hidden` is deliberate and stays. A live region announcing once a second
 * talks over everything else in the dialog; the line above already says when
 * the sale ends.
 *
 * @param {Object} props        Component props.
 * @param {Object} props.left   `{ days, hours, minutes, seconds }`.
 * @param {Object} props.labels The four unit labels, already translated.
 * @return {JSX.Element} The row.
 */
export default function Countdown( { left, labels } ) {
	return (
		<div aria-hidden="true" className="pro-modal__countdown">
			<Unit value={ String( left.days ) } unit={ labels.days } />
			<Sep />
			<Unit value={ pad( left.hours ) } unit={ labels.hours } />
			<Sep />
			<Unit value={ pad( left.minutes ) } unit={ labels.minutes } />
			<Sep />
			<Unit value={ pad( left.seconds ) } unit={ labels.seconds } mod="pro-modal__unit--secs" />
		</div>
	);
}
