import React, { useId } from 'react';

import MhHint from '../MhHint';
import MhProBadge from '../MhProBadge';
import Segmented, { fitsSegmented } from '../../dashboard/form/kit/Segmented';
import { Select as HouseSelect } from '../../dashboard/form/kit/controls';
import { useGoodmeetAdmin } from '../../../App/GoodmeetAdminContext';
import { langString } from '../../../Helpers';

/*
 * The settings screens' select, on the house control.
 *
 * This rendered a bare `<select>`, which meant the timezone row on all five
 * Platform Settings screens opened a system menu holding a hundred and
 * thirty four options with no way to search it - the same control, and the same
 * problem, the meeting wizard replaced months ago. Six more rows across Google
 * Meet, Webex and Jitsi did the smaller version of it.
 *
 * So it asks the same two questions the meeting wizard asks, in the same order.
 * Two to four options that fit on one line are a segmented control - a choice
 * you can read without opening anything, which is what "Busy or Free" deserves.
 * Anything longer opens the kit's panel, with a filter once the list is long
 * enough to need one. Nothing about this component's contract changes: same
 * props, same `onChange( name, value )`, same wrapper markup, so the Pro badge,
 * the "New" tag and the notes some rows print underneath all sit where they
 * sat.
 *
 * The import reaches into the meeting form's kit, which is the wrong direction
 * for a folder named `common` and the right one for the code: those controls are
 * the house style now, and copying them here to avoid the path would be how a
 * plugin ends up with two of everything again.
 *
 * `gmt-tw` on the wrapper is not decoration. Utilities compile as
 * `.gmt-tw .gmt-<utility>` in this build, and these screens are not all
 * inside a wrapper that carries it, so the control brings its own scope.
 */
const MhSelect = ( { label, description, hint, options, value, onChange, name, disabled, isLocked, isNew = false } ) => {
	const { openProModal } = useGoodmeetAdmin();

	/* The segmented control names itself from the row label, which needs an id. */
	const labelId = useId();

	return (
		<div className="gmt-form-group">
			<label id={ labelId }>
				{ label }
				{ hint && <MhHint text={ hint } /> }
				{ description && <small className="description">{ description }</small> }
			</label>

			<div className="input-wrapper">
				<span className="gmt-tw gmt-block">
					{ fitsSegmented( options )
						? (
							<Segmented
								name={ name }
								labelledBy={ labelId }
								value={ value }
								onChange={ ( next ) => onChange( name, String( next ) ) }
								options={ options }
								disabled={ disabled }
							/>
						)
						: (
							<HouseSelect
								name={ name }
								value={ value }
								onChange={ onChange }
								options={ options }
								disabled={ disabled }
								ariaLabel={ label }
							/>
						) }
				</span>

				{ disabled && ( <div className="goodmeet_disabled" onClick={ openProModal }></div> ) }
				{ isLocked ? <MhProBadge onClick={ openProModal } className="select-pro" /> : '' }
				{ isNew && <span className="gmt-new-tag">{ langString( 'new' ) }</span> }

				{ 'host_id' === name && (
					<p className="gmt-field_right_dec">{ langString( 'note_no_hosts' ) }</p>
				) }

				{ 'meeting_type' === name && (
					<p className="gmt-field_right_dec">
						{ langString( 'note_webinar_plan' ) }{ ' ' }
						<a href="https://pricing.webex.com/is/en/hybrid-work/webinars/all-features/" target="__blank">
							{ langString( 'learn_more' ) }
						</a>
					</p>
				) }

				{ 'zoom_user_action' === name && (
					<div className="gmt-hint-wrapper">
						<ol>
							<li className="hint">
								<strong>{ langString( 'create' ) }</strong> - { langString( 'zoom_email_info' ) }
							</li>

							<li className="hint">
								<strong>{ langString( 'automated_create' ) }</strong> - { langString( 'automated_create_note' ) }
							</li>

							<li className="hint">
								<strong>{ langString( 'custom_create' ) }</strong> - { langString( 'custom_create_note' ) }
							</li>

							<li className="hint">
								<strong>{ langString( 'sso_create' ) }</strong> - { langString( 'sso_create_note' ) }
							</li>
						</ol>
					</div>
				) }
			</div>
		</div>
	);
};

export default MhSelect;
