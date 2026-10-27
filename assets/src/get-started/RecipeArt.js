import React from 'react';

/*
 * A drawing for each recipe, and none of them is a browser window.
 *
 * The first version of this file drew four browser frames - the chrome, the
 * three traffic-light dots, a placeholder bar or two - and it was the drawing
 * equivalent of a stock photo: recognisable, generic, and saying nothing about
 * the thing it sat above. All four looked the same at a glance, which for a set
 * of cards whose whole job is "which of these are you" is the one failure that
 * matters.
 *
 * These draw the idea instead of the container:
 *
 * - a webinar is many people arriving at one moment, so it is one session and
 *   an audience curving in toward it;
 * - a members-only meeting is the same page seen twice, so it is two cards, one
 *   open and one closed behind it;
 * - a paid meeting is a ticket, so it is a ticket, torn stub and all;
 * - a class inside a lesson is a sequence with a live one in it, so it is a
 *   course rail with the live session lit up.
 *
 * Colour carries the plan. Free recipes are drawn in the page's brand green and
 * Pro ones in its gold, which is the same pair the PRO pill and the upgrade
 * band already use, so a row of four reads as two and two before a word of it
 * is read. The tones come from CSS custom properties, so the card decides them
 * and this file only decides shapes.
 *
 * They move a little on hover, and each moves in the direction its idea does -
 * the audience steps in, the closed card slides further behind, the stub tears
 * away, the live row nudges forward. All of it is transform-only, and the
 * page's reduced-motion rule stops every bit of it.
 */

function Art( { className, children } ) {
	return (
		<svg
			className={ `gmt-gs-draw ${ className }` }
			viewBox="0 0 132 88"
			fill="none"
			aria-hidden="true"
			focusable="false"
		>
			{ children }
		</svg>
	);
}

/*
 * One session, and an audience arriving at it.
 *
 * The tile is deliberately off-centre and the people are on an arc rather than
 * a grid: a grid of avatars is a team page, an arc converging on one point is
 * an audience, and the difference is the whole card.
 */
function WebinarArt() {
	return (
		<Art className="gmt-gs-draw--webinar">
			{ /* The room the session happens in. */ }
			<rect x="8" y="20" width="62" height="48" rx="12" className="gmt-gs-draw__tint" />
			<rect x="8" y="20" width="62" height="48" rx="12" className="gmt-gs-draw__edge" />

			{ /* Playing, and live. */ }
			<path d="M32 34.5v19l16-9.5z" className="gmt-gs-draw__solid" />
			<circle cx="60" cy="30" r="3.5" className="gmt-gs-draw__solid gmt-gs-draw__pulse" />

			{ /* The arc they arrive along. */ }
			<path
				d="M84 22a34 34 0 0 1 0 44"
				className="gmt-gs-draw__arc"
				strokeDasharray="3 5"
			/>

			{ /* The audience, thinning out as it goes back. */ }
			<g className="gmt-gs-draw__crowd">
				<circle cx="85" cy="27" r="6" className="gmt-gs-draw__solid" />
				<circle cx="97" cy="35" r="5" className="gmt-gs-draw__mid" />
				<circle cx="101" cy="46" r="6.5" className="gmt-gs-draw__solid" />
				<circle cx="96" cy="58" r="5" className="gmt-gs-draw__mid" />
				<circle cx="85" cy="68" r="4.5" className="gmt-gs-draw__faint" />
				<circle cx="112" cy="33" r="3.5" className="gmt-gs-draw__faint" />
			</g>
		</Art>
	);
}

/*
 * The same page, seen by two people.
 *
 * The card in front is what a member gets. The one behind, dashed and closed,
 * is what everybody else gets, and the key sits between the two because it is
 * the thing that decides which one you are looking at.
 */
function MembersArt() {
	return (
		<Art className="gmt-gs-draw--members">
			{ /* What everybody else sees: the outline of something not there. */ }
			<g className="gmt-gs-draw__closed">
				<rect
					x="52"
					y="14"
					width="62"
					height="46"
					rx="12"
					className="gmt-gs-draw__dashed"
					strokeDasharray="5 5"
				/>
				<path d="M68 32h30M68 42h18" className="gmt-gs-draw__faintLine" />
			</g>

			{ /* What a member sees. */ }
			<rect x="16" y="28" width="66" height="48" rx="12" className="gmt-gs-draw__tint" />
			<rect x="16" y="28" width="66" height="48" rx="12" className="gmt-gs-draw__edge" />
			<path d="M30 46h26M30 57h16" className="gmt-gs-draw__line" />
			<circle cx="30" cy="38" r="4" className="gmt-gs-draw__solid" />
			<circle cx="41" cy="38" r="4" className="gmt-gs-draw__mid" />

			{ /* The key that decides which of the two you get. */ }
			<g className="gmt-gs-draw__key">
				<g transform="rotate( -24 94 60 )">
					<circle cx="94" cy="60" r="7.5" className="gmt-gs-draw__ring" />
					<circle cx="94" cy="60" r="2.6" className="gmt-gs-draw__hole" />
					<path d="M101.5 60h16" className="gmt-gs-draw__stroke" />
					<path d="M110 60v6M116 60v4.5" className="gmt-gs-draw__stroke" />
				</g>
			</g>
		</Art>
	);
}

