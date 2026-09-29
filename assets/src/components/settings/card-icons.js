import React from 'react';

/*
 * The glyphs the platform cards use.
 *
 * All drawn on a 16px grid at 1.7 stroke in currentColor, so they inherit the
 * colour of whatever they sit in and hold the same weight as the 13px text
 * beside them. They are decoration next to a word that already says the thing,
 * so every one of them is hidden from assistive technology.
 */
function Glyph( { children, filled } ) {
	return (
		<svg
			width="16"
			height="16"
			viewBox="0 0 16 16"
			fill={ filled ? 'currentColor' : 'none' }
			aria-hidden="true"
			focusable="false"
		>
			{ children }
		</svg>
	);
}

/* Connected: a filled check, the one mark everyone reads as "done". */
export function CheckIcon() {
	return (
		<Glyph filled>
			<circle cx="8" cy="8" r="7" />
			<path
				d="M4.9 8.15 7 10.2l4-4.4"
				stroke="#fff"
				strokeWidth="1.7"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>
		</Glyph>
	);
}

/*
 * There is no "not connected" glyph, deliberately.
 *
 * There were two before this: a 12px hollow ring, which was a radio button and
 * made a grid of cards read as a form with nothing selected, and then a small
 * filled dot that replaced it. The dot had the same underlying problem in a
 * quieter form - it put a mark where there is nothing to mark. An unconnected
 * platform is the absence of a state, not a state of its own.
 *
 * The status now separates on three channels without it: the chip's fill, the
 * word inside it, and whether a mark is present at all. See the footer in
 * PlatformCard.js.
 */

/*
 * The tick that sits on the corner of a connected platform's mark.
 *
 * State belongs on the thing it describes, and the thing is the platform - so
 * the badge goes where a presence dot goes on an avatar. The ring around it is
 * the card's own white, which is what lifts it off the mark underneath.
 */
export function BadgeIcon() {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
			<circle cx="8" cy="8" r="8" fill="#fff" />
			<circle cx="8" cy="8" r="6.4" fill="currentColor" />
			<path
				d="M5.2 8.15 7.1 10 10.9 6"
				stroke="#fff"
				strokeWidth="1.7"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

/*
 * Connect: a chain link, lying flat.
 *
 * Two half-rings facing each other with the bar between them, which is the one
 * arrangement that still reads as a link at 15px. Drawn upright first, where the
 * two arcs closed into a single circle with a line through it - a no-entry sign,
 * which is the opposite of what the button offers.
 */
export function LinkIcon() {
	return (
		<Glyph>
			<path
				d="M6 11.4H4.7a3.4 3.4 0 0 1 0-6.8H6"
				stroke="currentColor"
				strokeWidth="1.7"
				strokeLinecap="round"
			/>
			<path
				d="M10 4.6h1.3a3.4 3.4 0 1 1 0 6.8H10"
				stroke="currentColor"
				strokeWidth="1.7"
				strokeLinecap="round"
			/>
			<path d="M5.4 8h5.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
		</Glyph>
	);
}

/* Configure: a door, not a button. Points the way in. */
export function ChevronIcon() {
	return (
		<Glyph>
			<path
				d="M6.6 3.8 10.6 8l-4 4.2"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Glyph>
	);
}

/* Request: leaves the page, and says so. */
export function ExternalIcon() {
	return (
		<Glyph>
			<path
				d="M6 10.1 10.4 5.7M6.7 5.5h3.9v3.9"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Glyph>
	);
}

/*
 * Copy: two sheets, the back one offset.
 *
 * The dashicon it replaces was a single page, which reads as "document" rather
 * than as "duplicate" - the offset second sheet is the whole idea of the glyph.
 */
export function CopyIcon() {
	return (
		<Glyph>
			<rect x="5.6" y="5.6" width="7.4" height="7.4" rx="2.1" stroke="currentColor" strokeWidth="1.5" />
			<path
				d="M10.4 3.6H5a2 2 0 0 0-2 2v5.4"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</Glyph>
	);
}

/* Copied: a bare tick, no ring. It confirms an action rather than a state. */
export function TickIcon() {
	return (
		<Glyph>
			<path
				d="M3.6 8.4 6.5 11.3l5.9-6.2"
				stroke="currentColor"
				strokeWidth="1.9"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Glyph>
	);
}

/* Pro only: a closed padlock. Shackle drawn separately so it stays open-ended. */
export function LockIcon() {
	return (
		<Glyph>
			<rect x="3.4" y="7" width="9.2" height="6.4" rx="2" fill="currentColor" stroke="none" />
			<path
				d="M5.8 7V5.6a2.2 2.2 0 0 1 4.4 0V7"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</Glyph>
	);
}
