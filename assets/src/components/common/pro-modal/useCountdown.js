import { useEffect, useState } from 'react';

/* Five days, restarting forever, anchored to a fixed date. */
const CYCLE_MS = 5 * 24 * 60 * 60 * 1000;
const ANCHOR_MS = Date.UTC( 2025, 0, 1 );

/**
 * How long is left in the current cycle.
 *
 * The anchor is a constant rather than the moment of first view, so every visitor
 * on every install sees the same number and a reload does not put time back on
 * the clock. A per-visitor timer that restarted on each view is the more
 * deceptive shape of this and is deliberately not what runs here.
 *
 * The double modulo is for a machine clock set before the anchor date, which a
 * plain `%` would hand back as a negative.
 *
 * @param {number} cycleMs  Length of one cycle.
 * @param {number} anchorMs Fixed epoch the cycle counts from.
 * @return {{days: number, hours: number, minutes: number, seconds: number}} Time left.
 */
function remaining( cycleMs, anchorMs ) {
	const elapsed = Date.now() - anchorMs;
	const left = cycleMs - ( ( ( elapsed % cycleMs ) + cycleMs ) % cycleMs );

	return {
		days: Math.floor( left / 86400000 ),
		hours: Math.floor( left / 3600000 ) % 24,
		minutes: Math.floor( left / 60000 ) % 60,
		seconds: Math.floor( left / 1000 ) % 60,
	};
}

/**
 * A ticking countdown, or nothing at all.
 *
 * `active` is a real guard rather than a convenience: when it is false no
 * interval is created, so a dialog that does not show a clock is not paying for
 * one behind a hidden element. Callers that hide the countdown should pass false
 * rather than ignoring the return value.
 *
 * @param {Object}  options          Options.
 * @param {boolean} options.active   Whether the clock should run.
 * @param {number}  [options.cycleMs] Length of one cycle. Defaults to five days.
 * @param {number}  [options.anchorMs] Fixed epoch. Defaults to 2025-01-01 UTC.
 * @return {?{days: number, hours: number, minutes: number, seconds: number}} Time
 *         left, or null when inactive.
 */
export default function useCountdown( {
	active,
	cycleMs = CYCLE_MS,
	anchorMs = ANCHOR_MS,
} ) {
	const [ left, setLeft ] = useState( () => remaining( cycleMs, anchorMs ) );

	useEffect( () => {
		if ( ! active ) {
			return undefined;
		}

		setLeft( remaining( cycleMs, anchorMs ) );

		const id = setInterval(
			() => setLeft( remaining( cycleMs, anchorMs ) ),
			1000
		);

		return () => clearInterval( id );
	}, [ active, cycleMs, anchorMs ] );

	return active ? left : null;
}
