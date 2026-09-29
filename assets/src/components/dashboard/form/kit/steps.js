import React from 'react';

import { langString } from '../../../../Helpers';

/*
 * The five steps of the create flow, and what each one decides.
 *
 * There is no Review step. It was here, and it was a step that existed to
 * justify itself: with nothing mandatory past the name there is nothing to
 * check, and a screen that reads back four defaults nobody set is a page of
 * confirmation for a decision that was never made. Create says what it will
 * make in the bar above the panel, on every step, which is the same fact
 * without the extra screen.
 *
 * Every name is a part of the meeting: Basics, Schedule, Access, In meeting,
 * Page. None of them is Options, Advanced, Settings or Details, because those
 * name nothing and are where fields go to hide. The rail carries the short
 * noun; the card at the top of each panel carries the question in the reader's
 * own words.
 *
 * `optional` is load bearing. Only Basics and Schedule change what gets
 * created if you leave them alone: every field in the other three arrives with
 * a working default from Platform Settings, so a meeting made from Basics
 * alone is finished rather than half done. Without the word, the safe reading
 * of a six step rail is "fill in all six", which is how a thirty second job
 * turns into a five minute one. The rail no longer prints it on each of those
 * rows; it reads the flag to find where the group starts and says the word once
 * above it.
 *
 * The hint under each name exists for the same reason the rail is 236px wide.
 * Five abstract nouns down a column leave people opening each one to find out
 * which holds the thing they came for.
 *
 * Every step carries a glyph, and the rail draws it in every state rather than
 * only while you are standing on the step. A calendar for Schedule and a
 * padlock for Access are recognised instead of recalled, and they are the only
 * thing in the rail that can say what a step is about before you open it. They
 * replaced a number-then-tick sequence that changed shape under the reader and
 * claimed a completeness nothing here has.
 */

const glyph = ( body ) => (
	<svg
		width="14"
		height="14"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.25"
		strokeLinecap="round"
		strokeLinejoin="round"
		focusable="false"
		aria-hidden="true"
	>
		{ body }
	</svg>
);

export const GLYPH = {
	/*
	 * A tag, not a pencil.
	 *
	 * A pencil is the universal glyph for "edit this", and this step is not an
	 * edit - it is where the meeting gets its name and its platform, on a screen
	 * where nothing exists to edit yet. A tag says naming, which is what the
	 * first and only required field on the step does.
	 */
	basics: glyph(
		<>
			<path d="M3 3h7l11 11-7 7L3 10V3Z" />
			<circle cx="7.2" cy="7.2" r="1.4" />
		</>
	),
	/*
	 * Two figures, not a padlock and not a camera.
	 *
	 * The step holds the door and the room, and it was drawn with one or the
	 * other - each of which names half of it. What both halves have in common
	 * is who they are about: a passcode, a sign-up rule, a mute default and a
	 * recording setting are all decisions about the people in the meeting.
	 */
	people: glyph(
		<>
			<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
			<circle cx="9" cy="7" r="4" />
			<path d="M22 21v-2a4 4 0 0 0-3-3.87" />
			<path d="M16 3.13a4 4 0 0 1 0 7.75" />
		</>
	),
	schedule: glyph(
		<>
			<rect x="3" y="4" width="18" height="17" rx="2" />
			<path d="M16 2v4M8 2v4M3 10h18" />
		</>
	),
	access: glyph(
		<>
			<rect x="3" y="11" width="18" height="11" rx="2" />
			<path d="M7 11V7a5 5 0 0 1 10 0v4" />
		</>
	),
	inmeeting: glyph(
		<>
			<path d="m22 8-6 4 6 4V8Z" />
			<rect x="2" y="6" width="14" height="12" rx="2" />
		</>
	),
	page: glyph(
		<>
			<rect x="3" y="3" width="18" height="18" rx="2" />
			<path d="M3 9h18M9 21V9" />
		</>
	),
};

export const ALERT = (
	<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
		<path d="M12 9v4" />
		<path d="M12 17h.01" />
		<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
	</svg>
);

/*
 * The mark for "this one is chosen".
 *
 * A tick rather than a dot or a heavier border, because selection has to survive
 * being the only thing a reader is looking for. WCAG 1.4.1 is the floor here:
 * colour on its own cannot carry a state, and a chip that differs from its
 * neighbours only by a pale tint fails that whether or not the tint passes a
 * contrast check on its own text.
 */
export const CHECK = (
	<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
		<path d="m20 6-11 11-5-5" />
	</svg>
);

export const PLUS = (
	<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" focusable="false" aria-hidden="true">
		<path d="M12 5v14M5 12h14" />
	</svg>
);

