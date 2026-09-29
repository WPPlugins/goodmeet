import React, { useState } from 'react';

import {
	ArrowRight,
	ArrowUpRight,
	BookOpen,
	Check,
	FacebookIcon,
	Headset,
	YouTubeIcon,
} from '../icons';
import { HELP_CHANNELS, SETUP_STEPS } from '../content';
import BuildRecipes from '../BuildRecipes';
import NextBest from '../NextBest';
import { remember } from '../dismiss';

const { __, sprintf } = wp.i18n;

/*
 * The first tab, and the one most people will only ever open.
 *
 * Somebody landing on Get Started is far more likely to be stuck than shopping,
 * so getting help is the whole point of this screen and everything else is
 * secondary. That is why the help panel comes first and the three setup steps
 * sit underneath it - the same order DriveHub's Get Started uses, for the same
 * reason.
 *
 * Three of the four destinations have a real logo, so they use it: a person
 * recognises the YouTube or Facebook mark before they have read a single word,
 * which is the whole job of an icon in a card grid. Each tile is tinted with
 * that brand's own colour, so a card reads as "this goes to YouTube" rather than
 * as an arbitrary pastel.
 *
 * Documentation has no brand to borrow, so it keeps an outline glyph in amber.
 * Inventing a logo for it would be worse than not having one.
 */

/*
 * Per-channel styling, keyed by the ids in content.js.
 *
 * The class carries the tint; the component carries the glyph. Splitting them
 * this way keeps the brand hexes in one CSS block instead of scattered through
 * JSX, and keeps content.js free of markup.
 */
const CHANNEL_ICONS = {
	docs: () => <BookOpen size={ 24 } />,
	video: () => <YouTubeIcon size={ 26 } />,
	community: () => <FacebookIcon size={ 25 } />,
	support: () => <Headset size={ 26 } />,
};

function ChannelCard( { id, title, desc, action, href } ) {
	const Glyph = CHANNEL_ICONS[ id ] || CHANNEL_ICONS.docs;

	return (
		<a
			className={ `gmt-gs-chan gmt-gs-chan--${ id }` }
			href={ href }
			target="_blank"
			rel="noreferrer noopener"
			aria-label={ action }
		>
			<span className="gmt-gs-chan__tile">
				<Glyph />
			</span>

			{ /* The corner badge. Always drawn, fills dark on hover and focus, so
			     nothing shifts and the affordance is visible at rest. */ }
			<span className="gmt-gs-chan__badge" aria-hidden="true">
				<ArrowUpRight size={ 15 } />
			</span>

			<h3 className="gmt-gs-chan__title">{ title }</h3>
			<p className="gmt-gs-chan__desc">{ desc }</p>
		</a>
	);
}

