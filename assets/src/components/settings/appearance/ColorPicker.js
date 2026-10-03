import React, { useCallback, useEffect, useRef, useState } from 'react';

const { __, sprintf } = wp.i18n;

/*
 * Settings → Meeting themes → colour settings.
 *
 * A compact track that matches the other setting controls: an "Auto" chip
 * (empty value, the design's own colour), preset dots, and a custom dot that
 * opens a small popover with a saturation/brightness square, a hue bar, a hex
 * field and the colours this browser picked recently.
 */

const RECENT_KEY = 'goodmeet_recent_colors';
const INLINE_PRESETS = 8;

/* ---------- colour maths ---------- */

function clamp( n, min, max ) {
	return Math.min( max, Math.max( min, n ) );
}

function hexToRgb( hex ) {
	const h = ( hex || '' ).replace( '#', '' );
	if ( ! /^[0-9a-f]{6}$/i.test( h ) ) {
		return null;
	}
	return [ 0, 2, 4 ].map( ( i ) => parseInt( h.substr( i, 2 ), 16 ) );
}

function rgbToHex( r, g, b ) {
	return '#' + [ r, g, b ].map( ( n ) => Math.round( n ).toString( 16 ).padStart( 2, '0' ) ).join( '' ).toUpperCase();
}

function hexToHsv( hex ) {
	const rgb = hexToRgb( hex ) || [ 8, 93, 242 ];
	const [ r, g, b ] = rgb.map( ( n ) => n / 255 );
	const max = Math.max( r, g, b );
	const min = Math.min( r, g, b );
	const d = max - min;
	let h = 0;
	if ( d ) {
		if ( max === r ) {
			h = ( ( g - b ) / d ) % 6;
		} else if ( max === g ) {
			h = ( b - r ) / d + 2;
		} else {
			h = ( r - g ) / d + 4;
		}
		h *= 60;
		if ( h < 0 ) {
			h += 360;
		}
	}
	return { h, s: max ? d / max : 0, v: max };
}

function hsvToHex( { h, s, v } ) {
	const c = v * s;
	const x = c * ( 1 - Math.abs( ( ( h / 60 ) % 2 ) - 1 ) );
	const m = v - c;
	let rgb;
	if ( h < 60 ) {
		rgb = [ c, x, 0 ];
	} else if ( h < 120 ) {
		rgb = [ x, c, 0 ];
	} else if ( h < 180 ) {
		rgb = [ 0, c, x ];
	} else if ( h < 240 ) {
		rgb = [ 0, x, c ];
	} else if ( h < 300 ) {
		rgb = [ x, 0, c ];
	} else {
		rgb = [ c, 0, x ];
	}
	return rgbToHex( ...rgb.map( ( n ) => ( n + m ) * 255 ) );
}

/* Black or white, whichever contrasts more with the colour. */
export function inkFor( hex ) {
	const rgb = hexToRgb( hex );
	if ( ! rgb ) {
		return '#0F172A';
	}
	const lin = rgb.map( ( n ) => {
		const v = n / 255;
		return v <= 0.03928 ? v / 12.92 : Math.pow( ( v + 0.055 ) / 1.055, 2.4 );
	} );
	return 0.2126 * lin[ 0 ] + 0.7152 * lin[ 1 ] + 0.0722 * lin[ 2 ] > 0.179 ? '#0F172A' : '#FFFFFF';
}

function readRecent() {
	try {
		const list = JSON.parse( window.localStorage.getItem( RECENT_KEY ) || '[]' );
		return Array.isArray( list ) ? list.filter( ( c ) => hexToRgb( c ) ).slice( 0, 8 ) : [];
	} catch ( e ) {
		return [];
	}
}

function writeRecent( list ) {
	try {
		window.localStorage.setItem( RECENT_KEY, JSON.stringify( list ) );
	} catch ( e ) {}
}

/* ---------- pieces ---------- */

