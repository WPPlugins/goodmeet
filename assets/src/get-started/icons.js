/**
 * The handful of icons this page uses.
 *
 * Written out rather than pulled from an icon package: the page needs eight
 * glyphs, and no dependency is worth adding to a bundle for eight glyphs. They
 * are drawn on a 24x24 grid with a 1.9 stroke and `currentColor`, so they
 * inherit whatever colour the control around them is in - including its hover
 * and focus colours, which a fill baked into the path could not follow.
 */

import React from 'react';

function Icon( { children, size = 16, strokeWidth = 1.9, ...rest } ) {
	return (
		<svg
			width={ size }
			height={ size }
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={ strokeWidth }
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
			{ ...rest }
		>
			{ children }
		</svg>
	);
}

export function ArrowRight( props ) {
	return (
		<Icon { ...props }>
			<path d="M5 12h14" />
			<path d="m12 5 7 7-7 7" />
		</Icon>
	);
}

export function ChevronDown( props ) {
	return (
		<Icon { ...props }>
			<path d="m6 9 6 6 6-6" />
		</Icon>
	);
}

export function LifeBuoy( props ) {
	return (
		<Icon { ...props }>
			<circle cx="12" cy="12" r="9" />
			<circle cx="12" cy="12" r="3.6" />
			<path d="m5.7 5.7 3.8 3.8" />
			<path d="m14.5 14.5 3.8 3.8" />
			<path d="m18.3 5.7-3.8 3.8" />
			<path d="m9.5 14.5-3.8 3.8" />
		</Icon>
	);
}

export function HelpCircle( props ) {
	return (
		<Icon { ...props }>
			<circle cx="12" cy="12" r="9" />
			<path d="M9.6 9.3a2.5 2.5 0 0 1 4.85.83c0 1.67-2.45 2.5-2.45 2.5" />
			<path d="M12 17h.01" />
		</Icon>
	);
}

export function Sparkles( props ) {
	return (
		<Icon { ...props }>
			<path d="M12 3.5 13.6 8 18 9.6 13.6 11.2 12 15.7 10.4 11.2 6 9.6 10.4 8Z" />
			<path d="M18.5 15.5 19.2 17.4 21 18l-1.8.6-.7 1.9-.7-1.9L16 18l1.8-.6Z" />
		</Icon>
	);
}

export function Zap( props ) {
	return (
		<Icon { ...props }>
			<path d="M13 2 4.5 13.2h6.3L11 22l8.5-11.2h-6.3Z" fill="currentColor" />
		</Icon>
	);
}

export function BookOpen( props ) {
	return (
		<Icon { ...props }>
			<path d="M12 6.5C10.6 5.2 8.7 4.5 6.5 4.5H3v13h3.5c2.2 0 4.1.7 5.5 2" />
			<path d="M12 6.5c1.4-1.3 3.3-2 5.5-2H21v13h-3.5c-2.2 0-4.1.7-5.5 2" />
			<path d="M12 6.5v15" />
		</Icon>
	);
}

export function PlayCircle( props ) {
	return (
		<Icon { ...props }>
			<circle cx="12" cy="12" r="9" />
			<path d="M10.2 8.6 15.4 12l-5.2 3.4Z" fill="currentColor" />
		</Icon>
	);
}

export function Users( props ) {
	return (
		<Icon { ...props }>
			<circle cx="9.5" cy="8" r="3.2" />
			<path d="M3.5 20c0-3.1 2.7-5.3 6-5.3s6 2.2 6 5.3" />
			<path d="M16.5 5.2a3.2 3.2 0 0 1 0 5.9" />
			<path d="M18.4 14.9c1.4.8 2.3 2.2 2.3 3.9" />
		</Icon>
	);
}

export function MessageCircle( props ) {
	return (
		<Icon { ...props }>
			<path d="M20.5 11.7a8 8 0 0 1-11.9 7L3.5 20.5l1.8-5.1a8 8 0 1 1 15.2-3.7Z" />
		</Icon>
	);
}

export function Check( props ) {
	return (
		<Icon strokeWidth={ 2.4 } { ...props }>
			<path d="m4.5 12.5 5 5 10-11" />
		</Icon>
	);
}

export function Minus( props ) {
	return (
		<Icon strokeWidth={ 2.4 } { ...props }>
			<path d="M6 12h12" />
		</Icon>
	);
}

/**
 * A headset, for the support card.
 *
 * Not a life ring and not the WordPress mark. The logo would name the software
 * a forum runs on rather than what the card offers, and a life ring reads as a
 * wheel or a target at this size - nothing in it says a person will answer. A
 * headset is the one shape everybody already reads as support.
 */
export function Headset( props ) {
	return (
		<Icon { ...props }>
			<path d="M4 13v-1a8 8 0 0 1 16 0v1" />
			<path d="M4 13h2.2a1 1 0 0 1 1 1v3.6a1 1 0 0 1-1 1H5.6A1.6 1.6 0 0 1 4 17V13Z" />
			<path d="M20 13h-2.2a1 1 0 0 0-1 1v3.6a1 1 0 0 0 1 1h.6A1.6 1.6 0 0 0 20 17V13Z" />
			<path d="M19 18.6v.4a2.6 2.6 0 0 1-2.6 2.6H13" />
		</Icon>
	);
}

export function ArrowUpRight( props ) {
	return (
		<Icon { ...props } strokeWidth={ 2.25 }>
			<path d="M7 17 17 7" />
			<path d="M8 7h9v9" />
		</Icon>
	);
}

/*
 * The two real logos, drawn from the companies' own marks rather than
 * approximated. A person recognises the YouTube or Facebook shape before they
 * have read a single word, which is the whole job of an icon in a card grid.
 *
 * They carry their own brand colours and ignore currentColor on purpose: a
 * brand's colour is not ours to theme.
 */
export function YouTubeIcon( { size = 26, ...rest } ) {
	return (
		<svg width={ size } height={ size } viewBox="0 0 24 24" aria-hidden="true" focusable="false" { ...rest }>
			<path
				fill="#FF0000"
				d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.08 0 12 0 12s0 3.92.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.92 24 12 24 12s0-3.92-.5-5.81Z"
			/>
			<path fill="#ffffff" d="M9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
		</svg>
	);
}

export function FacebookIcon( { size = 25, ...rest } ) {
	return (
		<svg width={ size } height={ size } viewBox="0 0 24 24" aria-hidden="true" focusable="false" { ...rest }>
			<path
				fill="#1877F2"
				d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c-.02-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.96h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z"
			/>
		</svg>
	);
}
