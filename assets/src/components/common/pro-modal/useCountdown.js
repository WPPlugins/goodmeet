import { useEffect, useState } from 'react';

/**
 * The sovlix.com campaign clock when the campaign names none: one shared cycle of
 * this many hours, counted from CYCLE_ANCHOR. Same digits on sovlix.com, in the
 * sale bar and here (the theme's react-app/src/data/campaignLook.js).
 */
export const CYCLE_HOURS = 72;
export const CYCLE_ANCHOR = '2026-01-01T00:00:00Z';

/**
 * Time left in the campaign clock's current cycle, or null once the campaign's
 * real end has passed. The clock names no end: it restarts every cycle, and the
 * real end only takes the sale away.
 *
 * @param {number} endsMs     The campaign's real end, in milliseconds.
 * @param {number} cycleHours Length of one cycle.
 * @param {number} anchorMs   The instant cycles are counted from, in milliseconds.
 * @return {?{ms: number, days: number, hours: number, minutes: number, seconds: number}} Time left.
 */
export function timeLeft( endsMs, cycleHours = CYCLE_HOURS, anchorMs = Date.parse( CYCLE_ANCHOR ) ) {
	const now = Date.now();

	if ( ! ( endsMs - now > 0 ) ) {
		return null;
	}

	const cycle = ( cycleHours > 0 ? cycleHours : CYCLE_HOURS ) * 3600000;
	const anchor = Number.isFinite( anchorMs ) ? anchorMs : Date.parse( CYCLE_ANCHOR );
	const ms = cycle - ( ( ( ( now - anchor ) % cycle ) + cycle ) % cycle );
	const s = Math.floor( ms / 1000 );

	return {
		ms,
		days: Math.floor( s / 86400 ),
		hours: Math.floor( s / 3600 ) % 24,
		minutes: Math.floor( s / 60 ) % 60,
		seconds: s % 60,
	};
}

/**
 * The ticking campaign clock (owner decision 2026-11-10): the website's shared
 * cycle, never an end date. It stops, returning null, once the campaign's real
 * end passes.
 *
 * The time is computed on every render, so the first render after `active`
 * turns true already has it; the interval only asks for a render every `every` ms.
 * `active` is a real guard: when false no interval is created.
 *
 * @param {Object}  options            Options.
 * @param {string}  options.endsAt     The campaign's real end, ISO 8601, e.g. "2026-12-10T23:59:59Z".
 * @param {number}  options.cycleHours Length of one clock cycle, 72 by default.
 * @param {string}  options.anchor     ISO 8601 instant the cycles are counted from.
 * @param {boolean} options.active     Whether the clock should run.
 * @param {number}  options.every      Milliseconds between renders, 1000 by default.
 * @return {?Object} Time left (see timeLeft()), or null when inactive or over.
 */
export default function useCountdown( { endsAt, cycleHours = CYCLE_HOURS, anchor = CYCLE_ANCHOR, active, every = 1000 } ) {
	const endsMs = endsAt ? Date.parse( endsAt ) : NaN;
	const running = Boolean( active ) && Number.isFinite( endsMs );
	const [ , setTick ] = useState( 0 );

	useEffect( () => {
		if ( ! running ) {
			return undefined;
		}

		const id = setInterval( () => setTick( ( tick ) => tick + 1 ), every );

		return () => clearInterval( id );
	}, [ running, endsMs, every ] );

	return running ? timeLeft( endsMs, Number( cycleHours ) || CYCLE_HOURS, Date.parse( anchor || CYCLE_ANCHOR ) ) : null;
}