const DOT = 'gmt-relative gmt-inline-grid gmt-place-items-center gmt-flex-none gmt-p-0 gmt-rounded-full gmt-border-0 gmt-cursor-pointer gmt-transition gmt-duration-150 focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand';
const DOT_ON = 'gmt-shadow-[0_0_0_2px_#fff,0_0_0_3.5px_#0F172A]';
const DOT_OFF = 'gmt-shadow-[inset_0_0_0_1px_rgba(15,23,42,0.14)] hover:gmt-scale-110';
const RAINBOW = 'conic-gradient(from 180deg, #F43F5E, #F59E0B, #EAB308, #22C55E, #06B6D4, #3B82F6, #8B5CF6, #EC4899, #F43F5E)';

/* Drag inside an element; reports 0..1 coordinates. */
function useDrag( onMove, onEnd ) {
	const ref = useRef( null );

	const handle = ( event ) => {
		const rect = ref.current.getBoundingClientRect();
		onMove(
			clamp( ( event.clientX - rect.left ) / rect.width, 0, 1 ),
			clamp( ( event.clientY - rect.top ) / rect.height, 0, 1 )
		);
	};

	return {
		ref,
		onPointerDown: ( event ) => {
			event.preventDefault();
			event.currentTarget.setPointerCapture( event.pointerId );
			handle( event );
		},
		onPointerMove: ( event ) => {
			if ( event.currentTarget.hasPointerCapture( event.pointerId ) ) {
				handle( event );
			}
		},
		onPointerUp: onEnd,
	};
}

