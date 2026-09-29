import React, { useState } from 'react';

import { ArrowRight, ChevronDown } from '../icons';
import { FAQS, LINKS } from '../content';

const { __ } = wp.i18n;

/*
 * The questions people ask before trusting a meeting plugin.
 *
 * Laid out the way DriveHub's FAQ tab is: a narrow centred column, one light
 * bordered panel, and a closing card that offers the docs and a person.
 *
 * One flat list, no section headings. A draft of this grouped the questions
 * under four labels, and the labels read as furniture: an accordion is already
 * scanned by its questions, so headings between them only added rows that
 * cannot be opened. The order carries the same information - setting up, then
 * publishing, then Pro, then billing.
 *
 * One answer open at a time. Letting several open at once turns the list into
 * a wall of prose and loses the scannability that made an accordion the right
 * shape for this in the first place.
 *
 * The panel is a real <button aria-expanded> with a labelled region, not a
 * <div onClick>, so it is reachable by Tab and announced correctly. Its open
 * and closed heights are animated with grid-template-rows rather than a
 * measured pixel height, which needs no layout read on any frame.
 */

export default function FaqTab( { onGetHelp } ) {
	const [ openIndex, setOpenIndex ] = useState( 0 );

	return (
		<section className="gmt-gs-section gmt-gs-faq-wrap">
			<header className="gmt-gs-section__head gmt-gs-section__head--centred">
				<h2 className="gmt-gs-section__title">{ __( 'Questions worth asking', 'goodmeet' ) }</h2>
				<p className="gmt-gs-section__lede">
					{ __( 'Answers written to be true of this build, not of a roadmap.', 'goodmeet' ) }
				</p>
			</header>

			<div className="gmt-gs-faq">
				{ FAQS.map( ( item, index ) => {
					const isOpen = openIndex === index;
					const panelId = `gmt-gs-faq-panel-${ index }`;
					const buttonId = `gmt-gs-faq-button-${ index }`;

					return (
						<div key={ item.q } className="gmt-gs-faq__item">
							<h3 className="gmt-gs-faq__heading">
								<button
									type="button"
									id={ buttonId }
									className="gmt-gs-faq__q"
									aria-expanded={ isOpen }
									aria-controls={ panelId }
									onClick={ () => setOpenIndex( isOpen ? -1 : index ) }
								>
									<span>{ item.q }</span>
									<ChevronDown className="gmt-gs-faq__chev" size={ 16 } strokeWidth={ 2 } />
								</button>
							</h3>

							<div
								id={ panelId }
								role="region"
								aria-labelledby={ buttonId }
								className={ `gmt-gs-faq__a${ isOpen ? ' gmt-gs-faq__a--open' : '' }` }
							>
								<div>
									<p>{ item.a }</p>
								</div>
							</div>
						</div>
					);
				} ) }
			</div>

			{ /*
			  * The closing card, ported from DriveHub.
			  *
			  * Two ways out rather than one: the docs, for somebody who would
			  * rather read than wait, and a person, for somebody who has already
			  * read. Get in touch is the filled control because it is the one
			  * that ends the problem.
			  */ }
			<div className="gmt-gs-faq-cta">
				<div>
					<h3 className="gmt-gs-faq-cta__title">{ __( 'Not answered here?', 'goodmeet' ) }</h3>
					<p className="gmt-gs-faq-cta__desc">
						{ __( 'The docs go deeper, and a real person reads every message.', 'goodmeet' ) }
					</p>
				</div>

				<div className="gmt-gs-faq-cta__actions">
					<a
						className="gmt-gs-btn gmt-gs-btn--ghost"
						href={ LINKS.docs }
						target="_blank"
						rel="noreferrer noopener"
					>
						{ __( 'Read the docs', 'goodmeet' ) }
					</a>

					<button
						type="button"
						className="gmt-gs-btn gmt-gs-btn--solid"
						onClick={ onGetHelp }
					>
						{ __( 'Get in touch', 'goodmeet' ) }
						<ArrowRight size={ 14 } strokeWidth={ 2.25 } />
					</button>
				</div>
			</div>
		</section>
	);
}
