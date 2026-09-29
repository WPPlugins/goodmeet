import React, { useEffect, useId, useRef, useState } from 'react';

/*
 * A collapsed group of fields.
 *
 * The create form put 28 fields in one flat column, every one of them at the
 * same visual weight and every one carrying a sentence of its own. Two of the
 * 28 are required. This is what lets the other 26 exist without being in the
 * way: they keep their place in the form and in the payload, and cost one click
 * instead of a scroll past 2199 pixels.
 *
 * Not a tab strip and not a wizard. Tabs hide that anything else exists; a
 * wizard adds steps to a job that is genuinely one step. A disclosure says both
 * things at once - here is more, you do not need it.
 *
 * Native <button> and a real aria-expanded, not a styled div. This has to be
 * reachable by keyboard and announce its own state, and the browser does both
 * for free once the element is right.
 */

function Chevron() {
	return (
		<svg
			className="gmt-disc__chevron"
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
	);
}

/**
 * @param {Object}      props
 * @param {string}      props.title    The group's name. A noun, not an instruction.
 * @param {string}      props.summary  What is inside, in the reader's words.
 * @param {boolean}     props.forceOpen Open regardless of the user's click, used
 *                                      when the group contains a validation
 *                                      error. Validation must never point at
 *                                      something invisible.
 * @param {React.Node}  props.children
 */
export default function MhDisclosure( { title, summary, forceOpen = false, children } ) {
	const [ open, setOpen ] = useState( false );
	const panelId = useId();

	/*
	 * An error inside a closed group opens it. Tracked in a ref as well as
	 * applied, so that once the group has been forced open it stays open while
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
		<div className={ `gmt-disc${ open ? ' is-open' : '' }` }>
			<button
				type="button"
				className="gmt-disc__head"
				aria-expanded={ open }
				aria-controls={ panelId }
				onClick={ () => setOpen( ( v ) => ! v ) }
			>
				<Chevron />

				<span className="gmt-disc__text">
					<span className="gmt-disc__title">{ title }</span>

					{ /*
					  * The summary names the fields inside rather than telling
					  * the reader what a disclosure is. It is the only line of
					  * prose in the group, and it exists so nobody has to open
					  * three panels looking for the password field.
					  */ }
					{ summary && <span className="gmt-disc__summary">{ summary }</span> }
				</span>
			</button>

			{ /*
			  * Kept in the tree and hidden with `hidden`, not unmounted.
			  * Unmounting would drop the fields' state and, worse, drop them
			  * from the form on submit - the whole point is that closing a
			  * group changes what is on screen and nothing else.
			  */ }
			<div className="gmt-disc__panel" id={ panelId } hidden={ ! open }>
				{ children }
			</div>
		</div>
	);
}
