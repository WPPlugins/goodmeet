import React from 'react';

import { MOTION_COLORS, R_CONTROL, RING } from '../common/tokens';

/*
 * The Classroom screens' vocabulary.
 *
 * Quiet by design: white surfaces on a hairline, slate text, one accent. The
 * brand green marks the primary action and the selected tab and nothing else,
 * so the eye lands where the work is. No colour bands, no tinted tiles, no
 * glow under buttons.
 *
 * Edges are inset shadows, not `gmt-border`: Preflight is off, so a bare
 * border width has no style to draw with and computes to nothing.
 */

export const HAIRLINE = 'gmt-shadow-[inset_0_0_0_1px_#E5E7EB]';
export const DIVIDE = 'gmt-shadow-[inset_0_-1px_0_#EEF0F3]';

export const SURFACE = `gmt-rounded-xl gmt-bg-white ${ HAIRLINE }`;
export const CARD = `${ SURFACE } gmt-p-5`;

const BTN_BASE = `gmt-inline-flex gmt-items-center gmt-justify-center gmt-gap-1.5 gmt-h-9 gmt-px-3.5 ${ R_CONTROL } gmt-border-0 gmt-text-[13px] gmt-font-medium gmt-no-underline gmt-whitespace-nowrap gmt-cursor-pointer disabled:gmt-cursor-not-allowed disabled:gmt-opacity-50 ${ MOTION_COLORS } ${ RING }`;

export const BTN = {
	primary: `${ BTN_BASE } gmt-bg-brand gmt-text-white hover:gmt-bg-brand-hover hover:gmt-text-white focus:gmt-text-white`,
	secondary: `${ BTN_BASE } gmt-bg-white gmt-text-slate-800 ${ HAIRLINE } hover:gmt-bg-slate-50 hover:gmt-text-slate-900`,
	danger: `${ BTN_BASE } gmt-bg-red-600 gmt-text-white hover:gmt-bg-red-700 hover:gmt-text-white focus:gmt-text-white`,
	ghost: `${ BTN_BASE } gmt-bg-transparent gmt-text-slate-600 hover:gmt-bg-slate-100 hover:gmt-text-slate-900`,
	link: `gmt-inline-flex gmt-items-center gmt-gap-1 gmt-border-0 gmt-bg-transparent gmt-p-0 gmt-text-[13px] gmt-font-medium gmt-text-brand hover:gmt-text-brand-hover gmt-no-underline hover:gmt-underline gmt-underline-offset-2 gmt-cursor-pointer ${ RING }`,
};

export const H2 = 'gmt-m-0 gmt-text-[15px] gmt-font-semibold gmt-leading-6 gmt-tracking-[-0.01em] gmt-text-slate-900';
export const TITLE = 'gmt-m-0 gmt-text-[14px] gmt-font-semibold gmt-leading-5 gmt-text-slate-900';
export const TEXT = 'gmt-m-0 gmt-text-[13.5px] gmt-leading-5 gmt-text-slate-600';
export const SMALL = 'gmt-m-0 gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-500';
export const FIELD = `gmt-h-9 gmt-px-3 ${ R_CONTROL } gmt-border-0 gmt-bg-white gmt-text-[13.5px] gmt-text-slate-900 gmt-shadow-[inset_0_0_0_1px_#D1D5DB] hover:gmt-shadow-[inset_0_0_0_1px_#9CA3AF] focus:gmt-shadow-[inset_0_0_0_1.5px_#188038] focus:gmt-outline-none ${ MOTION_COLORS }`;

/* Status as a dot and a word. Colour is never the only signal. */
const TONES = {
	good: 'gmt-bg-emerald-500',
	warn: 'gmt-bg-amber-500',
	bad: 'gmt-bg-red-500',
	idle: 'gmt-bg-slate-300',
	live: 'gmt-bg-red-500 gmt-animate-pulse motion-reduce:gmt-animate-none',
};

export function Status( { tone = 'idle', children } ) {
	return (
		<span className="gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-text-[12.5px] gmt-font-medium gmt-text-slate-700 gmt-whitespace-nowrap">
			<span className={ `gmt-w-1.5 gmt-h-1.5 gmt-rounded-full ${ TONES[ tone ] || TONES.idle }` } aria-hidden="true" />
			{ children }
		</span>
	);
}

/* A neutral initial, the same for every class and person. */
export function Monogram( { text, size = 32 } ) {
	return (
		<span
			className="gmt-flex-none gmt-inline-flex gmt-items-center gmt-justify-center gmt-rounded-lg gmt-bg-slate-100 gmt-text-slate-600 gmt-font-semibold"
			style={ { width: size, height: size, fontSize: Math.round( size * 0.4 ) } }
			aria-hidden="true"
		>
			{ ( text || '?' ).trim().charAt( 0 ).toUpperCase() }
		</span>
	);
}

/*
 * Underline tabs. One accent line under the selected tab and nothing more:
 * a row of filled pills competes with the content under it.
 */