export default function HelpTab( { isPro, setup, site } ) {
	const state = setup || {};
	const doneCount = SETUP_STEPS.filter( ( item ) => item.done( state ) ).length;
	const allDone = doneCount === SETUP_STEPS.length;

	/*
	 * The first step that is not done. Steps unlock each other in order,
	 * so this is the one - and the only one - that gets a button.
	 */
	const nextId = ( SETUP_STEPS.find( ( item ) => ! item.done( state ) ) || {} ).id;

	/*
	 * Whether the finished checklist is still on screen.
	 *
	 * Initialised from the server, then held locally so dismissing it takes
	 * effect on the click rather than on the next page load. The write is fired
	 * and forgotten - see dismiss.js for why that order is deliberate.
	 */
	const [ setupHidden, setSetupHidden ] = useState( Boolean( site.setupDismissed ) );

	const dismissSetup = () => {
		setSetupHidden( true );
		remember( site, 'setup' );
	};

	return (
		<>
			{ /* The help panel - the reason this tab exists. */ }
			<section className="gmt-gs-help">
				<header className="gmt-gs-help__head">
					<h2 className="gmt-gs-section__title">{ __( 'Stuck? We’ve got you.', 'goodmeet' ) }</h2>
					<p className="gmt-gs-section__lede">
						{ __( 'Read it, watch it, or ask us, whichever is fastest.', 'goodmeet' ) }
					</p>
				</header>

				<div className="gmt-gs-help__grid">
					{ HELP_CHANNELS.map( ( channel ) => (
						<ChannelCard key={ channel.id } { ...channel } />
					) ) }
				</div>

			</section>

			{ /*
			  * The setup checklist, while there is still setup to do.
			  *
			  * Three rows, ticked from the site's own state, and one header
			  * rather than two. The panel used to open with its own "SETUP"
			  * eyebrow, its own count and a full-width progress bar, directly
			  * under a section title and a lede that had already said the same
			  * thing in prose. Four statements of "three steps, one done" is
			  * what made the block read as a template rather than a checklist,
			  * so the count moved up into the section header as a meter with
			  * one segment per step, and the panel now starts at row one.
			  *
			  * Only the next step carries a description, and only the next step
			  * carries a button. A row that is finished, and a row that cannot
			  * be started yet, are both answered by their title alone - three
			  * grey sentences of the same length and shape is the tell, not the
			  * information.
			  */ }
			{ ! allDone && (
				<section className="gmt-gs-section gmt-gs-section--spaced">
					<header className="gmt-gs-section__head gmt-gs-section__head--centred">
						<h2 className="gmt-gs-section__title">
							{ __( 'Get to your first meeting', 'goodmeet' ) }
						</h2>
					</header>

					{ /*
					  * The checklist panel.
					  *
					  * One header inside the panel rather than a second heading
					  * stacked under the section's own: a card title on the left
					  * and the count on the right, which is what a card header is
					  * for. The count is words. It carried a three-segment meter
					  * for a while and that had to go - the segments filled from
					  * a running total rather than from each step, so a site that
					  * had finished steps one and three lit segments one and two,
					  * a picture contradicting the rows an inch below it.
					  *
					  * Every row is two lines, and the second line changes job
					  * with the row's state. Before a step is done it says how to
					  * do it. After, it reports: "Zoom is connected", "4 meetings
					  * so far". A finished row keeping its instructions is dead
					  * text, and a finished row with nothing under its title is a
					  * gap - this is neither, and it means no two rows on the
					  * panel are ever the same shape of sentence.
					  */ }
					<div className="gmt-gs-setup">
						<div className="gmt-gs-setup__head">
							<h3 className="gmt-gs-setup__label">{ __( 'Milestones', 'goodmeet' ) }</h3>
							<p className="gmt-gs-setup__count">
								{ sprintf( __( '%1$d of %2$d done', 'goodmeet' ), doneCount, SETUP_STEPS.length ) }
							</p>
						</div>

						<ol className="gmt-gs-setup__list">
							{ SETUP_STEPS.map( ( item ) => {
								const isDone = item.done( state );
								const isNext = ! isDone && item.id === nextId;

								return (
									<li
										key={ item.id }
										className={ `gmt-gs-setup__item${ isDone ? ' gmt-gs-setup__item--done' : '' }${ isNext ? ' gmt-gs-setup__item--next' : '' }` }
									>
										<span className="gmt-gs-setup__mark" aria-hidden="true">
											{ isDone ? <Check size={ 14 } strokeWidth={ 3 } /> : item.step }
										</span>

										<div className="gmt-gs-setup__body">
											{ /*
											  * A finished row's title is its own way back in, so
											  * the panel keeps one control - the button on the
											  * step still to do. A quiet link at the end of every
											  * done row put two controls at the same size, weight
											  * and x-position, which reads as a generated column
											  * rather than as two destinations.
											  */ }
											<h4 className="gmt-gs-setup__step">
												{ isDone ? (
													<a className="gmt-gs-setup__titlelink" href={ item.href }>
														{ item.title }
													</a>
												) : (
													item.title
												) }
											</h4>

											<p className="gmt-gs-setup__desc">
												{ isDone ? item.report( state ) : item.desc }
											</p>
										</div>

										{ isNext && (
											<a className="gmt-gs-btn gmt-gs-btn--solid gmt-gs-setup__cta" href={ item.href }>
												{ item.action }
												<ArrowRight size={ 14 } strokeWidth={ 2.25 } />
											</a>
										) }
									</li>
								);
							} ) }
						</ol>
					</div>
				</section>
			) }

			{ /*
			  * The finished checklist, down to one line.
			  *
			  * Three ticked rows are a trophy cabinet: they take a third of the
			  * screen to say something the user already knows. This keeps the
			  * confirmation - somebody who has just finished wants to see that
			  * it registered - and gives it an end date, because it can be sent
			  * away for good.
			  */ }
			{ allDone && ! setupHidden && (
				<div className="gmt-gs-section gmt-gs-section--spaced gmt-gs-donebar">
					<span className="gmt-gs-donebar__mark" aria-hidden="true">
						<Check size={ 14 } strokeWidth={ 2.75 } />
					</span>

					<p className="gmt-gs-donebar__text">
						<strong>{ __( 'All three reached', 'goodmeet' ) }</strong>{ ' ' }
						{ __( 'Google is connected, and a meeting of yours is live on your site.', 'goodmeet' ) }
					</p>

					<button type="button" className="gmt-gs-donebar__dismiss" onClick={ dismissSetup }>
						{ __( 'Dismiss', 'goodmeet' ) }
					</button>
				</div>
			) }

			{ allDone && (
				<NextBest actions={ site.actions } config={ site } />
			) }

			{ /*
			  * What people build with it, which is not the same as what it does.
			  * The checklist above stops being useful the day it is finished;
			  * this section is the one a returning user still has a reason to
			  * read.
			  */ }
			<BuildRecipes isPro={ isPro } />

		</>
	);
}
