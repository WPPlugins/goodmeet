import React, { useId } from 'react';

import { HINT, LABEL, ROW, ROW_CONTROL, ROW_CONTROL_WIDE, ROW_LABEL, ROW_MID, ROW_TOP } from './tokens';

/*
 * One labelled row, in the shape Platform Settings uses.
 *
 * Label left at its natural width, hint underneath it, control right and capped
 * at 340px. There is deliberately no second label column: a form that gives some
 * fields their own and others a shared one reads as two screens stitched
 * together, which is exactly what it looked like.
 *
 * `wide` is the one exception, and it moves the control column only - the label
 * column stays exactly where it is, so the rows still line up down the left. It
 * exists for the rich text editor, whose toolbar wrapped to a second row inside
 * 340px. Use it for a control that holds a paragraph, not for one that merely
 * happens to be tall.
 *
 * A real `<label htmlFor>`, not a `<div>` that looks like one. The
 * `gmt-form-group` markup this replaces wrapped its control in a bare
 * `<label>` with no `for`, so clicking the word did not focus the field and a
 * screen reader announced the two separately. The id is generated here and
 * handed to the control through a render prop, so a caller cannot forget it.
 *
 * @param {Object}   props
 * @param {string}   props.label    One or two words. Never a sentence.
 * @param {string}   [props.hint]   A format, a default, a consequence. Not a
 *                                  restatement of the label.
 * @param {Node}     [props.badge]  A "New" or "Pro" mark, beside the label.
 * @param {boolean}  [props.required]
 * @param {string}   [props.error]  What is missing, shown under the label once
 *                                  somebody has tried to create without it.
 * @param {boolean}  [props.group]  True when the control is a group of inputs
 *                                  rather than one - a segmented control, a set
 *                                  of radios. The label becomes a named span
 *                                  and the control points at `${id}-label`.
 * @param {boolean}  [props.top]    True when the control column is a stack (a
 *                                  select with a button and a note under it):
 *                                  the label lines up with the first control
 *                                  instead of floating at the stack's middle.
 * @param {Function|Node} props.children Called with the generated id when it is
 *                                  a function, so the control can adopt it.
 */
export default function FormRow( { label, hint, required = false, error = '', badge = null, className = '', wide = false, stack = false, group = false, top = false, children } ) {
	const id = useId();

	const Tag = group ? 'span' : 'label';
	const tagProps = group ? { id: `${ id }-label` } : { htmlFor: id };

	return (
		<div className={ `${ ROW } ${ stack ? 'gmt-flex-col gmt-items-stretch !gmt-gap-3' : ( wide || top ? ROW_TOP : ROW_MID ) } ${ className }`.trim() }>
			<div className={ stack ? `${ ROW_LABEL } !gmt-w-auto` : `${ ROW_LABEL }${ top ? ' gmt-pt-3 max-[600px]:gmt-pt-0' : '' }` }>
				{ /*
				  * The badge sits beside the label rather than out by the
				  * control, so "New" and "Pro" read as qualifying the thing they
				  * name. Out at the right they qualified whatever happened to be
				  * nearest, which on a switch row was the switch.
				  */ }
				<span className="gmt-flex gmt-items-baseline gmt-flex-wrap gmt-gap-2">
					{ /*
					  * A `<label for>` when the row holds one control, a named
					  * span when it holds a group of them.
					  *
					  * `for` can only point at a single labelable element, and a
					  * radiogroup is not one. Pointed at the group's first radio
					  * it would be worse than useless: clicking the row's label
					  * would silently change the answer. Pointed at nothing it is
					  * a dead attribute. So a group row names itself with an id
					  * instead, and the control reads it through
					  * `aria-labelledby`.
					  */ }
					<Tag { ...tagProps } className={ `${ LABEL } gmt-block gmt-m-0` }>
						{ label }

						{ /*
						  * Decoration. `required` on the control is what carries
						  * the fact, so this is hidden rather than announced as
						  * the word "asterisk" after every label.
						  */ }
						{ required && (
							<span className="gmt-text-[#B42318] gmt-ml-0.5" aria-hidden="true">*</span>
						) }
					</Tag>

					{ badge }
				</span>

				{ hint && <span className={ HINT }>{ hint }</span> }

				{ /*
				  * What is missing, under the label rather than in a bubble.
				  *
				  * The browser's own `reportValidity()` was doing this, and it is
				  * the wrong tool inside a wizard: the bubble is drawn by the
				  * browser in its own style, it disappears the moment anything
				  * else is clicked, and it cannot point at a control sitting in a
				  * panel that is still being switched in.
				  *
				  * `alert` because it appears in response to something the person
				  * just did, so it should be announced then rather than waiting.
				  */ }
				{ error && (
					<span role="alert" className="gmt-mt-1 gmt-block gmt-text-[12.5px] gmt-font-medium gmt-leading-[18px] gmt-text-[#B42318]">
						{ error }
					</span>
				) }
			</div>

			<div className={ wide || stack ? ROW_CONTROL_WIDE : ROW_CONTROL }>
				{ 'function' === typeof children ? children( id ) : children }
			</div>
		</div>
	);
}
