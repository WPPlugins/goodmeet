import React, { useEffect, useId, useRef, useState } from 'react';

import { DISC_CARD, DISC_CHEVRON, DISC_HEAD, DISC_PANEL, GROUP_SUMMARY, GROUP_TITLE } from './tokens';

/*
 * A collapsed group of fields, in Tailwind.
 *
 * The behaviour is `common/fields/MhDisclosure.js`, which shipped on the Jitsi
 * create form and is the pattern this screen is being brought onto. Only the
 * styling moved: that one draws from `create-meeting.css`, this one from the
 * house tokens. It is a separate component rather than a restyle of that one
 * because the rollout converts a platform at a time, and the two have to be
 * able to render side by side until the last form moves over.
 *
 * Not a tab strip and not a wizard, and that reasoning is worth restating
 * because it keeps getting proposed: tabs hide that anything else exists, and a
 * wizard adds steps to a job that is genuinely one step. A disclosure says both
 * things at once - here is more, you do not need it.
 *
 * @param {Object}  props
 * @param {string}  props.title     The group's name. A noun, not an instruction.
 * @param {string}  props.summary   What is inside, in the reader's words.
 * @param {boolean} [props.forceOpen] Open regardless of the user's click, for
 *                                  when the group holds a validation error.
 */
export default function Disclosure( { title, summary, forceOpen = false, children } ) {
	const [ open, setOpen ] = useState( false );
	const panelId = useId();

	/*
	 * An error inside a closed group opens it, and then leaves it open while
	 * the user fixes the field rather than snapping shut underneath them the
	 * moment the value becomes valid.
	 */
	const wasForced = useRef( false );

	useEffect( () => {
		if ( forceOpen && ! wasForced.current ) {
			wasForced.current = true;
			setOpen( true );
		}

		if ( ! forceOpen ) {
			wasForced.current = false;
		}
	}, [ forceOpen ] );

	return (
		<div className={ DISC_CARD }>
			<button
				type="button"
				className={ DISC_HEAD }
				aria-expanded={ open }
				aria-controls={ panelId }
				onClick={ () => setOpen( ( value ) => ! value ) }
			>
				{ /*
				  * Points right when closed and down when open, the one
				  * convention a reader does not have to be taught. 150ms, well
				  * inside the threshold where a transition starts reading as
				  * lag, and it stops moving entirely under reduced motion.
				  */ }
				<svg
					className={ `${ DISC_CHEVRON } ${ open ? 'gmt-rotate-90' : '' }` }
					width="16"
					height="16"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.25"
					strokeLinecap="round"
					strokeLinejoin="round"
					focusable="false"
					aria-hidden="true"
				>
					<path d="m9 18 6-6-6-6" />
				</svg>

				<span className="gmt-flex gmt-flex-col gmt-gap-0.5 gmt-min-w-0">
					<span className={ GROUP_TITLE }>{ title }</span>

					{ /*
					  * The summary names the fields inside rather than telling
					  * the reader what a disclosure is. It is the only prose in
					  * the group, and it exists so nobody has to open three
					  * panels looking for the password field.
					  */ }
					{ summary && <span className={ GROUP_SUMMARY }>{ summary }</span> }
				</span>
			</button>

			{ /*
			  * Hidden with `hidden`, never unmounted. Unmounting would drop the
			  * fields' state and, worse, drop them from the form on submit -
			  * the whole point is that closing a group changes what is on
			  * screen and nothing else.
			  *
			  * The layout class is applied only when open. `hidden` carries
			  * `display: none` from the user-agent sheet at (0,1,0), and a
			  * `gmt-flex` utility resolves to `.gmt-tw .gmt-flex` at (0,2,0)
			  * - so with the class always on, `hidden` lost and every group
			  * stood permanently open.
			  */ }
			<div className={ open ? DISC_PANEL : '' } id={ panelId } hidden={ ! open }>
				{ children }
			</div>
		</div>
	);
}