/*
 * A ticket, because that is what somebody is buying.
 *
 * The notches and the perforation do the work: they are what makes a rounded
 * rectangle read as a ticket rather than as another card. The stub carries the
 * tick, so the drawing says "paid" at the end where a ticket is torn.
 */
function PaidArt() {
	return (
		<Art className="gmt-gs-draw--paid">
			<g className="gmt-gs-draw__ticket">
				{ /* The body, with two bites taken out of its long edges. */ }
				<path
					d="M14 20h62a0 0 0 0 1 0 0v10a6 6 0 0 0 0 12v24a0 0 0 0 1 0 0H14a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z"
					className="gmt-gs-draw__tint"
				/>
				<path
					d="M14 20h62v10a6 6 0 0 0 0 12v24H14a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z"
					className="gmt-gs-draw__edge"
				/>

				{ /* What the seat is for. */ }
				<path d="M22 36h34M22 47h22" className="gmt-gs-draw__line" />
				<rect x="22" y="56" width="20" height="8" rx="4" className="gmt-gs-draw__solid" />
			</g>

			{ /* The tear, and the stub that comes away paid. */ }
			<path d="M79 24v54" className="gmt-gs-draw__arc" strokeDasharray="4 5" />

			<g className="gmt-gs-draw__stub">
				<path
					d="M82 20h30a6 6 0 0 1 6 6v44a6 6 0 0 1-6 6H82v-24a6 6 0 0 1 0-12V20z"
					className="gmt-gs-draw__tintSoft"
				/>
				<circle cx="100" cy="48" r="11" className="gmt-gs-draw__solid" />
				<path d="M95 48l3.5 3.5 6.5-7" className="gmt-gs-draw__check" />
			</g>
		</Art>
	);
}

/*
 * A course, with the live session sitting inside it.
 *
 * A rail with three stops, because a lesson is never on its own - the point of
 * this recipe is that the meeting lives inside something the student is already
 * working through. The middle stop is the live one, and it is the only filled
 * shape on the drawing.
 */
function ClassArt() {
	return (
		<Art className="gmt-gs-draw--class">
			{ /* The rail the lessons hang off. */ }
			<path d="M20 18v52" className="gmt-gs-draw__rail" />

			{ /* Lesson before. */ }
			<circle cx="20" cy="20" r="4.5" className="gmt-gs-draw__ring" />
			<rect x="34" y="14" width="52" height="12" rx="6" className="gmt-gs-draw__tintSoft" />
			<path d="M42 20h26" className="gmt-gs-draw__faintLine" />

			{ /* The live one. */ }
			<g className="gmt-gs-draw__live">
				<circle cx="20" cy="44" r="6" className="gmt-gs-draw__solid" />
				<rect x="34" y="34" width="84" height="20" rx="10" className="gmt-gs-draw__tint" />
				<rect x="34" y="34" width="84" height="20" rx="10" className="gmt-gs-draw__edge" />
				<circle cx="47" cy="44" r="4" className="gmt-gs-draw__solid gmt-gs-draw__pulse" />
				<path d="M58 44h30" className="gmt-gs-draw__line" />
				<path d="M99 39.5v9l7-4.5z" className="gmt-gs-draw__solid" />
			</g>

			{ /* Lesson after. */ }
			<circle cx="20" cy="68" r="4.5" className="gmt-gs-draw__ring" />
			<rect x="34" y="62" width="40" height="12" rx="6" className="gmt-gs-draw__tintSoft" />
			<path d="M42 68h18" className="gmt-gs-draw__faintLine" />
		</Art>
	);
}

const ART = {
	webinar: WebinarArt,
	members: MembersArt,
	paid: PaidArt,
	class: ClassArt,
};

export default function RecipeArt( { id } ) {
	const Drawing = ART[ id ] || WebinarArt;

	return <Drawing />;
}
