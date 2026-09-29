import React from 'react';

import { MeetMark, CalendarMark } from './PlatformMarks';

/*
 * The five services, as artwork rather than as controls.
 *
 * They were a row of clickable chips under the headline, which put five things
 * that looked like buttons in front of the one button that matters. A welcome
 * panel should have exactly one thing to press. So the services move out of the
 * content and into the panel, where they say what MeetingHub connects to
 * without asking for a decision.
 *
 * The composition is one idea, not a pile of them. Every mark sits on a single
 * wide ellipse centred on the panel, and two hairline
 * segments of that ellipse are drawn where the marks are, so the curve is
 * visible without ever crossing the text. Five services arranged on one orbit
 * around the hub is the whole diagram, and it is the reason this reads as
 * integration rather than as logos scattered on a background.
 *
 * The positions are computed from the ellipse rather than typed in. That is not
 * decoration for its own sake: eyeballed coordinates drift off the curve, and
 * once they do the arrangement stops reading as an arc and starts reading as
 * clutter, which is what sank an earlier version of this panel.
 *
 * Everything lives in the gutters either side of the text column, which are
 * genuinely empty at these widths, and the whole layer is hidden once they are
 * not. It is decorative, so it is inert and hidden from assistive technology.
 */

/** The orbit, in the 0-100 space the layer is drawn in. Centred on the icon. */
const ARC = { cx: 50, cy: 42, rx: 42, ry: 40 };

/**
 * Where each mark sits, and how near it reads.
 *
 * `angle` places it on the ellipse. The rest is depth: nearer marks are larger
 * and more opaque, further ones are smaller, dimmer and very slightly out of
 * focus. Angles are chosen so no two marks are level with each other - two
 * matched pairs across a headline stop reading as depth and start reading as a
 * drawn frame around the text.
 */
const NODES = [
	{ id: 'meet', Mark: MeetMark, angle: 200, height: 36, opacity: 0.6, blur: 0 },
	{ id: 'calendar', Mark: CalendarMark, angle: 18, height: 32, opacity: 0.5, blur: 0 },
];

/**
 * The two drawn stretches of the orbit, as start and end angles.
 *
 * The curve is drawn everywhere except across the top, where the headline is: a
 * hairline through letterforms is noise however faint it is. So it runs down
 * both gutters and meets itself under the button, leaving a gap at the top where
 * the words are. That gap is what makes the panel read as one orbit cradling the
 * content rather than as two unrelated squiggles at the edges.
 */
const SEGMENTS = [
	{ id: 'left', from: 100, to: 212 },
	{ id: 'right', from: -28, to: 80 },
];

/** A point on the orbit, in the same 0-100 space. */
function point( angle ) {
	const r = ( angle * Math.PI ) / 180;

	return {
		x: ARC.cx + ARC.rx * Math.cos( r ),
		y: ARC.cy + ARC.ry * Math.sin( r ),
	};
}

/**
 * One stretch of the orbit as a path.
 *
 * Increasing the angle runs clockwise on screen, because y grows downward, so
 * the sweep flag is 1. Every segment here is well under a half turn, so the
 * large-arc flag is 0.
 */
function segment( from, to ) {
	const a = point( from );
	const b = point( to );

	return `M${ a.x.toFixed( 2 ) } ${ a.y.toFixed( 2 ) }A${ ARC.rx } ${ ARC.ry } 0 0 1 ${ b.x.toFixed( 2 ) } ${ b.y.toFixed( 2 ) }`;
}

export default function HeroArtwork() {
	return (
		<div className="gmt-gs-art" aria-hidden="true">
			<svg
				className="gmt-gs-art__orbit"
				viewBox="0 0 100 100"
				preserveAspectRatio="none"
				focusable="false"
			>
				<defs>
					{ /*
					  * Each segment fades out at both ends rather than stopping.
					  * A hairline that simply ends draws attention to where it
					  * ended; one that fades reads as the rest of the curve
					  * being out of sight. The gradient is in bounding-box
					  * units, so it fits each segment on its own.
					  */ }
					<linearGradient id="gmt-gs-art-fade" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#fff" stopOpacity="0" />
						<stop offset="50%" stopColor="#fff" stopOpacity="0.17" />
						<stop offset="100%" stopColor="#fff" stopOpacity="0" />
					</linearGradient>
				</defs>

				{ SEGMENTS.map( ( { id, from, to } ) => (
					<path
						key={ id }
						d={ segment( from, to ) }
						fill="none"
						stroke="url(#gmt-gs-art-fade)"
						strokeWidth="1"
						/*
						 * The layer is stretched to the panel, so the drawing
						 * space is not square. Without this the stroke is
						 * stretched with it and the hairline thickens on one
						 * axis.
						 */
						vectorEffect="non-scaling-stroke"
					/>
				) ) }
			</svg>

			{ NODES.map( ( { id, Mark, angle, height, opacity, blur } ) => {
				const { x, y } = point( angle );

				return (
					<span
						key={ id }
						className="gmt-gs-art__node"
						style={ {
							left: `${ x.toFixed( 3 ) }%`,
							top: `${ y.toFixed( 3 ) }%`,
							opacity,
							filter: blur ? `blur(${ blur }px)` : undefined,
						} }
					>
						<Mark className="gmt-gs-art__mark" style={ { height: `${ height }px` } } />
					</span>
				);
			} ) }
		</div>
	);
}
