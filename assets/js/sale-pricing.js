/**
 * A sovlix.com campaign drawn into Freemius' pricing table on the Upgrade page.
 * Enqueued by includes/Admin/Goodmeet_Sale_Pricing.php, only while a campaign with
 * tiers runs.
 *
 * For each plan column with a tier for the billing cycle on screen: the price
 * Freemius shows is struck through above, the sale price takes its place and a
 * pill says the percent off. The coupon itself is added on the server when a
 * plan is chosen; this script only shows what that checkout will charge.
 *
 * The table is Freemius' React app, so this script never adds or removes a node
 * React made. It changes the value of the two text nodes that hold the price and
 * fills one placeholder Freemius leaves empty. React keeps owning every node, and
 * its next redraw simply writes its own numbers back, which the observer below
 * sees and repaints.
 *
 * A column is drawn only when everything about it is recognised. Anything else
 * is left exactly as Freemius drew it: the page never shows a number this script
 * is unsure of.
 *
 * Ported from MeetingHub (assets/js/sale-pricing.js), prefix renamed only.
 */
/*
 * The sale header's clock (printed by Goodmeet_Sale_Pricing::render_header()).
 * sovlix.com's shared cycle: `cycle` hours counted from `anchor`, the same digits
 * as the sale bar and the website. It names no end. The header removes itself
 * when the campaign really ends, counted from the seconds the server said were
 * left.
 */
( function () {
	'use strict';

	var config = window.goodmeetSalePricing;
	var header = document.querySelector( '.goodmeet-sale-header' );

	if ( ! config || ! header ) {
		return;
	}

	var settings = config.clock || {};
	var clock = header.querySelector( '.goodmeet-sale-header__clock' );
	var ends = Date.now() + Number( config.left ) * 1000;
	var cycle = ( parseFloat( settings.cycle ) || 72 ) * 3600000;
	var anchor = Date.parse( settings.anchor );
	var units = Array.isArray( settings.units ) && 4 === settings.units.length ? settings.units : [ 'Days', 'Hours', 'Mins', 'Secs' ];
	var boxes = [];
	var timer = null;

	if ( ! Number.isFinite( anchor ) ) {
		anchor = Date.UTC( 2026, 0, 1 );
	}

	function pad( n ) {
		return ( n < 10 ? '0' : '' ) + n;
	}

	// Four boxes built once; a tick only changes their digits.
	if ( clock ) {
		units.forEach( function ( name, i ) {
			var box = document.createElement( 'span' );
			var digits = document.createElement( 'b' );
			var label = document.createElement( 'i' );

			box.className = 'goodmeet-sale-header__unit' + ( 3 === i ? ' is-s' : '' );
			label.textContent = name;
			box.appendChild( digits );
			box.appendChild( label );
			clock.appendChild( box );
			boxes.push( digits );
		} );
	}

	function tick() {
		var now = Date.now();

		if ( ! Number.isFinite( ends ) || ! ( ends - now > 0 ) ) {
			window.clearInterval( timer );

			if ( header.parentNode ) {
				header.parentNode.removeChild( header );
			}

			return;
		}

		if ( ! clock ) {
			return;
		}

		var left = cycle - ( ( ( ( now - anchor ) % cycle ) + cycle ) % cycle );
		var s = Math.floor( left / 1000 );
		var values = [ Math.floor( s / 86400 ), Math.floor( s / 3600 ) % 24, Math.floor( s / 60 ) % 60, s % 60 ];

		values.forEach( function ( value, i ) {
			var text = pad( value );

			if ( boxes[ i ].textContent !== text ) {
				boxes[ i ].textContent = text;
			}
		} );
	}

	tick();

	// Tick on the whole second, so the header, the bar and sovlix.com change digits together.
	window.setTimeout( function () {
		if ( ! header.parentNode ) {
			return;
		}

		tick();
		timer = window.setInterval( tick, clock ? 1000 : 60000 );
	}, 1000 - ( Date.now() % 1000 ) + 10 );
}() );

