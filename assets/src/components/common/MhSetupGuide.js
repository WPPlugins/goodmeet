import React, { useState } from 'react';
import { langString } from '../../Helpers';
import '../../scss/settings/setup-guide.scss';

/* The marks that wrap a label belonging to the other site. */
const OPEN = '[' + '[';
const CLOSE = ']' + ']';

/*
 * How to create the app on the other site, folded into the card that needs it.
 *
 * What this replaces: four numbered steps standing permanently between the
 * heading and the fields, each carrying a tooltip for the part that would not
 * fit. That guidance only existed while a pointer was held still on it - so it
 * vanished the moment you looked at the other tab, it arrived one disconnected
 * fact at a time, and on a tablet it did not exist at all.
 *
 * DriveHub already answered this on its own connect screen, and the answer is
 * the same shape here: one quiet strip on the card's bottom edge, weightless
 * shut and complete open. Three of its rules are worth naming, because each was
 * arrived at the hard way:
 *
 *   - The strip is the target, not the words on it. The padding lives on the
 *     button, so it fills the row, tints on hover, and rounds off the card's
 *     own bottom corners while it is closed.
 *   - The label asks the reader's question and then names what is behind it,
 *     length included. Somebody stuck does not gamble a click on an unknown.
 *   - The step that bites after everything already looks finished gets a shape
 *     of its own rather than a colour on a loose line.
 *
 * @param {Object} props
 * @param {string} props.label What the strip asks, in the reader's words.
 * @param {Array}  props.steps [{ title, detail, watchOut, href, slot }] in the order they
 *                    happen. Text in detail wrapped as [[like this]] is a label
 *                    on the other site rather than a word of ours.
 * @param {Array}  [props.links] [{ label, href }] the same guidance with pictures.
 * @param {boolean} [props.defaultOpen] Open on a first visit, when the caller
 *                    knows the reader has never filled this set in.
 * @param {string} [props.storageKey] Where to remember the reader own choice for
 *                    the length of the session, so an errand to the other site
 *                    does not reset it.
 * @param {Node}   [props.trailing] The strip's right end - the one control that
 *                    leaves for the site these steps describe.
 */

/*
 * The words you have to find on the other site, marked out from the words
 * telling you to find them.
 *
 * A step that says "the Develop menu is at the top right" makes the reader do
 * the separating: which of those words are Zoom's, and which are mine? Setting
 * Zoom's own labels apart answers it before the question is asked, and it is
 * what lets somebody scan the list for the label they are staring at rather
 * than read it.
 *
 * Written as [[Develop]] in the string so a translator keeps the marks and
 * translates around them.
 */
function renderDetail( text ) {
	const nodes = [];
	let rest = String( text || '' );
	let key = 0;

	while ( rest ) {
		const open = rest.indexOf( OPEN );
		const close = 0 > open ? -1 : rest.indexOf( CLOSE, open );

		if ( 0 > open || 0 > close ) {
			nodes.push( rest );
			break;
		}

		if ( open ) {
			nodes.push( rest.slice( 0, open ) );
		}

		nodes.push(
			<b className="gmt-guide__ui" key={ key++ }>
				{ rest.slice( open + OPEN.length, close ) }
			</b>
		);

		rest = rest.slice( close + CLOSE.length );
	}

	return nodes;
}

