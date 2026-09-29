import React from 'react';

/*
 * The one empty state.
 *
 * Ported from DriveHub's `common/EmptyState.jsx`, which exists there because
 * four screens had grown four different answers to "there is nothing here yet"
 * in four sizes and three tones. GoodMeet had started down the same road with
 * two, so it gets the same component before it gets a third.
 *
 * The structure is DriveHub's, unchanged:
 *
 *     tile . title . description . action . secondary
 *
 * A tile first, because the thing an empty state actually has to fix is that a
 * panel of blank space gives the eye nowhere to start. Text alone floats: the
 * heading is the topmost mark, so it has to do duty as both anchor and
 * sentence, and does neither well.
 *
 * One deviation, and it is deliberate. DriveHub sets the title at 17px, which
 * is right in the narrow column its file browser empties into. All Meetings
 * empties into a panel 1372px wide, and 17px in that much space reads as a bold
 * sentence rather than a heading - only 3.5px larger than the line beneath it,
 * and separated from it mostly by weight. The `compact` variant keeps 17px,
 * because that one is genuinely a small in-panel state and matches DriveHub's
 * `compact` exactly.
 *
 * Weight is 600, not the 700 the first port used. At 17px and above on white,
 * 700 stops reading as emphasis and starts reading as a heavier typeface.
 *
 * @param {ReactNode} props.icon        The tile glyph. 24px, 1.75 stroke.
 * @param {string}    props.tone        'brand' when the state is an invitation
 *                                      to create something, 'neutral' when it
 *                                      is the result of a search or a filter.
 *                                      The distinction matters: a brand-tinted
 *                                      tile on a filtered-to-nothing list reads
 *                                      as an invitation to do something the
 *                                      button underneath does not offer.
 * @param {string}    props.title       One line, sentence case, no full stop.
 * @param {ReactNode} props.description One or two lines. Say what would fill
 *                                      this space and how to make that happen.
 * @param {ReactNode} props.action      The primary control, if there is one.
 * @param {ReactNode} props.secondary   A quieter escape or alternative.
 * @param {ReactNode} props.footnote    One quiet line under everything, for
 *                                      context the state needs but the
 *                                      description should not carry.
 * @param {boolean}   props.compact     For a state inside a panel that already
 *                                      has a toolbar above it.
 * @return {JSX.Element} The empty state.
 */
export default function EmptyState( {
	icon,
	tone = 'brand',
	title,
	description,
	action,
	secondary,
	footnote,
	compact = false,
} ) {
	const classes = [ 'gmt-am-blank', `is-${ tone }` ];

	if ( compact ) {
		classes.push( 'gmt-am-blank--inline' );
	}

	return (
		<div className={ classes.join( ' ' ) }>
			{ icon && (
				<span className="gmt-am-blank__tile" aria-hidden="true">
					{ icon }
				</span>
			) }

			<h2 className="gmt-am-blank__title">{ title }</h2>

			{ description && <p className="gmt-am-blank__desc">{ description }</p> }

			{ ( action || secondary ) && (
				/*
				 * One control per row, primary first. DriveHub's note on why is
				 * worth repeating: side by side, the two get centred as a pair,
				 * which is not the same as centring either of them - the filled
				 * button ends up left of the axis everything above it is aligned
				 * to, pushed there by the width of the link beside it.
				 *
				 * Stacking also states a ranking a row cannot. Two controls on one
				 * line read as two options; one under the other reads as the
				 * answer, then the way out for anyone not taking it.
				 */
				<div className="gmt-am-blank__controls">
					{ action }
					{ secondary }
				</div>
			) }

			{ footnote && <p className="gmt-am-blank__note">{ footnote }</p> }
		</div>
	);
}