function Popover( { id, value, fallback, recent, onPick, onCommit, onClose } ) {
	const shown = value || fallback;
	const [ hsv, setHsv ] = useState( () => hexToHsv( shown ) );
	const [ draft, setDraft ] = useState( shown.replace( '#', '' ) );
	const [ bad, setBad ] = useState( false );
	const hsvRef = useRef( hsv );
	const boxRef = useRef( null );

	useEffect( () => {
		setDraft( shown.replace( '#', '' ).toUpperCase() );
	}, [ shown ] );

	useEffect( () => {
		const outside = ( event ) => {
			if ( boxRef.current && ! boxRef.current.contains( event.target ) && ! event.target.closest( '[data-gm-color-trigger]' ) ) {
				onClose();
			}
		};
		const esc = ( event ) => {
			if ( 'Escape' === event.key ) {
				onClose( true );
			}
		};
		document.addEventListener( 'pointerdown', outside );
		document.addEventListener( 'keydown', esc );
		return () => {
			document.removeEventListener( 'pointerdown', outside );
			document.removeEventListener( 'keydown', esc );
		};
	}, [ onClose ] );

	const apply = useCallback( ( next ) => {
		hsvRef.current = next;
		setHsv( next );
		onPick( hsvToHex( next ) );
	}, [ onPick ] );

	const end = () => onCommit( hsvToHex( hsvRef.current ) );
	const sv = useDrag( ( x, y ) => apply( { ...hsvRef.current, s: x, v: 1 - y } ), end );
	const hue = useDrag( ( x ) => apply( { ...hsvRef.current, h: Math.min( 359.9, x * 360 ) } ), end );

	const keys = ( dims ) => ( event ) => {
		const fn = { ArrowLeft: dims.left, ArrowRight: dims.right, ArrowUp: dims.up, ArrowDown: dims.down }[ event.key ];
		if ( ! fn ) {
			return;
		}
		event.preventDefault();
		apply( fn( hsvRef.current, event.shiftKey ) );
	};

	const svKeys = keys( {
		left: ( c, b ) => ( { ...c, s: clamp( c.s - ( b ? 0.1 : 0.02 ), 0, 1 ) } ),
		right: ( c, b ) => ( { ...c, s: clamp( c.s + ( b ? 0.1 : 0.02 ), 0, 1 ) } ),
		up: ( c, b ) => ( { ...c, v: clamp( c.v + ( b ? 0.1 : 0.02 ), 0, 1 ) } ),
		down: ( c, b ) => ( { ...c, v: clamp( c.v - ( b ? 0.1 : 0.02 ), 0, 1 ) } ),
	} );
	const hueKeys = keys( {
		left: ( c, b ) => ( { ...c, h: ( c.h - ( b ? 15 : 2 ) + 360 ) % 360 } ),
		right: ( c, b ) => ( { ...c, h: ( c.h + ( b ? 15 : 2 ) ) % 360 } ),
		up: ( c, b ) => ( { ...c, h: ( c.h + ( b ? 15 : 2 ) ) % 360 } ),
		down: ( c, b ) => ( { ...c, h: ( c.h - ( b ? 15 : 2 ) + 360 ) % 360 } ),
	} );

	const commitHex = () => {
		const raw = draft.trim().replace( /^#/, '' );
		if ( /^([0-9a-f]{3}|[0-9a-f]{6})$/i.test( raw ) ) {
			const full = `#${ ( 3 === raw.length ? raw.split( '' ).map( ( c ) => c + c ).join( '' ) : raw ).toUpperCase() }`;
			setBad( false );
			const next = hexToHsv( full );
			hsvRef.current = next;
			setHsv( next );
			onPick( full );
			onCommit( full );
		} else if ( '' !== raw ) {
			setBad( true );
		}
	};

	const hueColor = hsvToHex( { h: hsv.h, s: 1, v: 1 } );
	const THUMB = 'gmt-absolute gmt-w-4 gmt-h-4 gmt-rounded-full gmt-pointer-events-none gmt-shadow-[0_0_0_2px_#fff,0_0_0_3px_rgba(15,23,42,0.25),0_2px_6px_rgba(15,23,42,0.35)]';
	const FOCUS = 'focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand';

	return (
		<div
			ref={ boxRef }
			role="dialog"
			aria-label={ __( 'Custom colour', 'goodmeet' ) }
			className="gmt-absolute gmt-z-50 gmt-right-0 gmt-top-[calc(100%+8px)] gmt-w-[248px] gmt-p-3 gmt-flex gmt-flex-col gmt-gap-3 gmt-rounded-xl gmt-bg-white gmt-shadow-[0_0_0_1px_rgba(15,23,42,0.08),0_16px_40px_-12px_rgba(15,23,42,0.28)]"
		>
			<div
				{ ...sv }
				onKeyDown={ svKeys }
				tabIndex={ 0 }
				role="slider"
				aria-label={ __( 'Saturation and brightness', 'goodmeet' ) }
				aria-valuetext={ sprintf( /* translators: 1: saturation %, 2: brightness %. */ __( 'Saturation %1$d%%, brightness %2$d%%', 'goodmeet' ), Math.round( hsv.s * 100 ), Math.round( hsv.v * 100 ) ) }
				className={ `gmt-relative gmt-h-[140px] gmt-rounded-lg gmt-cursor-crosshair gmt-touch-none gmt-select-none ${ FOCUS }` }
				style={ { background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), ${ hueColor }` } }
			>
				<span className={ THUMB } style={ { left: `calc(${ hsv.s * 100 }% - 8px)`, top: `calc(${ ( 1 - hsv.v ) * 100 }% - 8px)`, background: shown } } />
			</div>

			<div
				{ ...hue }
				onKeyDown={ hueKeys }
				tabIndex={ 0 }
				role="slider"
				aria-label={ __( 'Hue', 'goodmeet' ) }
				aria-valuemin={ 0 }
				aria-valuemax={ 360 }
				aria-valuenow={ Math.round( hsv.h ) }
				className={ `gmt-relative gmt-h-2.5 gmt-rounded-full gmt-cursor-ew-resize gmt-touch-none gmt-select-none ${ FOCUS }` }
				style={ { background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' } }
			>
				<span className={ `${ THUMB } gmt-top-1/2 gmt--mt-2` } style={ { left: `calc(${ ( hsv.h / 360 ) * 100 }% - 8px)`, background: hueColor } } />
			</div>

			<div className={ `gmt-flex gmt-items-center gmt-h-9 gmt-pl-1.5 gmt-pr-2 gmt-rounded-lg gmt-bg-white ${ bad ? 'gmt-shadow-[inset_0_0_0_1.5px_#DC2626]' : 'gmt-shadow-[inset_0_0_0_1px_#CBD5E1] focus-within:gmt-shadow-[inset_0_0_0_1.5px_#085DF2]' }` }>
				<span className="gmt-flex-none gmt-w-6 gmt-h-6 gmt-rounded-md gmt-shadow-[inset_0_0_0_1px_rgba(15,23,42,0.12)]" style={ { background: shown } } aria-hidden="true" />
				<span className="gmt-ml-2 gmt-font-mono gmt-text-[12.5px] gmt-text-slate-400" aria-hidden="true">#</span>
				<input
					id={ id }
					type="text"
					value={ draft }
					onChange={ ( e ) => setDraft( e.target.value.replace( /[^0-9a-f#]/gi, '' ) ) }
					onBlur={ commitHex }
					onKeyDown={ ( e ) => {
						if ( 'Enter' === e.key ) {
							e.preventDefault();
							commitHex();
						}
					} }
					aria-label={ __( 'Hex colour code', 'goodmeet' ) }
					aria-invalid={ bad }
					maxLength={ 7 }
					spellCheck={ false }
					className="gmt-flex-1 gmt-min-w-0 gmt-h-8 gmt-p-0 gmt-pl-0.5 gmt-border-0 gmt-bg-transparent gmt-font-mono gmt-text-[12.5px] gmt-font-medium gmt-uppercase gmt-text-slate-800 focus:gmt-outline-none focus:gmt-shadow-none"
				/>
			</div>

			{ recent.length > 0 && (
				<div className="gmt-flex gmt-items-center gmt-gap-1.5 gmt-flex-wrap">
					<span className="gmt-text-[11px] gmt-text-slate-500 gmt-mr-1">{ __( 'Recent', 'goodmeet' ) }</span>
					{ recent.map( ( hex ) => (
						<button
							key={ hex }
							type="button"
							onClick={ () => {
								const next = hexToHsv( hex );
								hsvRef.current = next;
								setHsv( next );
								onPick( hex );
							} }
							aria-label={ hex }
							title={ hex }
							className={ `${ DOT } gmt-w-[18px] gmt-h-[18px] ${ hex === ( value || '' ).toUpperCase() ? DOT_ON : DOT_OFF }` }
							style={ { background: hex } }
						/>
					) ) }
				</div>
			) }
		</div>
	);
}

/* ---------- the control ---------- */

export default function ColorPicker( { id, labelledBy, value, fallback, presets, resetLabel, onChange } ) {
	const list = ( Array.isArray( presets ) ? presets.map( ( hex ) => [ hex, hex ] ) : Object.entries( presets || {} ) ).slice( 0, INLINE_PRESETS );
	const current = ( value || '' ).toUpperCase();
	const isPreset = list.some( ( [ hex ] ) => hex.toUpperCase() === current );
	const isCustom = '' !== current && ! isPreset;
	const [ open, setOpen ] = useState( false );
	const [ recent, setRecent ] = useState( readRecent );
	const triggerRef = useRef( null );

	const remember = useCallback( ( hex ) => {
		const upper = ( hex || '' ).toUpperCase();
		if ( ! hexToRgb( upper ) || list.some( ( [ p ] ) => p.toUpperCase() === upper ) ) {
			return;
		}
		setRecent( ( prev ) => {
			const next = [ upper, ...prev.filter( ( c ) => c !== upper ) ].slice( 0, 8 );
			writeRecent( next );
			return next;
		} );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	const close = useCallback( ( focusTrigger ) => {
		setOpen( false );
		if ( true === focusTrigger && triggerRef.current ) {
			triggerRef.current.focus();
		}
	}, [] );

	const usingAuto = '' === current;

	return (
		<div className="gmt-relative gmt-inline-flex gmt-flex-wrap gmt-items-center gmt-gap-0.5 gmt-p-1 gmt-rounded-[12px] gmt-bg-slate-100" role="group" aria-labelledby={ labelledBy }>
			{ resetLabel && (
				<button
					type="button"
					onClick={ () => onChange( '' ) }
					aria-pressed={ usingAuto }
					title={ sprintf( /* translators: %s: hex colour. */ __( 'Use the design colour (%s)', 'goodmeet' ), ( fallback || '' ).toUpperCase() ) }
					className={ `gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-h-8 gmt-px-3 gmt-rounded-[9px] gmt-border-0 gmt-text-[13px] gmt-cursor-pointer ${ usingAuto ? 'gmt-bg-white gmt-text-[#0A52D0] gmt-font-semibold gmt-shadow-[0_1px_2px_rgba(15,23,42,0.08),0_0_0_1px_rgba(15,23,42,0.05)]' : 'gmt-bg-transparent gmt-text-slate-600 hover:gmt-text-slate-900' }` }
				>
					<span className="gmt-w-3 gmt-h-3 gmt-rounded-full gmt-shadow-[inset_0_0_0_1px_rgba(15,23,42,0.15)]" style={ { background: fallback } } aria-hidden="true" />
					{ resetLabel }
				</button>
			) }

			<span className="gmt-flex gmt-items-center gmt-gap-2 gmt-h-8 gmt-px-2">
				{ list.map( ( [ hex, name ] ) => {
					const on = hex.toUpperCase() === current;
					return (
						<button
							key={ hex }
							type="button"
							onClick={ () => onChange( hex.toUpperCase() ) }
							aria-pressed={ on }
							aria-label={ name === hex ? hex : `${ name } (${ hex })` }
							title={ name === hex ? hex : `${ name } · ${ hex }` }
							className={ `${ DOT } gmt-w-[22px] gmt-h-[22px] ${ on ? DOT_ON : DOT_OFF }` }
							style={ { background: hex } }
						/>
					);
				} ) }

				<span className="gmt-w-px gmt-h-4 gmt-bg-slate-300 gmt-mx-0.5" aria-hidden="true" />

				<button
					ref={ triggerRef }
					type="button"
					data-gm-color-trigger
					onClick={ () => setOpen( ( o ) => ! o ) }
					aria-expanded={ open }
					aria-haspopup="dialog"
					aria-label={ isCustom ? sprintf( /* translators: %s: hex colour. */ __( 'Custom colour %s, change', 'goodmeet' ), current ) : __( 'Pick a custom colour', 'goodmeet' ) }
					title={ isCustom ? current : __( 'Pick any colour', 'goodmeet' ) }
					className={ `${ DOT } gmt-w-[22px] gmt-h-[22px] ${ isCustom ? DOT_ON : DOT_OFF }` }
					style={ { background: isCustom ? current : RAINBOW } }
				>
					{ ! isCustom && <span className="gmt-w-2.5 gmt-h-2.5 gmt-rounded-full gmt-bg-white" aria-hidden="true" /> }
				</button>
			</span>

			{ ! usingAuto && (
				<span className="gmt-pr-2.5 gmt-font-mono gmt-text-[12px] gmt-text-slate-500" aria-live="polite">{ current }</span>
			) }

			{ open && (
				<Popover
					id={ id }
					value={ value }
					fallback={ fallback || '#085DF2' }
					recent={ recent }
					onPick={ ( hex ) => onChange( hex ) }
					onCommit={ remember }
					onClose={ close }
				/>
			) }
		</div>
	);
}