function ChevronGlyph() {
	return (
		<svg className="gmt-guide__chev" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
			<path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

function ArrowGlyph() {
	return (
		<svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
			<path d="M6 10.1 10.4 5.7M6.7 5.5h3.9v3.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

/*
 * Whether the steps were left open, across a trip to the other site.
 *
 * Setting these keys means leaving for ten minutes and coming back, and a
 * reader who had the steps open when they left was starting again from a shut
 * strip on their return. Session storage rather than local: it should survive
 * the errand, not last forever.
 *
 * Every access is guarded. Private windows, cleared site data and browsers set
 * to block storage all throw here rather than returning null.
 */
function readOpen( key ) {
	if ( ! key ) {
		return null;
	}

	try {
		const v = window.sessionStorage.getItem( key );
		return null === v ? null : '1' === v;
	} catch ( e ) {
		return null;
	}
}

function writeOpen( key, value ) {
	if ( ! key ) {
		return;
	}

	try {
		window.sessionStorage.setItem( key, value ? '1' : '0' );
	} catch ( e ) {
		/* Not worth telling anybody about: the strip still opens and shuts. */
	}
}

const MhSetupGuide = ( { label, steps, links, trailing, defaultOpen = false, storageKey } ) => {
	/*
	 * Shut until asked for.
	 *
	 * Four steps unfolded in front of somebody who did not ask for them is four
	 * steps standing between the reader and the form. The strip says what is
	 * behind it and how long it is, which is enough to decide on.
	 *
	 * `defaultOpen` stays available for a caller that knows better, but nothing
	 * passes it today. A remembered choice beats both.
	 */
	const [ open, setOpen ] = useState( () => {
		const remembered = readOpen( storageKey );
		return null === remembered ? defaultOpen : remembered;
	} );

	const toggle = () => {
		const next = ! open;
		setOpen( next );
		writeOpen( storageKey, next );
	};

	if ( ! Array.isArray( steps ) || ! steps.length ) {
		return null;
	}

	return (
		<div className={ `gmt-guide${ open ? ' is-open' : '' }` }>
			{ /*
			  * The question, then the button that answers it, side by side.
			  *
			  * The way out spent time at the far right of this row, which is
			  * outside the field of view of anybody reading the question at the
			  * left - so it went unnoticed, and a reader who opened the steps
			  * was told to open the Zoom marketplace with no visible way to do
			  * it. It sits next to the question now, and stays there whether
			  * the steps are open or shut.
			  */ }
			<div className="gmt-guide__head">
				<button
					type="button"
					className="gmt-guide__btn"
					onClick={ toggle }
					aria-expanded={ open }
				>
					<ChevronGlyph />
					{ label }
					<em>{ steps.length } { langString( 'guide_steps' ) }</em>
				</button>

				{ /*
				  * Always, open or shut.
				  *
				  * It used to step aside once the steps opened, on the grounds that
				  * step one carries the same link. But a button that disappears when
				  * you expand a section is a button you then have to hunt for, and
				  * the two are not the same weight anyway: this is the way out of the
				  * card, step one is a control on the line that asks for it.
				  */ }
				<span className="gmt-guide__ends">{ trailing }</span>
			</div>

			{ open && (
				<div className="gmt-guide__body">
					{ /*
					  * Read as a list, not as a paragraph. The title takes its
					  * own line, the measure is capped near 64 characters, and
					  * the gap between steps is wider than the gap inside one -
					  * which is what makes four items read as four things
					  * rather than as one block.
					  */ }
					<ol className="gmt-guide__steps">
						{ steps.map( ( step, i ) => (
							<li key={ step.title }>
								<span className="gmt-guide__n" aria-hidden="true">{ i + 1 }</span>

								<span className="gmt-guide__text">
									{ /*
									  * The step that opens the other site is the
									  * link. It used to sit above the strip, so
									  * a reader who opened the guide was told to
									  * sign in with no way in from where they
									  * were reading.
									  */ }
									<span className="gmt-guide__line">
										<b>{ step.title }</b>

										{ /*
										  * A control at the end of the line, not the line itself.
										  *
										  * Making the whole title a link turned the step heading blue and
										  * underlined on hover, so the list read as four headings of which
										  * one was mysteriously different. The step is a step; this is the
										  * thing you press when you get to it.
										  */ }
										{ step.href && (
											<a
												className="gmt-guide__go"
												href={ step.href }
												target="_blank"
												rel="noreferrer noopener"
											>
												{ langString( 'guide_open' ) }
												<ArrowGlyph />
											</a>
										) }
									</span>

									<p>{ renderDetail( step.detail ) }</p>
									{ /*
									  * The value the step asks you to carry to the other site, on
									  * the step that asks for it. The redirect URL sat in a row of
									  * its own beneath the whole guide, so step three read "paste
									  * the redirect URL below" and you scrolled past two more
									  * steps to find it.
									  */ }
									{ step.slot && <div className="gmt-guide__slot">{ step.slot }</div> }

									{ step.watchOut && (
										<span className="gmt-guide__watch">{ renderDetail( step.watchOut ) }</span>
									) }
								</span>
							</li>
						) ) }
					</ol>

					{ /*
					  * The same guidance with pictures, at the foot of the steps
					  * rather than on the strip.
					  *
					  * On the strip it sat opposite the question, which put two
					  * ways to learn the same thing side by side and left the
					  * one button that actually goes to Zoom stranded in a band
					  * of its own. Here it answers the reader who has read all
					  * four steps and still wants to see it done.
					  */ }
					{ Array.isArray( links ) && links.length > 0 && (
						<a
							className="gmt-guide__more"
							href={ links[ 0 ].href }
							target="_blank"
							rel="noreferrer noopener"
						>
							{ links[ 0 ].label }
							<ArrowGlyph />
						</a>
					) }
				</div>
			) }
		</div>
	);
};

export default MhSetupGuide;
