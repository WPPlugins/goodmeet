import { useEffect, useMemo, useRef, useState } from 'react';

/**
 * What a form value looks like when a person reads it back.
 *
 * Booleans are the bulk of most settings forms and `true` is not a word anybody
 * uses about a switch. An empty string is given a word too, because a blank in
 * the middle of "was -> now" reads as a broken row rather than as "nothing".
 *
 * @param {*} value Raw value from form state.
 * @param {Object} words Overrides for the three fixed words.
 * @return {string} Readable value.
 */
export function defaultFormatValue( value, words = {} ) {
	const on = words.on || 'On';
	const off = words.off || 'Off';
	const empty = words.empty || 'Empty';

	if ( true === value || 1 === value || '1' === value ) {
		return on;
	}

	if ( false === value || 0 === value || '0' === value ) {
		return off;
	}

	if ( null === value || undefined === value || '' === value ) {
		return empty;
	}

	const text = String( value );

	// A pasted credential is not worth 300px of bar. The point of the row is
	// that the field changed, not what it changed to.
	return 32 < text.length ? text.slice( 0, 32 ) + '...' : text;
}

/**
 * The comparable form of a value, which is not the readable one.
 *
 * `defaultFormatValue` shortens anything past 32 characters so a pasted
 * credential does not take 300px of bar. That is right for display and wrong
 * for comparison, and the two were the same function: two values sharing their
 * first 32 characters compared equal, so the bar never appeared and the edit
 * went untracked. Credentials are exactly the long, prefix-sharing values this
 * hits - an API key whose tail was corrected, a JWT reissued for the same
 * account.
 *
 * The round-trip tolerance the comparison needed is kept and is all it needed:
 * a switch saved as `true` returns as `1` or `"1"`, and a strict compare would
 * report every switch on the screen as edited the moment the page loaded.
 *
 * @param {*} value Raw value from form state.
 * @return {string} Canonical form, safe to compare.
 */
export function canonicalValue( value ) {
	if ( true === value || 1 === value || '1' === value ) {
		return '1';
	}

	if ( false === value || 0 === value || '0' === value ) {
		return '0';
	}

	if ( null === value || undefined === value ) {
		return '';
	}

	return String( value );
}

/**
 * A field's name, taken from the screen rather than from its state key.
 *
 * State keys and captions are frequently different words - `enable_should_register`
 * is captioned "Require registration" - and a list that renames the settings
 * somebody just touched is worse than no list, because they have to work out
 * which row meant which control.
 *
 * Reading the rendered label keeps the two in step for free. A lookup table
 * would need one entry per field per screen and would go stale the first time a
 * caption was reworded.
 *
 * Two lookups, because form libraries disagree about which attribute carries
 * the key: switches often set `id` and no `name`, text inputs the reverse.
 * Checking only one finds a fraction of the fields and silently falls back to
 * prettified keys, which looks like it works.
 *
 * @param {string}   key      Form state key.
 * @param {string[]} wrappers Selectors for the element that holds label+control.
 * @return {string} Readable label.
 */
export function defaultResolveLabel( key, wrappers = [ '.gmt-form-group' ] ) {
	if ( 'undefined' !== typeof document ) {
		try {
			const control = document.getElementById( key ) || document.querySelector( `[name="${ key }"]` );
			const group = control && control.closest( wrappers.join( ', ' ) );
			const label = group && group.querySelector( 'label' );

			if ( label ) {
				const clone = label.cloneNode( true );

				// The hint sentence is an explanation, not a name.
				clone.querySelectorAll( 'small, .description' ).forEach( ( n ) => n.remove() );

				const text = clone.textContent.trim().replace( /\s+/g, ' ' );

				if ( text ) {
					return text;
				}
			}
		} catch ( e ) {
			// A missing label is not worth failing a save bar over.
		}
	}

	const words = key.replace( /[_-]+/g, ' ' ).trim();

	return words.charAt( 0 ).toUpperCase() + words.slice( 1 );
}

/**
 * Track what a form has changed since it loaded.
 *
 * Separate from the bar that displays it, because the two are useful apart: a
 * screen might want to warn on navigation, or disable a tab, without rendering
 * anything at the foot of the page.
 *
 * @param {Object} value            Live form state. A flat object.
 * @param {Object} options
 * @param {boolean} options.ready   False while the form is still loading. The
 *                                  baseline is taken on the first ready render,
 *                                  never on mount - on mount the form still
 *                                  holds empty defaults and every field would
 *                                  read as changed.
 * @param {Function} options.resolveLabel Given a key, return its display name.
 * @param {Function} options.formatValue  Given a value, return its display text.
 * @param {string[]} options.ignore       Keys that never count as a change.
 * @return {{changes: Array, dirty: boolean, baseline: Object|null, commit: Function, reset: Function}}
 */
export default function useDirtyState( value, options = {} ) {
	const {
		ready = true,
		resolveLabel = ( key ) => defaultResolveLabel( key ),
		formatValue = ( v ) => defaultFormatValue( v ),
		ignore = [],
	} = options;

	const [ baseline, setBaseline ] = useState( null );
	const ignored = useRef( ignore );

	ignored.current = ignore;

	/*
	 * Names, kept once they have been read.
	 *
	 * resolveLabel reads the caption off the rendered control, which is what
	 * keeps the list in step with the screen for free. The catch is that the
	 * control has to be on screen: a form split across tabs has most of its
	 * controls unmounted at any moment, so a change made on one tab and listed
	 * from another fell back to a prettified state key - "Auto recording" in
	 * place of "Record automatically", "Enable should register" in place of
	 * "Require registration".
	 *
	 * A change is only ever detected while its control is mounted, so the first
	 * read is always the good one. Caching it is enough.
	 */
	const names = useRef( {} );

	useEffect( () => {
		if ( ready && ! baseline && value ) {
			setBaseline( value );
		}
	}, [ ready, value, baseline ] );

	const changes = useMemo( () => {
		if ( ! value || ! baseline ) {
			return [];
		}

		const keys = Array.from( new Set( [ ...Object.keys( baseline ), ...Object.keys( value ) ] ) );

		return keys.reduce( ( out, key ) => {
			if ( ignored.current.includes( key ) ) {
				return out;
			}

			const from = formatValue( baseline[ key ] );
			const to = formatValue( value[ key ] );

			/*
			 * Compared on the canonical form and shown in the readable one.
			 *
			 * These used to be the same value, which meant the comparison
			 * inherited the display truncation: anything past 32 characters was
			 * cut before being compared, so two credentials sharing a prefix
			 * counted as unchanged and the bar stayed hidden over a real edit.
			 */
			if ( canonicalValue( baseline[ key ] ) !== canonicalValue( value[ key ] ) ) {
				if ( ! names.current[ key ] ) {
					names.current[ key ] = resolveLabel( key );
				}

				out.push( { key, label: names.current[ key ], from, to } );
			}

			return out;
		}, [] );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ value, baseline ] );

	return {
		changes,
		dirty: 0 < changes.length,
		baseline,

		/** Accept the current value as the new starting point, after a save. */
		commit: ( next ) => setBaseline( next || value ),

		/** Throw the baseline away, so it is retaken on the next ready render. */
		reset: () => {
			names.current = {};
			setBaseline( null );
		},
	};
}
