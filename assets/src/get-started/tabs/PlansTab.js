import React from 'react';

import { Check, Minus } from '../icons';
import { PLAN_COMPARISON } from '../content';

const { __ } = wp.i18n;

/*
 * Free against Pro, condensed to what a new user can act on.
 *
 * The full seventy-row table lives on the upgrade page and does not need
 * repeating here; every row below is taken from it, so the two can only agree.
 *
 * The column for the plan you are on is tinted and badged, so the table answers
 * "what do I have" before it answers "what could I have".
 */

/** Renders one cell: a tick, a dash, or a named tier such as Basic. */
function Cell( { value } ) {
	if ( value === true ) {
		return (
			<>
				<Check className="gmt-gs-yes" size={ 16 } strokeWidth={ 2.75 } />
				<span className="gmt-gs-sr">{ __( 'Included', 'goodmeet' ) }</span>
			</>
		);
	}

	if ( value === false ) {
		return (
			<>
				<Minus className="gmt-gs-no" size={ 16 } strokeWidth={ 2.25 } />
				<span className="gmt-gs-sr">{ __( 'Not included', 'goodmeet' ) }</span>
			</>
		);
	}

	return (
		<span className={ `gmt-gs-tier${ value === 'Advanced' ? ' gmt-gs-tier--pro' : '' }` }>
			{ value }
		</span>
	);
}

export default function PlansTab( { isPro } ) {
	return (
		<section className="gmt-gs-section gmt-gs-plans-wrap">
			<header className="gmt-gs-section__head gmt-gs-section__head--centred">
				<h2 className="gmt-gs-section__title">{ __( 'Free and Pro, side by side', 'goodmeet' ) }</h2>
				<p className="gmt-gs-section__lede">
					{ __( 'Only what exists today. A plan table is no place for a roadmap.', 'goodmeet' ) }
				</p>
			</header>

			<div className="gmt-gs-plans">
				<div className="gmt-gs-plans__scroll">
					<table>
						<thead>
							<tr>
								<th scope="col">{ __( 'Feature', 'goodmeet' ) }</th>
								<th scope="col" className={ isPro ? undefined : 'gmt-gs-plans__current' }>
									{ __( 'Free', 'goodmeet' ) }
									{ ! isPro && <span className="gmt-gs-plans__badge">{ __( 'Your plan', 'goodmeet' ) }</span> }
								</th>
								<th scope="col" className={ isPro ? 'gmt-gs-plans__current' : undefined }>
									{ __( 'Pro', 'goodmeet' ) }
									{ isPro && <span className="gmt-gs-plans__badge">{ __( 'Your plan', 'goodmeet' ) }</span> }
								</th>
							</tr>
						</thead>

						<tbody>
							{ PLAN_COMPARISON.map( ( group ) => (
								<React.Fragment key={ group.group }>
									<tr className="gmt-gs-plans__group">
										<td colSpan={ 3 }>{ group.group }</td>
									</tr>

									{ group.rows.map( ( row ) => (
										<tr key={ row.label }>
							<td className="gmt-gs-plans__label">
								{ row.label }
								{ row.tag && (
									<span className="gmt-gs-plans__tag">{ row.tag }</span>
								) }
							</td>
											<td className={ isPro ? undefined : 'gmt-gs-plans__current' }>
												<Cell value={ row.free } />
											</td>
											<td className={ isPro ? 'gmt-gs-plans__current' : undefined }>
												<Cell value={ row.pro } />
											</td>
										</tr>
									) ) }
								</React.Fragment>
							) ) }
						</tbody>
					</table>
				</div>
			</div>
		</section>
	);
}