export function Tabs( { tabs, active, onChange, label } ) {
	return (
		<div role="tablist" aria-label={ label } className={ `gmt-flex gmt-gap-6 gmt-overflow-x-auto ${ DIVIDE }` }>
			{ tabs.map( ( t ) => {
				const on = active === t.id;

				return (
					<button
						key={ t.id }
						type="button"
						role="tab"
						aria-selected={ on }
						onClick={ () => onChange( t.id ) }
						className={ `gmt-relative gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-h-10 gmt-px-0 gmt-border-0 gmt-bg-transparent gmt-cursor-pointer gmt-text-[13.5px] gmt-whitespace-nowrap ${ MOTION_COLORS } ${ RING } ${ on ? 'gmt-font-semibold gmt-text-slate-900 gmt-shadow-[inset_0_-2px_0_#188038]' : 'gmt-font-medium gmt-text-slate-500 hover:gmt-text-slate-800' }` }
					>
						{ t.label }
						{ undefined !== t.count && <span className="gmt-text-[12px] gmt-font-medium gmt-text-slate-400 gmt-tabular-nums">{ t.count }</span> }
					</button>
				);
			} ) }
		</div>
	);
}

/* One mark for Classroom, drawn here so no third-party asset ships. */
export function ClassroomMark( { size = 22 } ) {
	return (
		<svg width={ size } height={ size } viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
			<rect x="2.5" y="4" width="19" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
			<circle cx="12" cy="10" r="2.2" fill="currentColor" />
			<path d="M8.2 15.2c.7-1.6 2.1-2.4 3.8-2.4s3.1.8 3.8 2.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
			<path d="M8 20.5h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
		</svg>
	);
}

export function Icon( { name, size = 16 } ) {
	const paths = {
		check: <path d="M20 6 9 17l-5-5" />,
		link: <><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7" /></>,
		external: <><path d="M14 4h6v6" /><path d="M20 4 10 14" /><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" /></>,
		book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19a1 1 0 0 1 1 1v13" /><path d="M6.5 17H20v3a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 18.5v-13" /></>,
		users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 19c.8-3 3.2-4.6 6-4.6s5.2 1.6 6 4.6" /><path d="M16 5.2a3 3 0 0 1 0 5.6" /><path d="M18 14.6c1.5.5 2.6 1.9 3 4.4" /></>,
		refresh: <><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 4v4h4" /><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 20v-4h-4" /></>,
		copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
		close: <><path d="M18 6 6 18" /><path d="M6 6l12 12" /></>,
		search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
		plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
		mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
		shield: <><path d="M12 3 5 6v5c0 4.4 3 8.2 7 9.5 4-1.3 7-5.1 7-9.5V6z" /><path d="m9 12 2 2 4-4" /></>,
		chart: <><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></>,
		key: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9" /><path d="m17 6 3 3" /></>,
		cart: <><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M3 4h2.5l2.2 11h11l2-8H6.3" /></>,
		layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></>,
		teacher: <><circle cx="8" cy="7" r="3" /><path d="M2.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" /><path d="M14 5h7v7h-5" /></>,
		chevron: <path d="m9 6 6 6-6 6" />,
		down: <path d="m6 9 6 6 6-6" />,
		calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17" /><path d="M8 3v4M16 3v4" /></>,
		filter: <path d="M4 5h16l-6 7.5V19l-4-2v-4.5z" />,
		pencil: <><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /><path d="m14.5 5.5 3 3" /></>,
		more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
		archive: <><rect x="3" y="4" width="18" height="4" rx="1" /><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8" /><path d="M10 12h4" /></>,
		trash: <><path d="M4 7h16" /><path d="M10 11v6M14 11v6" /><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" /><path d="M9 7V4h6v3" /></>,
	};

	return (
		<svg width={ size } height={ size } viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
			{ paths[ name ] }
		</svg>
	);
}

export function Spinner() {
	return (
		<span
			className="gmt-inline-block gmt-w-4 gmt-h-4 gmt-rounded-full gmt-animate-spin motion-reduce:gmt-animate-none gmt-border-solid gmt-border-2 gmt-border-slate-200 gmt-border-t-brand"
			aria-hidden="true"
		/>
	);
}

/* Kept for callers that still colour by class; returns one neutral tone. */
export function bandFor() {
	return '#E5E7EB';
}

/*
 * Google Classroom's own invite link: the class page with its code, so
 * whoever opens it lands on "Join class" after signing in to Google.
 */
export function inviteLink( course ) {
	if ( ! course || ! course.link ) {
		return '';
	}

	return course.code ? `${ course.link }?cjc=${ encodeURIComponent( course.code ) }` : course.link;
}

/*
 * Copy text, then call done(). The Clipboard API exists only on HTTPS, and
 * plenty of school and local sites run wp-admin over plain HTTP, so fall back
 * to a hidden field and execCommand.
 */
export function copyText( text, done ) {
	const fallback = () => {
		const field = document.createElement( 'textarea' );
		field.value = text;
		field.setAttribute( 'readonly', '' );
		field.style.position = 'fixed';
		field.style.opacity = '0';
		document.body.appendChild( field );
		field.select();

		try {
			if ( document.execCommand( 'copy' ) ) {
				done();
			}
		} catch ( e ) {
			/* The value stays visible to copy by hand. */
		}

		document.body.removeChild( field );
	};

	if ( window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText ) {
		navigator.clipboard.writeText( text ).then( done ).catch( fallback );
	} else {
		fallback();
	}
}
