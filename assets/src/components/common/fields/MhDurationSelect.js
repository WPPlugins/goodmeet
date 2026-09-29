import React from 'react';

import { Select as HouseSelect } from '../../dashboard/form/kit/controls';
import { langString } from '../../../Helpers';

/*
 * How long a meeting runs, as two dropdowns.
 *
 * Both were native, which put a system menu on the one row of the old edit
 * forms that sits next to controls the kit already draws. They are the house
 * dropdown now, at the same 84px the wizard gives them, and the row keeps its
 * "hours" and "minutes" labels because a bare 0 and 40 beside each other is a
 * puzzle rather than a duration.
 *
 * `gmt-tw` on the wrapper because these screens do not all sit inside one:
 * utilities compile as `.gmt-tw .gmt-<utility>` in this build.
 */
const MhDurationSelect = ( { label, description, hours, minutes, onChangeHours, onChangeMinutes } ) => {
	const hourLabel = hours >= 0 && hours <= 1 ? langString( 'hour' ) : langString( 'hours' );
	const minuteLabel = minutes >= 0 && minutes <= 1 ? langString( 'minute' ) : langString( 'minutes' );

	return (
		<div className="gmt-form-group">
			<label>
				{ label }
				{ description && <small className="description">{ description }</small> }
			</label>

			<div className="input-wrapper duration-select">
				<span className="gmt-tw gmt-inline-flex gmt-items-center gmt-gap-2">
					<HouseSelect
						name="duration_hours"
						value={ hours }
						onChange={ ( name, next ) => onChangeHours( next ) }
						width={ 84 }
						ariaLabel={ langString( 'hours' ) }
						options={ [ ...Array( 25 ).keys() ].map( ( hour ) => ( { value: hour, label: String( hour ) } ) ) }
					/>

					<span className="select-right-label right-space">{ hourLabel }</span>

					<HouseSelect
						name="duration_minutes"
						value={ minutes }
						onChange={ ( name, next ) => onChangeMinutes( next ) }
						width={ 84 }
						ariaLabel={ langString( 'minutes' ) }
						options={ [ 0, 15, 30, 40 ].map( ( minute ) => ( { value: minute, label: String( minute ) } ) ) }
					/>

					<span className="select-right-label">{ minuteLabel }</span>
				</span>
			</div>
		</div>
	);
};

export default MhDurationSelect;
