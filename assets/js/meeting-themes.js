/**
 * GoodMeet meeting page designs: countdown and copy-link button.
 */
( function () {
	'use strict';

	var strings = window.goodmeetThemeStrings || { copy: 'Copy', copied: 'Copied', running: 'Meeting is running' };

	function pad( value ) {
		return String( value ).padStart( 2, '0' );
	}

	function startCountdown( box ) {
		var target = Date.parse( box.getAttribute( 'data-gm-start' ) );
		if ( isNaN( target ) ) {
			return;
		}

		var units = {};
		box.querySelectorAll( '[data-gm-unit]' ).forEach( function ( el ) {
			units[ el.getAttribute( 'data-gm-unit' ) ] = el;
		} );

		function tick() {
			var left = Math.max( 0, target - Date.now() );
			var secs = Math.floor( left / 1000 );

			if ( units.d ) {
				units.d.textContent = pad( Math.floor( secs / 86400 ) );
			}
			if ( units.h ) {
				units.h.textContent = pad( Math.floor( ( secs % 86400 ) / 3600 ) );
			}
			if ( units.m ) {
				units.m.textContent = pad( Math.floor( ( secs % 3600 ) / 60 ) );
			}
			if ( units.s ) {
				units.s.textContent = pad( secs % 60 );
			}

			if ( 0 === left ) {
				clearInterval( timer );
				box.classList.add( 'gm-countdown-done' );
				box.setAttribute( 'aria-label', strings.running );
			}
		}

		var timer = setInterval( tick, 1000 );
		tick();
	}

	function copyLink( button ) {
		var link = button.getAttribute( 'data-gm-copy' );
		var done = function () {
			button.textContent = strings.copied;
			setTimeout( function () {
				button.textContent = strings.copy;
			}, 1500 );
		};

		if ( navigator.clipboard && navigator.clipboard.writeText ) {
			navigator.clipboard.writeText( link ).then( done, done );
			return;
		}

		var field = document.createElement( 'textarea' );
		field.value = link;
		field.setAttribute( 'readonly', '' );
		field.style.position = 'absolute';
		field.style.left = '-9999px';
		document.body.appendChild( field );
		field.select();
		try {
			document.execCommand( 'copy' );
		} catch ( e ) {}
		document.body.removeChild( field );
		done();
	}

	/*
	 * When a meeting shows times in the visitor's time zone, rewrite every
	 * `[data-gm-local]` span from the wrapper's UTC start. frontend.js already
	 * does the same for the details list.
	 */
	function localizeTimes( wrapper ) {
		var enabled = wrapper.getAttribute( 'data-goodmeet-enable-user-zone' );
		var start = Date.parse( wrapper.getAttribute( 'data-gm-start-utc' ) );

		if ( ! enabled || '0' === enabled || isNaN( start ) || ! window.Intl ) {
			return;
		}

		var zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
		var lang = document.documentElement.lang || undefined;
		var formats = {
			date: { weekday: 'long', month: 'long', day: 'numeric' },
			time: { hour: 'numeric', minute: '2-digit' },
			short: { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' },
			dateshort: { weekday: 'short', month: 'short', day: 'numeric' },
			month: { month: 'short' },
			day: { day: 'numeric' },
		};

		wrapper.querySelectorAll( '[data-gm-local]' ).forEach( function ( el ) {
			var kind = el.getAttribute( 'data-gm-local' );

			if ( 'tz' === kind ) {
				el.textContent = zone;
			} else if ( formats[ kind ] ) {
				try {
					el.textContent = new Intl.DateTimeFormat( lang, Object.assign( { timeZone: zone }, formats[ kind ] ) ).format( start );
				} catch ( e ) {}
			}
		} );
	}

	/* Images that should vanish, not show a broken icon, when they fail. */
	function watchFallbacks() {
		document.querySelectorAll( 'img[data-gm-fallback]' ).forEach( function ( img ) {
			var drop = function () {
				img.remove();
			};
			if ( img.complete && 0 === img.naturalWidth ) {
				drop();
			} else {
				img.addEventListener( 'error', drop );
			}
		} );
	}

	function init() {
		watchFallbacks();
		document.querySelectorAll( '.goodmeet-wrapper.gm' ).forEach( localizeTimes );
		document.querySelectorAll( '[data-gm-countdown]' ).forEach( startCountdown );

		document.addEventListener( 'click', function ( event ) {
			var button = event.target.closest ? event.target.closest( '[data-gm-copy]' ) : null;
			if ( button ) {
				event.preventDefault();
				copyLink( button );
			}
		} );
	}

	if ( 'loading' === document.readyState ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}
}() );
