import React, { useState } from 'react';

import { ArrowRight, Check, ChevronDown } from './icons';
import { BUILD_RECIPES, LINKS } from './content';
import MhProBadge from '../components/common/MhProBadge';
import RecipeArt from './RecipeArt';

const { __ } = wp.i18n;

/*
 * The four things people build, as cards that open.
 *
 * They used to be four static tiles: a title, a sentence, a parts list. That is
 * a brochure, and a brochure on a Get Started page is the thing people scroll
 * past. Now the closed card sells the idea and the open one says how, in the
 * order somebody would do it, with the shortcode ready to copy.
 *
 * One open at a time, like the FAQ. Four open cards is the wall of prose the
 * accordion existed to avoid, and the grid would jump around as each one grew.
 *
 * The whole card is the control. A "learn more" link in the corner would give
 * somebody a 90x20 target for a 260x300 card that is obviously clickable, and
 * every card here does exactly one thing when clicked.
 */

/**
 * Copies text and reports whether the browser allowed it.
 *
 * The clipboard API is unavailable on http:// in some browsers, and wp-admin on
 * a local site is exactly that, so the fallback is not theoretical. Failing
 * silently would leave somebody pressing a button that never confirms, so the
 * caller shows the code selected instead.
 *
 * @param {string} text What to copy.
 * @return {Promise<boolean>} Whether it was copied.
 */
function copyText( text ) {
	if ( navigator.clipboard && window.isSecureContext ) {
		return navigator.clipboard.writeText( text ).then(
			() => true,
			() => false
		);
	}

	return Promise.resolve( false );
}

function Recipe( { item, isOpen, isLocked, onToggle } ) {
	const [ copied, setCopied ] = useState( false );
	const panelId = `gmt-gs-recipe-${ item.id }`;

	const copy = ( event ) => {
		event.stopPropagation();

		copyText( item.code ).then( ( ok ) => {
			if ( ! ok ) {
				return;
			}

			setCopied( true );
			setTimeout( () => setCopied( false ), 2000 );
		} );
	};

	return (
		<li
			className={ `gmt-gs-recipe${ isOpen ? ' gmt-gs-recipe--open' : '' }${ isLocked ? ' gmt-gs-recipe--pro' : '' }` }
		>
			<button
				type="button"
				className="gmt-gs-recipe__head"
				aria-expanded={ isOpen }
				aria-controls={ panelId }
				onClick={ onToggle }
			>
				<span className="gmt-gs-recipe__frame">
					<RecipeArt id={ item.id } />
				</span>

				<span className="gmt-gs-recipe__meta">
					<span className="gmt-gs-recipe__eyebrow">{ item.eyebrow }</span>

					{ /*
					  * Only the locked ones are labelled, and only for somebody who
					  * cannot use them. A FREE pill on the other two labels the
					  * default, which is noise, and a PRO pill shown to somebody who
					  * has already bought Pro is worse - it marks as out of reach a
					  * thing they paid for.
					  */ }
					{ isLocked && <MhProBadge className="gmt-gs-recipe__plan" /> }
				</span>

				<span className="gmt-gs-recipe__title">{ item.title }</span>
				<span className="gmt-gs-recipe__desc">{ item.desc }</span>

				<span className="gmt-gs-recipe__more">
					{ isOpen ? __( 'Hide the steps', 'goodmeet' ) : __( 'How to build it', 'goodmeet' ) }
					<ChevronDown className="gmt-gs-recipe__chev" size={ 15 } strokeWidth={ 2 } />
				</span>
			</button>

			<div
				id={ panelId }
				className={ `gmt-gs-recipe__panel${ isOpen ? ' gmt-gs-recipe__panel--open' : '' }` }
			>
				<div>
					<ol className="gmt-gs-recipe__steps">
						{ item.steps.map( ( step, index ) => (
							<li key={ step }>
								<span className="gmt-gs-recipe__num" aria-hidden="true">{ index + 1 }</span>
								{ step }
							</li>
						) ) }
					</ol>

					{ item.code && (
						<div className="gmt-gs-recipe__code">
							<code>{ item.code }</code>

							<button type="button" className="gmt-gs-recipe__copy" onClick={ copy }>
								{ copied ? <Check size={ 13 } strokeWidth={ 2.75 } /> : null }
								{ copied ? 'Copied' : 'Copy' }
							</button>
						</div>
					) }

					{ item.codeNote && <p className="gmt-gs-recipe__note">{ item.codeNote }</p> }

					{ /*
					  * A gate that only says "locked" is a dead end. If the steps
					  * above cannot be followed on this site, the card owes the
					  * reader the one link that changes that.
					  */ }
					{ isLocked && (
						<a className="gmt-gs-recipe__unlock" href={ LINKS.upgrade }>
							{ __( 'See what Pro adds', 'goodmeet' ) }
							<ArrowRight size={ 13 } strokeWidth={ 2.25 } />
						</a>
					) }
				</div>
			</div>
		</li>
	);
}

export default function BuildRecipes( { isPro } ) {
	const [ openId, setOpenId ] = useState( '' );

	return (
		<section className="gmt-gs-section gmt-gs-section--spaced">
			<header className="gmt-gs-section__head gmt-gs-section__head--centred">
				<h2 className="gmt-gs-section__title">{ __( 'Which of these are you?', 'goodmeet' ) }</h2>
				<p className="gmt-gs-section__lede">
					{ __( 'Four things people run with GoodMeet. Open the one that sounds like you.', 'goodmeet' ) }
				</p>
			</header>

			<ul className="gmt-gs-recipes">
				{ BUILD_RECIPES.map( ( item ) => (
					<Recipe
						key={ item.id }
						item={ item }
						isOpen={ openId === item.id }
						isLocked={ item.plan === 'Pro' && ! isPro }
						onToggle={ () => setOpenId( openId === item.id ? '' : item.id ) }
					/>
				) ) }
			</ul>
		</section>
	);
}
