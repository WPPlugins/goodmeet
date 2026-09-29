import { useState } from 'react';

/*
 * The active tab, remembered across reloads.
 *
 * Every platform screen carried its own copy of this: a `localStorage.getItem`
 * at the top, a `useState` fed by it, a `useEffect` on mount that read the same
 * key again and set the same value a second time, and a click handler that
 * wrote it back. The effect was dead code in all five - it ran after the state
 * had already been initialised from the same key - and the whole thing was
 * unguarded, so a browser with site data blocked threw on the first line of the
 * screen and rendered nothing.
 *
 * @param {string} key      Storage key, unique per platform.
 * @param {string} fallback Tab id to open when nothing is stored.
 * @return {Array} [ active, setActive ] - the setter persists.
 */
export default function useStoredTab( key, fallback ) {
	const [ active, setActive ] = useState( () => {
		try {
			return window.localStorage.getItem( key ) || fallback;
		} catch ( e ) {
			/* Private windows and blocked site data throw rather than
			   returning null. The screen still opens, on its first tab. */
			return fallback;
		}
	} );

	const select = ( id ) => {
		setActive( id );

		try {
			window.localStorage.setItem( key, id );
		} catch ( e ) {
			/* It still switches for this visit, which is the part that matters. */
		}
	};

	return [ active, select ];
}
