import { useEffect, useState } from 'react';

/**
 * Time left until a real instant, or null once it has passed.
 *
 * @param {number} endsMs The end, in milliseconds.
 * @return {?{ms: number, days: number, hours: number, minutes: number, seconds: number}} Time left.
 */
export function timeLeft( endsMs ) {
	const ms = endsMs - Date.now();

	if ( ! ( ms > 0 ) ) {
		return null;
	}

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
 * A ticking countdown to a campaign's real end, never a made-up one.
 *
 * It counts to the instant it is given and stops there; it never restarts. The
 * five-day cycle that used to run here, the same for every visitor whether or
 * not a sale existed, was removed with the sovlix.com campaign calendar
 * (2026-11-05): a clock now appears only for a real campaign with a real end.
 *
 * The time is computed on every render, so the first render after `active`
 * turns true already has it; the interval only asks for a render every `every` ms.
 * `active` is a real guard: when false no interval is created.
 *
 * @param {Object}  options        Options.
 * @param {string}  options.endsAt ISO 8601 end, e.g. "2026-12-10T23:59:59Z".
 * @param {boolean} options.active Whether the clock should run.
 * @param {number}  options.every  Milliseconds between renders, 1000 by default.
 * @return {?Object} Time left (see timeLeft()), or null when inactive or over.
 */
export default function useCountdown( { endsAt, active, every = 1000 } ) {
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

	return running ? timeLeft( endsMs ) : null;
}
