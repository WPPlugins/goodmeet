import React from 'react';

/*
 * The padlock that sits on every "Upgrade to unlock" button.
 *
 * One component rather than a copy in each screen: the two buttons that carry
 * it are in different apps (Integrations and Frontend Meetings) and had already
 * drifted apart once. Elsewhere in the plugin this job is done by
 * `dashicons-lock`, which cannot be used here - the dashicon is a filled glyph
 * on a 20px grid and lands visibly heavier than a 13.5px label beside it.
 *
 * `aria-hidden`, because the word next to it already says "unlock". A screen
 * reader announcing "lock, upgrade to unlock" is the same fact twice.
 */
export default function LockIcon() {
	return (
		<svg
			className="gmt-lock"
			width="14"
			height="14"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			<rect x="4.2" y="10.5" width="15.6" height="10.3" rx="2.4" />
			<path d="M7.9 10.5V7.4a4.1 4.1 0 0 1 8.2 0v3.1" />
		</svg>
	);
}
