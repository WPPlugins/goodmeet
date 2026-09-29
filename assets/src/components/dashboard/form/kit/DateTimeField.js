import React from 'react';

import DateField from './DateField';
import TimeField from './TimeField';

/*
 * The pair, in the order they are decided.
 *
 * One row, two controls: the day takes the space it needs for a long month
 * name, the clock takes a fixed width because "12:45 PM" is as wide as it ever
 * gets. They were one text box holding "09/04/2026 3:16 PM", which is a format
 * for a machine to parse rather than for a person to read.
 *
 * `withTime={ false }` is for the rows that genuinely are a date: the end of a
 * recurrence, which repeats on a day and has no clock of its own.
 *
 * @param {Object}   props
 * @param {string}   props.id        Handed to the day control, which is what
 *                                   the row's label points at.
 * @param {string}   props.value     ISO string, in the meeting's own timezone.
 * @param {string}   props.timezone
 * @param {Function} props.onChange  Called with the new ISO string.
 * @param {string}   [props.min]     Nothing before this day can be chosen.
 */
export default function DateTimeField( { id, value, timezone, onChange, min, disabled = false, withTime = true } ) {
	return (
		<span className="gmt-flex gmt-items-center gmt-gap-2 gmt-w-full">
			<DateField
				id={ id }
				value={ value }
				timezone={ timezone }
				onChange={ onChange }
				min={ min }
				disabled={ disabled }
			/>

			{ withTime && (
				<TimeField
					value={ value }
					timezone={ timezone }
					onChange={ onChange }
					disabled={ disabled }
				/>
			) }
		</span>
	);
}
