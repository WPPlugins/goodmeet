import React from 'react';
import { Link } from 'react-router-dom';
import { langString } from '../../Helpers';
import '../../scss/settings/back.scss';

/*
 * The way back, once, for the whole plugin.
 *
 * There were three of these before: a hero link reading "Back to main
 * settings", a button on the meeting forms reading "Back", and five vendor
 * links that printed a literal "<" ahead of the words. Three vocabularies for
 * one idea, and the longest of them spent four words saying what a chevron
 * already says.
 *
 * It was "Back" everywhere, on the argument that a chevron already says which
 * direction this goes and naming the destination made the exit the loudest
 * thing on a screen that had just opened. That argument holds right up until a
 * screen has two of them.
 *
 * The create wizard has exactly that: this control at the top left, and the
 * step navigation's own Back in the toolbar. Both read "Back", and they do
 * different things - one leaves the meeting you are building, the other steps
 * one panel sideways. So the meeting screens pass a `label` naming where they
 * return to, and everywhere with only one back control keeps the plain word.
 *
 * The vendor links carried a second problem this fixes: they were written with
 * the class `back-button`, which the platform screens hide, so on the vendor
 * dashboard they rendered and then vanished. This control has its own class
 * and is not caught by that rule.
 *
 * @param {Object}   props
 * @param {string}   [props.to]      Router path, when the control is a link.
 * @param {Function} [props.onClick] Handler, when it is a button.
 * @param {string}   [props.label]   Overrides the word, for the rare screen
 *                                   whose parent is genuinely not obvious.
 */
const MhBack = ( { to, onClick, label } ) => {
	const inner = (
		<>
			{ /* The chevron does the explaining, so the label does not have
			     to. It shifts a couple of pixels on hover, which is the
			     cheapest way to say which direction this goes. */ }
			<svg className="gmt-back__chevron" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
				<path d="M9.9 3.4 5.3 8l4.6 4.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
			</svg>
			{ label || langString( 'back' ) }
		</>
	);

	/*
	 * A link where it navigates and a button where it calls a handler. The two
	 * are not interchangeable to a screen reader, or to anybody who wants to
	 * open the parent screen in a new tab.
	 */
	if ( to ) {
		return (
			<Link to={ to } className="gmt-back">
				{ inner }
			</Link>
		);
	}

	return (
		<button type="button" className="gmt-back" onClick={ onClick }>
			{ inner }
		</button>
	);
};

export default MhBack;
