import React from 'react';

import { NEST, ROWS } from './tokens';

/*
 * A group of rows that only exists while a control above it is on.
 *
 * The plugin's one nesting pattern. Use it for every group that appears in
 * answer to a switch or a select, whether that group is ten rows of recurrence
 * rules or the single "Lock after" row that follows "Lock the meeting". The
 * look is in `NEST`; what belongs here is the rule about when to reach for it.
 *
 * Two rules, and both have been broken in this form before:
 *
 * 1. The group goes directly under the control it answers to, with nothing
 *    between them. Webex once put "Approve sign-ups automatically" three rows
 *    below the switch that governs it, with two unrelated rows in between, so
 *    it read as belonging to the wrong switch.
 *
 * 2. If it is conditional on a control, it is nested. A follow-up row left
 *    unwrapped looks exactly like a row that is always there, which is a
 *    promise the form cannot keep the moment the switch goes off and the row
 *    vanishes.
 *
 * Rendered by the caller only when its condition holds, rather than hidden the
 * way a disclosure panel is. That is the right call here and the wrong one
 * there, and the difference is what the payload expects: a closed disclosure
 * still submits its fields, which is why it stays mounted, whereas a recurrence
 * rule for a meeting that does not recur has nothing to submit. The forms
 * already worked this way before the wizard, and the conditions are unchanged.
 *
 * There is no title. See the note above `NEST`: the control above the group
 * already names it.
 *
 * @param {Object}    props
 * @param {JSX.Element} props.children The rows this control opened.
 */
export default function Branch( { children } ) {
	return (
		<div className={ NEST }>
			<div className={ ROWS }>
				{ children }
			</div>
		</div>
	);
}
