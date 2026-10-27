import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { ALERT, ARROW_LEFT, ARROW_RIGHT, wizardMeta } from './steps';
import { langString } from '../../../../Helpers';
import {
	RAIL_SPINE,
	RAIL_SPINE_OFF,
	RAIL_SPINE_ON,
	BTN_BACK,
	BTN_NAV,
	BTN_PRIMARY,
	PANEL_CARD,
	PILL,
	PILLS,
	PILL_ICON,
	PILL_IDLE,
	PILL_NOW,
	PILL_WARN,
	PIP_IDLE,
	PIP_NOW,
	PIP_WARN,
	RAIL_BODY,
	RAIL_BTN,
	RAIL_BTN_IDLE,
	RAIL_BTN_NOW,
	RAIL_HINT,
	RAIL_HINT_IDLE,
	RAIL_HINT_NOW,
	RAIL_HINT_WARN,
	RAIL_ITEM,
	RAIL_LIST,
	RAIL_NAME,
	RAIL_NAME_IDLE,
	RAIL_NAME_NOW,
	RAIL_TOP,
	TOPACTS,
	TOPBAR,
	WIZ_RAIL_WRAP,
	WIZ_SHELL,
	WIZ_TITLE,
	WIZ_WRAP,
} from './tokens';

/*
 * The create flow, as steps.
 *
 * This is not a restyle of `Disclosure`. A disclosure says "here is more, you
 * do not need it" about a screen you are already standing on; this says "here
 * is the order, and you can leave it whenever you like". Both are in the kit
 * because edit keeps the disclosures: you open Edit to change one field, not to
 * walk a path.
 *
 * Three rules the rail follows, and each one is a decision rather than a
 * default:
 *
 *   - No step is ever locked. Everything past Schedule has a working default,
 *     so gating step four behind step two would invent a requirement the data
 *     does not have, and the person it would punish is the one who came back to
 *     change a single option.
 *   - A tick means opened, not finished. Nothing here can be "completed", so a
 *     tick claiming otherwise would be the interface guessing.
 *   - There is no progress meter. A bar measuring six steps would call a
 *     perfectly finished meeting one third done.
 *
 * Panels are hidden, never unmounted. Unmounting would drop their fields from
 * the submitted form, which is the whole reason a closed group is still part of
 * the payload.
 *
 * @param {Object}   props
 * @param {Array}    props.steps       `[ { key, content, warn, warnHint } ]`. An
 *                                     entry with no content is dropped, which is
 *                                     how Teams gets four steps and Jitsi six.
 * @param {Function} props.onSubmit    Called once the form has nothing invalid.
 * @param {Function} [props.onInvalid] Called with the offending control when it
 *                                     does, so the form can say what is missing.
 * @param {boolean}  props.isSaving
 * @param {string}   props.action      The primary's label.
 * @param {JSX.Element} [props.actionIcon] A mark for the primary, or nothing.
 *                                     Create passes a plus, because pressing it
 *                                     adds a meeting that did not exist. Edit
 *                                     passes nothing: a plus on "Update meeting"
 *                                     says the button makes another one, which
 *                                     is the single most expensive thing a
 *                                     wrong icon can say on a form that already
 *                                     has a record behind it.
 * @param {string}   props.savingLabel
 * @param {Object}   [props.blocked]   Truthy when the meeting cannot be created
 *                                     at all yet - today, a platform with no
 *                                     account. The primary does not change; it
 *                                     stops sending, and takes you to the step
 *                                     carrying the warning instead.
 * @param {string}   [props.title]     The page's heading, which renders in the
 *                                     top bar beside the actions rather than
 *                                     on a line of its own above them.
 */
