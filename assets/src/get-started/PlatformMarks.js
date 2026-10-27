/**
 * The marks the Get Started orbit places around the headline.
 *
 * MeetingHub orbits five platform logos. GoodMeet runs on one, so the orbit
 * carries the two Google products it actually drives: Meet, which is the
 * company's own logo lifted from MeetingHub's artwork (counter-rotated from
 * the 23 degrees it sits at there), and Calendar, drawn here as a plain glyph
 * in the GoodMeet brand green rather than a hand-traced copy of Google's mark.
 */

import React from 'react';

/** Google Meet. */
export function MeetMark( props ) {
	return (
		<svg viewBox="15.71 78.19 76.9 67.72" fill="none" aria-hidden="true" focusable="false" { ...props }>
			<g transform="rotate(23.1725 52.02 113.785)">
			<path d="M28.1436 96.0393L20.6139 114.799L28.9241 116.06L33.7585 109.184L34.6624 101.026L28.1436 96.0393Z" fill="#FF2820"></path><path d="M33.7589 109.184L20.6143 114.799L27.9137 131.887L36.0277 132.688L41.0583 126.272L33.7589 109.184Z" fill="#0084FF"></path><path d="M27.9133 131.887L31.6566 140.65C32.686 143.06 35.4999 144.189 37.9098 143.16L46.6728 139.416L47.4038 130.854L41.0579 126.272L27.9133 131.887Z" fill="#0066DD"></path><path d="M66.8563 85.0211L61.4776 94.9337L61.5058 94.9998L63.1784 106.255L70.2057 115.366L81.0817 118.423C82.5568 118.87 83.8948 117.393 83.2876 115.972L70.1159 85.1371C69.5087 83.7156 67.5529 83.646 66.8563 85.0211Z" fill="#00AD3C"></path><path d="M61.4783 94.9334L58.5839 88.1577C57.5663 85.7756 54.8039 84.6508 52.4453 85.6584L43.8685 89.3221L28.1442 96.0391L33.7592 109.184L49.8613 102.305L53.5111 110.849L61.7506 106.19L61.4783 94.9334Z" fill="#FFBA00"></path><path d="M57.1608 119.393L41.0587 126.272L46.6736 139.416L62.3979 132.699L70.9747 129.035C73.3334 128.028 74.4318 125.257 73.4156 122.879L70.2097 115.373L62.1514 108.389L53.5111 110.849L57.1608 119.393Z" fill="#00AD3C"></path><path d="M53.5115 110.848L70.2101 115.373L61.4787 94.9324L53.5115 110.848Z" fill="#00831E"></path>
			</g>
		</svg>
	);
}

/**
 * GoodMeet's own mark, "Embedded Meet" (docs/brand/logo/goodmeet-mark.svg),
 * cropped to the mark so it sits in a line of type like a glyph:
 * a green camera body, a white window (the embed) and a Sunshine lens. Use
 * this wherever the product itself is meant; MeetMark is Google's platform.
 */
export function GoodMeetMark( props ) {
	return (
		<svg viewBox="16 46 166 108" fill="none" aria-hidden="true" focusable="false" { ...props }>
			<rect x="22" y="52" width="112" height="96" rx="28" fill="#188038" />
			<rect x="48" y="70" width="56" height="60" rx="15" fill="#FFFFFF" />
			<path d="M138 92 L172 72 V128 L138 108 Z" fill="#FBBC04" stroke="#FBBC04" strokeWidth="10" strokeLinejoin="round" />
		</svg>
	);
}

/** A calendar, in the GoodMeet brand green. Not Google's logo, on purpose. */
export function CalendarMark( props ) {
	return (
		<svg viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false" { ...props }>
			<rect x="4" y="7" width="40" height="37" rx="7" fill="#FFFFFF" />
			<path d="M4 14a7 7 0 0 1 7-7h26a7 7 0 0 1 7 7v4H4v-4Z" fill="#188038" />
			<rect x="13" y="3" width="4" height="9" rx="2" fill="#146C30" />
			<rect x="31" y="3" width="4" height="9" rx="2" fill="#146C30" />
			<rect x="11" y="24" width="7" height="6" rx="1.5" fill="#A8DDB8" />
			<rect x="21" y="24" width="7" height="6" rx="1.5" fill="#188038" />
			<rect x="31" y="24" width="7" height="6" rx="1.5" fill="#A8DDB8" />
			<rect x="11" y="33" width="7" height="6" rx="1.5" fill="#A8DDB8" />
			<rect x="21" y="33" width="7" height="6" rx="1.5" fill="#A8DDB8" />
		</svg>
	);
}
