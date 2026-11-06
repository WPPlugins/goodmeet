/**
 * The sovlix.com campaign bar: ticks its clock, turns to "Ending soon" for the
 * last 72 hours, removes itself when the campaign ends, and remembers a close
 * for this campaign. Printed by includes/Admin/Goodmeet_Campaign_Bar.php.
 */
( function () {
	'use strict';

	var bar = document.querySelector( '.goodmeet-cbar' );
	var config = window.goodmeetCampaignBar;

	if ( ! bar || ! config ) {
		return;
	}

	var ends = Date.parse( bar.getAttribute( 'data-ends' ) );
	var clock = bar.querySelector( '.goodmeet-cbar__clock' );
	var endText = bar.querySelector( '.goodmeet-cbar__end' );
	var finalMs = ( parseInt( config.finalHours, 10 ) || 72 ) * 3600000;
	var timer = null;

	function pad( n ) {
		return ( n < 10 ? '0' : '' ) + n;
	}

	function tick() {
		var left = ends - Date.now();

		if ( ! ( left > 0 ) ) {
			window.clearInterval( timer );
			bar.parentNode.removeChild( bar );
			return;
		}

		if ( clock && left <= finalMs && ! bar.classList.contains( 'is-final' ) ) {
			bar.classList.add( 'is-final' );
			endText.textContent = config.endingSoon;
		}

		if ( clock ) {
			var s = Math.floor( left / 1000 );
			clock.innerHTML =
				Math.floor( s / 86400 ) + 'd ' +
				pad( Math.floor( s / 3600 ) % 24 ) + 'h ' +
				pad( Math.floor( s / 60 ) % 60 ) + 'm <b>' +
				pad( s % 60 ) + 's</b>';
		}
	}

	if ( Number.isFinite( ends ) ) {
		tick();
		timer = window.setInterval( tick, clock ? 1000 : 60000 );
	}

	bar.querySelector( '.goodmeet-cbar__close' ).addEventListener( 'click', function () {
		var data = new FormData();
		data.append( 'action', config.action );
		data.append( 'nonce', config.nonce );
		data.append( 'campaign', bar.getAttribute( 'data-campaign' ) );
		window.clearInterval( timer );
		bar.parentNode.removeChild( bar );
		window.fetch( config.ajaxUrl, { method: 'POST', credentials: 'same-origin', body: data } );

		// The focused button is gone: hand keyboard focus to the page it sat above.
		var main = document.getElementById( 'wpbody-content' );
		if ( main ) {
			main.setAttribute( 'tabindex', '-1' );
			main.addEventListener( 'blur', function () {
				main.removeAttribute( 'tabindex' );
			}, { once: true } );
			main.focus( { preventScroll: true } );
		}
	} );
}() );