export const ARROW_LEFT = (
	<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
		<path d="M19 12H5m0 0 6-6m-6 6 6 6" />
	</svg>
);

export const ARROW_RIGHT = (
	<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
		<path d="M5 12h14m0 0-6-6m6 6-6 6" />
	</svg>
);

/*
 * Read at render rather than at module load, because `langString` resolves
 * against a global the admin bootstrap puts in place, and a module evaluated
 * before that would freeze the English fallbacks into every locale.
 */
/*
 * The same groups, as the wizard walks them.
 *
 * Five groups, three steps.
 *
 * Basics and Schedule are one step, because they were never two decisions -
 * they are the two things everybody fills in, and splitting them put a Next
 * button between "what is this meeting" and "when is it", which is one thought.
 *
 * Access and In meeting are one step for a different reason, and it is where
 * the data goes rather than how it reads. A passcode, a host, a sign-up rule, a
 * camera default and a recording setting are all sent to Zoom or Jitsi or
 * Webex. Everything in Page - the description, the thumbnail, the layout - is
 * kept by WordPress and never leaves the site. That is the real seam in this
 * form, and once it is the step boundary the rail reads as: what the meeting
 * is, how the meeting runs, and what the site shows about it.
 *
 * Measured before merging anything, panel heights at 1440: Basics and Schedule
 * are the two shortest steps on every platform (323 and 325 on Jitsi, 439 and
 * 425 on Zoom), so joining them costs one scroll on the tallest platform and
 * nothing on the rest. The other candidate merge was Access into In meeting,
 * which on Jitsi would have built a 1478px panel out of two groups that were
 * readable apart - the arithmetic is what decided it, not the taxonomy.
 *
 * Three is the floor. All three pairings of the last three groups were measured
 * before choosing, worst panel on any platform: Access with In meeting 1506px,
 * Access with Page 1303px, In meeting with Page 1980px. The middle one is
 * shortest and was still rejected - Access is the door and Page is the shop
 * window, and pairing them would put two axes in one step to save 200px.
 *
 * The 1506 is Jitsi, and it is less than it looks: that platform's In meeting
 * step already shipped at 1263px on its own, and its Access group is two rows.
 * The merge adds a short card to a step that was already the long one rather
 * than fusing two large ones.
 *
 * Edit keeps all five, and should: it opens as a list of closed disclosures,
 * where finer grain is how you find the one field you came to change. A wizard
 * pays for a group with a click, a disclosure list pays nothing.
 */
export function wizardMeta() {
	const meta = stepMeta();

	return {
		...meta,

		/*
		 * Its own key rather than a rename of `access`, because Google Meet
		 * still uses that one. It has no In meeting group at all, so there is
		 * nothing to merge there and its second step is the Access step,
		 * unchanged and correctly named.
		 *
		 * The camera, not the padlock. A padlock over a step that is half
		 * camera settings would name the smaller half.
		 */
		people: {
			name: langString( 'wiz_step_people' ),
			hint: langString( 'wiz_step_people_hint' ),
			glyph: GLYPH.people,
			optional: true,
		},
	};
}

export function stepMeta() {
	return {
		/*
		 * Naming the thing is the act of creating it, so it opens the flow.
		 *
		 * The name used to sit on Schedule, which meant the one required field on
		 * the screen was one step in, the summary line read "Untitled" on arrival,
		 * and pressing Create from step one always bounced you back here. It also
		 * left step one holding a single decision above a lot of empty space.
		 *
		 * With the name here the step is no longer about the platform alone, so it
		 * is not called Platform any more. Schedule is purely when it happens.
		 */
		basics: {
			name: langString( 'wiz_step_basics' ),
			hint: langString( 'wiz_step_basics_hint' ),
			glyph: GLYPH.basics,
		},
		schedule: {
			name: langString( 'wiz_step_schedule' ),
			hint: langString( 'wiz_step_schedule_hint' ),
			glyph: GLYPH.schedule,
		},
		access: {
			name: langString( 'wiz_step_access' ),
			hint: langString( 'wiz_step_access_hint' ),
			glyph: GLYPH.access,
			optional: true,
		},
		inmeeting: {
			name: langString( 'wiz_step_inmeeting' ),
			hint: langString( 'wiz_step_inmeeting_hint' ),
			glyph: GLYPH.inmeeting,
			optional: true,
		},
		page: {
			name: langString( 'wiz_step_page' ),
			hint: langString( 'wiz_step_page_hint' ),
			glyph: GLYPH.page,
			optional: true,
		},
	};
}
