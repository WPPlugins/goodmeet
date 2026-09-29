import React, { useId } from 'react';
import { Tooltip } from 'react-tooltip';
import 'react-tooltip/dist/react-tooltip.css';

/*
 * What a setting actually does, for the person who does not already know.
 *
 * These screens were cut down to labels alone, which fixed a real problem - a
 * sentence under every row conjugating that row's own title - but traded away
 * the one thing the sentences were genuinely carrying for a handful of rows.
 * "Practice session" and "Skip the waiting room" are not self-explanatory to
 * somebody who has never hosted a webinar, and a settings screen that requires
 * you to already know what each switch means is asking you to recall rather
 * than recognise.
 *
 * So the explanation is here, on demand: nothing at rest, one line on hover,
 * focus or tap. The mark is visible because a hint nobody can find is not a
 * hint - discoverability is the whole reason this is an icon rather than a
 * title attribute.
 *
 * Only rows that need one get one. A mark beside every label is noise, and it
 * would put the reader back in front of thirteen things to read.
 */
const MhHint = ( { text } ) => {
	/*
	 * useId, not an index: these render inside five different tabs whose rows
	 * are added and reordered independently, and a duplicated id makes two
	 * hints share one tooltip.
	 */
	const id = 'gmt-hint-' + useId().replace( /:/g, '' );

	if ( ! text ) {
		return null;
	}

	return (
		<>
			{ /*
			  * A button, not a bare span or an anchor. It is operable from the
			  * keyboard, it announces itself as a control, and react-tooltip
			  * opens on focus as well as on hover - so the hint is reachable
			  * without a pointer.
			  *
			  * The text is repeated in aria-label because a tooltip is a visual
			  * affordance: screen readers get the sentence from the button
			  * itself rather than having to open anything.
			  */ }
			<button
				type="button"
				className="gmt-hint"
				data-tooltip-id={ id }
				data-tooltip-content={ text }
				aria-label={ text }
				onClick={ ( e ) => e.preventDefault() }
			>
				{ /*
				  * Solid, not outlined. A 15px ring drawn in a 1.5px stroke is
				  * the first thing to disappear on a normal screen, and this
				  * mark had already been missed once for being too quiet.
				  */ }
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
					<circle cx="8" cy="8" r="7" fill="currentColor" opacity="0.16" />
					<circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.3" opacity="0.55" />
					<path d="M8 7.3v3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
					<circle cx="8" cy="4.9" r="0.95" fill="currentColor" />
				</svg>
			</button>

			{ /*
			  * Placement and timing live here; everything else is in the
			  * stylesheet beside the mark it belongs to.
			  *
			  * The short open delay is what stops a row of marks flashing
			  * tooltips at somebody who is only moving the pointer across
			  * them, and the shorter close delay keeps a deliberate hover
			  * from feeling sticky.
			  */ }
			<Tooltip
				id={ id }
				place="top"
				offset={ 9 }
				delayShow={ 140 }
				delayHide={ 80 }
				className="gmt-hint__tip"
				classNameArrow="gmt-hint__arrow"
			/>
		</>
	);
};

export default MhHint;