// The pricing table: described at the top of this file.
( function () {
	'use strict';

	var config = window.goodmeetSalePricing;
	var root = document.getElementById( 'fs_pricing_wrapper' );

	if ( ! config || ! root || ! Array.isArray( config.tiers ) || ! window.MutationObserver || ! window.WeakMap ) {
		return;
	}

	// The end, counted from the seconds the server said were left, so a wrong
	// clock on this computer cannot keep a sale on screen that the server has ended.
	var ends = Date.now() + Number( config.left ) * 1000;

	// Text node -> the value Freemius last wrote into it (the standard price).
	var standard = new WeakMap();
	// Plan column -> what was drawn into it, so it can be put back.
	var drawn = new Map();
	var observer = null;
	var queued = false;
	var timer = null;

	function tierFor( cycle, licenses ) {
		for ( var i = 0; i < config.tiers.length; i++ ) {
			var tier = config.tiers[ i ];

			if ( tier.cycle === cycle && Number( tier.licenses ) === licenses && tier.percent >= 1 && tier.percent < 100 ) {
				return tier;
			}
		}

		return null;
	}

	/** The only child of an element, when that child is a text node. */
	function textNodeOf( element ) {
		if ( ! element || 1 !== element.childNodes.length || 3 !== element.firstChild.nodeType ) {
			return null;
		}

		return element.firstChild;
	}

	/** "Single Site" is 1, "5 Sites" is 5; "Unlimited Sites" and anything else is 0. */
	function licensesOf( column ) {
		var label = column.querySelector( '.fs-selected-pricing-license-quantity' );
		var text = label ? label.textContent.replace( /^\s+/, '' ) : '';
		var count = /^(\d+)\s/.exec( text );

		if ( count ) {
			return parseInt( count[ 1 ], 10 );
		}

		return /^single\s/i.test( text ) ? 1 : 0;
	}

	/** "1,299" and ".50" to 129950 cents, or null when either part is not a plain number. */
	function toCents( whole, fraction ) {
		var digits = whole.replace( /[\s.,'  ]/g, '' );
		var part = /^(\D)(\d{2})$/.exec( fraction );

		if ( ! /^\d{1,7}$/.test( digits ) || ! part ) {
			return null;
		}

		return parseInt( digits, 10 ) * 100 + parseInt( part[ 2 ], 10 );
	}

	/** The whole part of a price, grouped the way the standard price was. */
	function wholePart( cents, like ) {
		var whole = String( Math.floor( cents / 100 ) );
		var group = /\d(\D)\d{3}$/.exec( like );

		return group ? whole.replace( /\B(?=(\d{3})+$)/g, group[ 1 ] ) : whole;
	}

	function restore( column ) {
		var was = drawn.get( column );

		if ( ! was ) {
			return;
		}

		if ( standard.has( was.whole ) ) {
			was.whole.nodeValue = standard.get( was.whole );
			standard.delete( was.whole );
		}

		if ( standard.has( was.fraction ) ) {
			was.fraction.nodeValue = standard.get( was.fraction );
			standard.delete( was.fraction );
		}

		if ( was.note && was.note.parentNode ) {
			was.note.parentNode.removeChild( was.note );
		}

		drawn.delete( column );
	}

	function restoreAll() {
		Array.from( drawn.keys() ).forEach( restore );
	}

	/**
	 * The line Freemius keeps above the price for its own "Normally ..." comparison.
	 * With nothing to compare, it draws an empty placeholder there instead.
	 */
	function slotAbove( amount ) {
		var above = amount ? amount.previousElementSibling : null;

		if ( above && ( above.classList.contains( 'fs-undiscounted-price' ) || above.classList.contains( 'fs-placeholder' ) ) ) {
			return above;
		}

		return null;
	}

	function drawColumn( column, cycle ) {
		var tier = tierFor( cycle, licensesOf( column ) );
		var amount = column.querySelector( '.fs-selected-pricing-amount' );
		var slot = slotAbove( amount );
		var symbol = amount ? amount.querySelector( '.fs-currency-symbol' ) : null;
		var whole = amount ? textNodeOf( amount.querySelector( '.fs-selected-pricing-amount-integer strong' ) ) : null;
		var fraction = amount ? textNodeOf( amount.querySelector( '.fs-selected-pricing-amount-fraction' ) ) : null;
		var unit = amount ? amount.querySelector( '.fs-selected-pricing-amount-cycle' ) : null;
		var before = drawn.get( column );

		// Freemius already says "Normally ..." here: leave its own comparison alone.
		var slotTaken = slot && Array.prototype.some.call( slot.childNodes, function ( node ) {
			return ! ( before && node === before.note ) && ( 1 === node.nodeType || '' !== node.nodeValue.replace( /\s+/g, '' ) );
		} );

		if ( ! tier || ! slot || slotTaken || ! symbol || ! whole || ! fraction ) {
			restore( column );
			return;
		}

		// React replaced the nodes this column was drawn into: start it again.
		if ( before && ( before.whole !== whole || before.fraction !== fraction ) ) {
			restore( column );
		}

		// What Freemius wrote: the remembered value if this script's number is
		// still in the node, else whatever is there now.
		var listWhole = standard.has( whole ) ? standard.get( whole ) : whole.nodeValue;
		var listFraction = standard.has( fraction ) ? standard.get( fraction ) : fraction.nodeValue;
		var cents = toCents( listWhole, listFraction );

		if ( null === cents || cents <= 0 ) {
			restore( column );
			return;
		}

		var sale = Math.round( cents * ( 100 - tier.percent ) / 100 );
		var saleFraction = listFraction.charAt( 0 ) + ( '0' + ( sale % 100 ) ).slice( -2 );
		var note = drawn.has( column ) ? drawn.get( column ).note : null;

		if ( ! note ) {
			note = document.createElement( 'span' );
			note.className = 'goodmeet-sale';
			note.innerHTML = '<span class="goodmeet-sale__was"><span class="screen-reader-text"></span> <s></s></span> <span class="goodmeet-sale__off"></span>';
		}

		note.querySelector( '.screen-reader-text' ).textContent = config.was;
		note.querySelector( 's' ).textContent = symbol.textContent + listWhole + listFraction + ( unit ? ' ' + unit.textContent.replace( /\s+/g, ' ' ) : '' );
		// Rounded down, as sovlix.com does: the label never promises more than the price gives.
		note.querySelector( '.goodmeet-sale__off' ).textContent = String( config.off ).replace( '{n}', String( Math.floor( tier.percent ) ) );

		if ( note.parentNode !== slot ) {
			slot.appendChild( note );
		}

		standard.set( whole, listWhole );
		standard.set( fraction, listFraction );
		whole.nodeValue = wholePart( sale, listWhole );
		fraction.nodeValue = saleFraction;

		drawn.set( column, { whole: whole, fraction: fraction, note: note } );
	}

	function stop() {
		if ( observer ) {
			observer.disconnect();
			observer = null;
		}

		window.clearInterval( timer );
		restoreAll();
	}

	function paint() {
		queued = false;

		if ( ! observer ) {
			return;
		}

		// The campaign ended while the page was open: full prices again, for good.
		if ( ! ( ends - Date.now() > 0 ) ) {
			stop();
			return;
		}

		observer.disconnect();

		// A column React removed takes its drawing with it.
		Array.from( drawn.keys() ).forEach( function ( column ) {
			if ( ! root.contains( column ) ) {
				drawn.delete( column );
			}
		} );

		var selected = root.querySelector( '.fs-billing-cycles .fs-selected-billing-cycle' );
		var cycle = selected ? selected.getAttribute( 'data-billing-cycle' ) : '';
		var columns = root.querySelectorAll( '.fs-packages li.fs-package' );

		if ( 'annual' !== cycle && 'lifetime' !== cycle ) {
			restoreAll();
		} else {
			Array.prototype.forEach.call( columns, function ( column ) {
				try {
					drawColumn( column, cycle );
				} catch ( error ) {
					restore( column );
				}
			} );
		}

		observer.observe( root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [ 'class' ] } );
	}

	function onChange( records ) {
		// A price node Freemius has just written holds a standard price again.
		records.forEach( function ( record ) {
			if ( 'characterData' === record.type ) {
				standard.delete( record.target );
			}
		} );

		if ( ! queued ) {
			queued = true;
			window.requestAnimationFrame( paint );
		}
	}

	if ( ! Number.isFinite( ends ) || ! ( ends - Date.now() > 0 ) ) {
		return;
	}

	observer = new MutationObserver( onChange );
	paint();
	timer = window.setInterval( function () {
		if ( ! ( ends - Date.now() > 0 ) ) {
			stop();
		}
	}, 60000 );
}() );