export default function Wizard( {
	steps = [],
	onSubmit,
	onInvalid,
	isSaving,
	action,
	actionIcon = null,
	savingLabel,
	title,
	blocked = null,
} ) {
	const shown = useMemo( () => steps.filter( ( step ) => !! step.content ), [ steps ] );
	const labels = wizardMeta();

	const [ current, setCurrent ] = useState( 0 );

	const formRef = useRef( null );
	const shellRef = useRef( null );
	const railRef = useRef( null );

	/*
	 * Where the rail's column is, handed to the fixed card inside it.
	 *
	 * Above 1280px the rail card is `position: fixed` so that it stays put for
	 * the whole page rather than only for as long as the panel beside it lasts
	 * - see the note in create-meeting.css. A fixed element is out of the grid,
	 * so it cannot get its left edge or its width from the column any more, and
	 * both of those move: the window resizes, and wp-admin's menu collapses from
	 * 160px to 36px under it without the window changing at all.
	 *
	 * So the wrapper stays in the grid as the measuring stick and hands its own
	 * box to CSS.
	 *
	 * What gets observed is `#wpcontent`, and that is the part worth writing
	 * down. A ResizeObserver reports size, never position, and neither the
	 * wrapper nor the grid around it changes size when the admin menu collapses
	 * - the grid is pinned by the wizard's own max-width, so it keeps its 1014px
	 * and simply moves 124px left. Observing either of them fired nothing, the
	 * rail stayed where it was, and it ended up 106px on top of the panel.
	 * Measured. `#wpcontent` is the element whose width actually changes with
	 * the menu, so it is the one that reports.
	 */
	useEffect( () => {
		const wrap = railRef.current;

		if ( ! wrap || 'undefined' === typeof window.ResizeObserver ) {
			return undefined;
		}

		const sync = () => {
			const box = wrap.getBoundingClientRect();

			/* Nothing to publish while the rail is hidden below 1280px, and a
			   zero would pin the card to the window's left edge. */
			if ( ! box.width ) {
				return;
			}

			wrap.style.setProperty( '--gmt-rail-left', `${ Math.round( box.left ) }px` );
			wrap.style.setProperty( '--gmt-rail-w', `${ Math.round( box.width ) }px` );

			/*
			 * Where the column actually is right now, which is what stops a
			 * fixed card from floating.
			 *
			 * The wrapper stays in the grid, so its `top` is already the answer:
			 * it falls as the page grows above it - an admin notice appearing is
			 * the common case - and rises as you scroll. Publishing it and
			 * letting CSS take the larger of it and the toolbar's offset gives
			 * sticky's behaviour on the way down and fixed's at the bottom.
			 *
			 * Without it the card sat at a constant 112px from the window top,
			 * so on a page carrying a notice it started *above* the toolbar and
			 * the toolbar painted over it - the rail's first two steps hidden
			 * behind the page title, before a single scroll.
			 */
			wrap.style.setProperty( '--gmt-rail-top', `${ Math.round( box.top ) }px` );

			/*
			 * The floor, measured rather than assumed.
			 *
			 * CSS takes the larger of this and the position above. It used to be
			 * a constant - the admin bar plus the toolbar's height - which is
			 * only the right floor once the toolbar has actually pinned itself
			 * there. At the top of the page the toolbar sits 128px lower, so a
			 * constant floor is an invitation to overlap it.
			 *
			 * Reading the toolbar in the same pass means the two can never
			 * disagree: whatever the layout is doing, the rail is placed against
			 * where the toolbar is now, not where it will eventually be.
			 */
			const bar = shellRef.current && shellRef.current.querySelector( '.gmt-wiz-bar' );

			if ( bar ) {
				wrap.style.setProperty( '--gmt-rail-floor', `${ Math.round( bar.getBoundingClientRect().bottom ) + 12 }px` );
			}
		};

		/* Throttled to one read per frame. Scroll fires far more often than the
		   screen repaints, and this reads layout. */
		let queued = false;

		const onScroll = () => {
			if ( queued ) {
				return;
			}

			queued = true;

			window.requestAnimationFrame( () => {
				queued = false;
				sync();
			} );
		};

		sync();

		const observer = new window.ResizeObserver( sync );

		/* The admin content column, whose width is what the menu changes.
		   The grid around the rail is not it - see the note above. */
		const watched = document.getElementById( 'wpcontent' ) || wrap.parentElement;

		if ( watched ) {
			observer.observe( watched );
		}

		/*
		 * And anything at all changing in the admin body, throttled to one read
		 * per frame.
		 *
		 * A stale `--gmt-rail-top` is not a small error: the CSS floor under it
		 * is the toolbar's *pinned* offset, so the moment the published value is
		 * behind the layout the card drops to that floor - which at the top of
		 * the page is 128px above where the toolbar actually is, and the card
		 * lands behind the page title.
		 *
		 * The resize observer above cannot catch every way that happens. It
		 * reports size, and plenty of things move this column without resizing
		 * anything it watches: a notice injected by another plugin, a webfont
		 * swapping, an image settling above the form. Each one is a DOM change,
		 * so that is what gets watched instead - and since the callback is the
		 * same rAF-gated one the scroll handler uses, a burst of mutations still
		 * costs a single measurement.
		 */
		const mutations = new window.MutationObserver( onScroll );
		const body = document.getElementById( 'wpbody-content' ) || document.body;

		mutations.observe( body, { childList: true, subtree: true, characterData: true } );

		/*
		 * Two frames after mount, for the layout that has not finished settling
		 * when the effect first runs. The first read happens before wp-admin has
		 * necessarily placed everything above the form.
		 */
		const first = window.requestAnimationFrame( () => {
			sync();
			window.requestAnimationFrame( sync );
		} );

		window.addEventListener( 'resize', sync );
		window.addEventListener( 'scroll', onScroll, { passive: true } );
		window.addEventListener( 'load', sync );

		return () => {
			observer.disconnect();
			mutations.disconnect();
			window.cancelAnimationFrame( first );
			window.removeEventListener( 'resize', sync );
			window.removeEventListener( 'scroll', onScroll );
			window.removeEventListener( 'load', sync );
		};
	}, [] );

	/*
	 * The page's own ground colour, handed to the sticky toolbar.
	 *
	 * The toolbar has to be opaque or the cards would scroll through it rather
	 * than under it, and the colour it needs is whatever the page behind it is.
	 * That colour is not in any stylesheet this plugin ships: every element from
	 * the wizard up to `#wpwrap` is transparent, and `#wpwrap` gets its ground
	 * from the admin colour scheme the user picked. A hardcoded #F0FAF3 is right
	 * for the default scheme and paints a pale blue band across Midnight.
	 *
	 * So it is read rather than declared: walk up until something is actually
	 * painted, and hand that back to CSS as a variable. The walk rather than a
	 * direct `#wpwrap` lookup, because what paints the ground is a fact about
	 * this page, not a promise wp-admin makes.
	 */
	useEffect( () => {
		const shell = shellRef.current;

		if ( ! shell ) {
			return;
		}

		let node = shell.parentElement;

		while ( node && node !== document.documentElement ) {
			const ground = window.getComputedStyle( node ).backgroundColor;

			/* Anything with alpha above zero is painting. `rgba(0, 0, 0, 0)` is
			   what a transparent element reports in every browser here. */
			if ( ground && 'rgba(0, 0, 0, 0)' !== ground && 'transparent' !== ground ) {
				shell.style.setProperty( '--gmt-wiz-bg', ground );
				return;
			}

			node = node.parentElement;
		}
	}, [] );

	const index = Math.min( current, Math.max( shown.length - 1, 0 ) );

	const go = useCallback( ( target ) => {
		const next = Math.max( 0, Math.min( shown.length - 1, target ) );
		setCurrent( next );

		/*
		 * Only when the top of the wizard is not already on screen.
		 *
		 * This used to run on every step change, so clicking a step you could
		 * see slid the page a few pixels under you for no reason you asked for.
		 * The page was already at the top; the scroll had nowhere to go and
		 * arrived as a twitch rather than as a movement, which is the worst
		 * length for a motion to be.
		 *
		 * The case it was written for is real and stays covered: you are deep in
		 * a long step, you press Next, and without this you land halfway down
		 * the new one. Whether the wizard's top edge is above the viewport is
		 * exactly the difference between those two, so that is the condition.
		 * Anyone who wants to be somewhere else can scroll.
		 */
		const shell = shellRef.current;

		if ( shell && shell.getBoundingClientRect().top < 0 ) {
			shell.scrollIntoView( { behavior: 'smooth', block: 'start' } );
		}
	}, [ shown ] );

	/*
	 * Pressing Create with something missing takes you to it.
	 *
	 * The form is `noValidate` and checked by hand, because the browser's own
	 * pass cannot work here: an invalid control inside a hidden panel is not
	 * focusable, and Chrome answers that by refusing to submit and logging "An
	 * invalid form control is not focusable" with nothing at all on screen.
	 *
	 * `reportValidity()` was the first answer and it was the wrong one too. Its
	 * bubble is drawn by the browser in the browser's style, it vanishes on the
	 * next click, and it cannot point at a control in a panel that is still
	 * being switched in. So the step opens, the field takes focus, and
	 * `onInvalid` lets the form put the reason under the label where it stays.
	 *
	 * Nothing is disabled to prevent this. A greyed-out Create tells you
	 * nothing about what is missing or where it lives; pressing it and being
	 * taken there tells you both.
	 */
	const handleSubmit = ( event ) => {
		/*
		 * Blocked is handled the same way a missing required field is: the press
		 * takes you to the problem.
		 *
		 * The primary used to become "Connect <Platform>" while a platform had no
		 * account. That did stop the doomed request, and it read badly - the one
		 * button on the screen changed its identity based on state, so the thing
		 * you came to press was replaced by the name of a vendor. A primary should
		 * be the same promise every time you look at it.
		 *
		 * So the button is Create meeting always, and pressing it while blocked
		 * opens the step carrying the warning and focuses the fix sitting in it.
		 * Nothing is sent - the request would be built, sent and refused - and
		 * nothing is greyed out, because a dead button says neither what is wrong
		 * nor where to go.
		 */
		if ( blocked ) {
			event.preventDefault();

			const at = shown.findIndex( ( step ) => step.warn );

			go( at > -1 ? at : 0 );

			/* After the panel has been switched in, or the link is not yet
			   focusable and the call is silently dropped. */
			window.requestAnimationFrame( () => {
				const fix = formRef.current && formRef.current.querySelector( '[data-blocked-fix]' );

				if ( fix ) {
					fix.focus();
				}
			} );

			return;
		}

		const form = formRef.current;
		const bad = form ? form.querySelector( ':invalid' ) : null;

		if ( bad ) {
			event.preventDefault();

			if ( onInvalid ) {
				onInvalid( bad );
			}

			const panel = bad.closest( '[data-step-panel]' );

			if ( panel ) {
				go( Number( panel.getAttribute( 'data-step-panel' ) ) );
			}

			/* After the panel has been switched in, or the field is not yet
			   focusable and the call is silently dropped. */
			window.requestAnimationFrame( () => bad.focus() );

			return;
		}

		onSubmit( event );
	};

	/* Jump by step key rather than by number, so a caller never has to know
	   which steps this platform ended up with. */
	const jump = useCallback( ( key ) => {
		const at = shown.findIndex( ( step ) => step.key === key );

		if ( at > -1 ) {
			go( at );
		}
	}, [ shown, go ] );

	const isLast = index === shown.length - 1;

	/*
	 * The step's own icon, whichever state it is in.
	 *
	 * Only two things change it: standing on the step fills the disc, and a
	 * warning replaces the icon, because "no account connected" is a more urgent
	 * fact about a step than what the step contains. There is no tick and no
	 * number - see the note over PIP_BASE for why neither was telling the truth.
	 */
	const marker = ( step, at ) => {
		if ( step.warn && at !== index ) {
			return { pip: PIP_WARN, body: ALERT };
		}

		return {
			pip: at === index ? PIP_NOW : PIP_IDLE,
			body: labels[ step.key ].glyph,
		};
	};

	/*
	 * Where the optional steps start, so the word can be said once above them
	 * instead of stamped on each of their rows.
	 *
	 * -1 when a platform has no optional steps at all, which is a real case:
	 * Teams ships four steps and Jitsi six, and the rail is built from whatever
	 * that platform ended up with rather than from a fixed list.
	 */

	return (
		<form ref={ formRef } onSubmit={ handleSubmit } noValidate>
			<div ref={ shellRef } className={ WIZ_WRAP }>

				{ /*
				  * The bar spans both columns.
				  *
				  * It lived inside the right column, where it pushed the first card
				  * 56px below the rail beside it - measured - so the two columns could
				  * never start on the same line and the screen read as two things that
				  * had been placed separately. Above the grid it is what it always was:
				  * a toolbar for the page, not a header for one column.
				  *
				  * It carries the page's title as well, on the left. The title
				  * had a line to itself directly above, which left the buttons
				  * with a 44px band of empty page to their left and put the
				  * two loudest controls on the screen at the far end of it.
				  * Together they are a header: the name of the screen, then
				  * what you can do on it, then one line under both.
				  */ }
				<div className={ TOPBAR }>

					{ title && (
						<h2 className={ `gmt-cm-title ${ WIZ_TITLE }` }>{ title }</h2>
					) }

					<div className={ TOPACTS }>
						{ /* Absent on the first step rather than greyed out
						     there. A disabled control that can never do
						     anything on the screen it appears on is worse than
						     one that is not there. */ }
						{ index > 0 && (
							<button type="button" className={ BTN_BACK } onClick={ () => go( index - 1 ) }>
								{ ARROW_LEFT }
								{ langString( 'wiz_back' ) }
							</button>
						) }

						{ /* Nothing forward of Review, so nothing is drawn
						     there. A "Finish" would be a second control for
						     the action already sitting beside it. */ }
						{ ! isLast && (
							<button type="button" className={ BTN_NAV } onClick={ () => go( index + 1 ) }>
								{ langString( 'wiz_next' ) }
								{ ARROW_RIGHT }
							</button>
						) }

						{ /*
						  * Blocked means the primary becomes the unblocking.
						  *
						  * A platform with no account connected cannot create
						  * anything: the request is built, sent, and refused. So the
						  * screen used to let somebody fill in the whole form and
						  * learn that from an API error at the end, having thrown
						  * the work away - which is the one outcome a wizard exists
						  * to prevent.
						  *
						  * Disabling Create was the other option and it is worse. A
						  * dead button is a control that cannot act still dressed as
						  * one, and it answers none of "why" or "what now". Handing
						  * the slot to the action that does work answers both, and
						  * leaves exactly one primary on the screen.
						  *
						  * Next stays either way. Reading the rest of the form is
						  * never the thing worth preventing, and step one still has
						  * the picker if the answer is simply a different platform.
						  */ }
						<button type="submit" className={ BTN_PRIMARY } disabled={ isSaving }>
							{ isSaving && (
								<svg
									className="gmt-animate-spin gmt-flex-none"
									width="16"
									height="16"
									viewBox="0 0 24 24"
									fill="none"
									focusable="false"
									aria-hidden="true"
								>
									<circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.3" />
									<path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
								</svg>
							) }

							{ ! isSaving && actionIcon }

							{ isSaving ? savingLabel : action }
						</button>
					</div>
				</div>

				{ /* The same list, for the widths where 236px of rail has
				     stopped earning it. Descriptions dropped: they are what
				     makes the rail worth its width, and the first thing that
				     has to go when it turns horizontal. */ }
				<nav className={ PILLS } aria-label={ langString( 'wiz_rail_label' ) }>
					{ shown.map( ( step, at ) => {
						const now = at === index;
						const warned = step.warn && ! now;

						return (
							<button
								key={ step.key }
								type="button"
								onClick={ () => go( at ) }
								aria-current={ now ? 'step' : undefined }
								className={ `${ PILL } ${ now ? PILL_NOW : ( warned ? PILL_WARN : PILL_IDLE ) }` }
							>
								{ /* The icon sits at the pill's own colour rather
								     than in a grey disc of its own. A disc around
								     an icon inside a pill is three nested shapes
								     drawing one item. */ }
								<span aria-hidden="true" className={ PILL_ICON }>
									{ warned ? ALERT : labels[ step.key ].glyph }
								</span>
								{ labels[ step.key ].name }
							</button>
						);
					} ) }
				</nav>

				<div className={ WIZ_SHELL }>

				{ /* ------------------------------------------------------ rail -- */ }

				<div ref={ railRef } className={ WIZ_RAIL_WRAP }>
					<div className={ PANEL_CARD }>
						{ /*
						  * No eyebrow over the list. It said "Setup", and this
						  * is not one: there is nothing here to configure and
						  * nothing to finish. It is a meeting shown in the parts
						  * it is made of, and five named parts under one another
						  * say that without a word on top of them. The word
						  * survives as the nav's accessible name, where a screen
						  * reader still needs to be told what the list is.
						  */ }
						<ol className={ RAIL_LIST } aria-label={ langString( 'wiz_rail_label' ) }>
							{ shown.map( ( step, at ) => {
								const label = labels[ step.key ];
								const now = at === index;
								const { pip, body } = marker( step, at );

								return (
									<React.Fragment key={ step.key }>
										<li className={ RAIL_ITEM }>
											<button
												type="button"
												onClick={ () => go( at ) }
												aria-current={ now ? 'step' : undefined }
												className={ `${ RAIL_BTN } ${ now ? RAIL_BTN_NOW : RAIL_BTN_IDLE }` }
											>
												{ /* No segment under the last row, where a line would run
												     out of the list and point at nothing. */ }
												{ at < shown.length - 1 && (
													<span
														aria-hidden="true"
														className={ `${ RAIL_SPINE } ${ at < index ? RAIL_SPINE_ON : RAIL_SPINE_OFF }` }
													/>
												) }

												<span aria-hidden="true" className={ pip }>{ body }</span>

												<span className={ RAIL_BODY }>
													<span className={ RAIL_TOP }>
														<span className={ `${ RAIL_NAME } ${ now ? RAIL_NAME_NOW : RAIL_NAME_IDLE }` }>
															{ label.name }
														</span>

														{ /* The word is above the group now, so a
														     screen reader gets it here instead, where
														     it is still attached to the step it is
														     true of. */ }
														{ label.optional && (
															<span className="screen-reader-text">
																{ langString( 'wiz_optional' ) }
															</span>
														) }
													</span>

													<span
														className={ `${ RAIL_HINT } ${ step.warn ? RAIL_HINT_WARN : ( now ? RAIL_HINT_NOW : RAIL_HINT_IDLE ) }` }
													>
														{ step.warn ? step.warnHint : label.hint }
													</span>
												</span>
											</button>
										</li>
									</React.Fragment>
								);
							} ) }
						</ol>
					</div>
				</div>

				{ /* ------------------------------------------------------ panel -- */ }

				<div className="gmt-min-w-0">



					{ shown.map( ( step, at ) => (
						<div
							key={ step.key }
							data-step-panel={ at }
							hidden={ at !== index }
							/*
							 * The layout class goes on only while the panel is
							 * open, and that is not a style choice. `hidden`
							 * carries `display: none` from the user agent sheet
							 * at (0,1,0), and any utility here resolves to
							 * `.gmt-tw .gmt-*` at (0,2,0) and beats it, so a
							 * class left on permanently holds every panel open.
							 */
							className={ at === index ? 'gmt-flex gmt-flex-col' : '' }
						>
							{ /*
							  * A step whose content is a function is handed the
							  * navigator. Only Review needs it, for the Change
							  * link beside each group, and passing it down this
							  * way keeps the wizard's index out of the platform
							  * files entirely.
							  */ }
							{ typeof step.content === 'function'
								? step.content( { jump } )
								: step.content }
						</div>
					) ) }
				</div>
				</div>
			</div>
		</form>
	);
}
