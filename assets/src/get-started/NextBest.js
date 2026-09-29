import React, { useState } from 'react';

import { ArrowRight, Check, Minus, Sparkles, Zap } from './icons';
import MhProBadge from '../components/common/MhProBadge';
import { remember } from './dismiss';

const { __ } = wp.i18n;

/*
 * The suggestions, once setup is old news.
 *
 * Every row is an observation about this site that the reader could act on
 * today - twelve meetings and none of them published, four meetings with no
 * date, every meeting on one platform. None of them is a feature
 * advertisement, and the one Pro row only appears when the site's own history
 * argues for it. PHP decides which rows exist; this file only draws them.
 *
 * Each is dismissible and stays dismissed, per user. That is the price of
 * putting anything unsolicited on a screen: if it cannot be sent away for
 * good, it is a nag, and people learn to skip the whole panel rather than the
 * one row that annoyed them.
 */

const TONE_ICONS = {
	do: () => <ArrowRight size={ 15 } strokeWidth={ 2.25 } />,
	fix: () => <Minus size={ 15 } strokeWidth={ 2.5 } />,
	try: () => <Zap size={ 15 } />,
	pro: () => <Sparkles size={ 15 } />,
};

export default function NextBest( { actions, config } ) {
	const [ hidden, setHidden ] = useState( [] );

	const visible = ( actions || [] ).filter( ( item ) => ! hidden.includes( item.id ) );

	if ( visible.length === 0 ) {
		return null;
	}

	const dismiss = ( id ) => {
		setHidden( ( current ) => [ ...current, id ] );
		remember( config, 'action', id );
	};

	return (
		<section className="gmt-gs-section gmt-gs-section--spaced gmt-gs-next-wrap">
			<header className="gmt-gs-section__head gmt-gs-section__head--centred">
				<h2 className="gmt-gs-section__title">{ __( 'Worth doing next', 'goodmeet' ) }</h2>
				<p className="gmt-gs-section__lede">
					{ __( 'Read off your own meetings, not off a feature list.', 'goodmeet' ) }
				</p>
			</header>

			<ul className="gmt-gs-next">
				{ visible.map( ( item ) => {
					const Glyph = TONE_ICONS[ item.tone ] || TONE_ICONS.do;

					return (
						<li key={ item.id } className={ `gmt-gs-next__item gmt-gs-next__item--${ item.tone }` }>
							<span className="gmt-gs-next__glyph" aria-hidden="true">
								<Glyph />
							</span>

							<div className="gmt-gs-next__body">
								<h3 className="gmt-gs-next__title">
									{ item.title }
									{ item.plan === 'Pro' && (
										<MhProBadge className="gmt-gs-next__plan" />
									) }
								</h3>
								<p className="gmt-gs-next__desc">{ item.desc }</p>

								<a className="gmt-gs-card__action" href={ item.href }>
									{ item.cta }
									<ArrowRight size={ 14 } />
								</a>
							</div>

							{ /*
							  * A real button with a real label. An unlabelled x
							  * in a corner is announced as "button" and nothing
							  * else, which is no use to anybody who cannot see
							  * where it sits.
							  */ }
							<button
								type="button"
								className="gmt-gs-next__dismiss"
								onClick={ () => dismiss( item.id ) }
							>
								<Check size={ 14 } strokeWidth={ 2.5 } />
								<span className="gmt-gs-sr">Dismiss: { item.title }</span>
							</button>
						</li>
					);
				} ) }
			</ul>
		</section>
	);
}
