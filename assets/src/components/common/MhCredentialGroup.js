import React, { useState } from 'react';
import { langString } from '../../Helpers';
import MhHint from './MhHint';
import MhSetupGuide from './MhSetupGuide';
import '../../scss/settings/settings-list.scss';

/*
 * A set of credentials, and whether they are working.
 *
 * Every Connect tab was the same shape: a heading, two sentences pointing at a
 * developer portal and a tutorial video, then three or five password fields,
 * repeated twice - 93 words and five sentences on Zoom, and after all of it the
 * screen looked exactly the same whether you had connected an account a year
 * ago or had never opened it. The only way to find out was to look at the
 * orange banner at the top of the page.
 *
 * So the state comes first and the form comes second. Connected collapses to
 * one line you can read in a glance; not connected opens the fields, because
 * that is the one thing you came to do. The two sentences become one link,
 * placed at the end where somebody stuck actually looks for it.
 */

/*
 * The head is a button when it is the thing you press to open the set, and a
 * plain row when it is not. Same children either way, so the two never drift.
 */
function Head( { as, onClick, open, collapsible, children } ) {
	if ( 'button' === as ) {
		return (
			<button
				type="button"
				className="gmt-cred__head is-toggle"
				onClick={ onClick }
				aria-expanded={ open }
			>
				{ children }
			</button>
		);
	}

	return <div className={ `gmt-cred__head${ collapsible ? ' is-toggle' : '' }` }>{ children }</div>;
}

function ChevronGlyph() {
	return (
		<svg className="gmt-cred__chev" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
			<path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

function TickGlyph() {
	return (
		<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
			<circle cx="8" cy="8" r="7" />
			<path
				d="M4.9 8.15 7 10.2l4-4.4"
				stroke="#fff"
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>
		</svg>
	);
}

function ArrowGlyph() {
	return (
		<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
			<path
				d="M6 10.1 10.4 5.7M6.7 5.5h3.9v3.9"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

/*
 * Shown while the keys are in the air. An async control that does not say it is
 * working reads as a dead button, and gets pressed twice.
 */
function Spinner() {
	return (
		<svg
			className="gmt-animate-spin motion-reduce:gmt-animate-none"
			width="15"
			height="15"
			viewBox="0 0 16 16"
			fill="none"
			aria-hidden="true"
			focusable="false"
		>
			<circle cx="8" cy="8" r="6.4" stroke="currentColor" strokeWidth="2" opacity="0.3" />
			<path d="M14.4 8A6.4 6.4 0 0 0 8 1.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
		</svg>
	);
}

/**
 * @param {Object}  props
 * @param {string}  props.title     What this set of keys is for.
 * @param {boolean} props.connected Whether these credentials are saved and in use.
 * @param {string}  props.helpUrl   Where the keys come from.
 * @param {Node}    props.children  The fields.
 * @param {Object}  props.action    Optional. The one way out to the site where
 *                                   these keys are made: { label, href }.
 * @param {Object}  props.commit    The act this set exists for, in the card's
 *                                   footer: { label, busy, busyLabel, disabled,
 *                                   onClick }. With `onClick` the control acts
 *                                   rather than submitting - for the platforms
 *                                   whose connection is an authorise redirect
 *                                   rather than a save.
 *                                   Connecting is not saving a change: it either
 *                                   works or it does not, and it says which.
 *                                   The card renders the control itself so all
 *                                   five platforms cannot drift into five
 *                                   different-looking buttons.
 * @param {Node}    props.secondary A lesser control for the footer's left end,
 *                                   e.g. renewing a token that already exists.
 * @param {string}  props.summary   One line saying what this set gets you, on
 *                                   the head. An optional set that says only its
 *                                   own name is a row nobody has a reason to
 *                                   open.
 * @param {Object}  props.guide     Optional. The sequence behind the disclosure
 *                                   between the way out and the form:
 *                                   { label, steps, links }. Shown only while
 *                                   this set is not connected - once the keys
 *                                   are in, the steps are answered.
 * @param {Node}    props.extra     Optional. Shown above the fields when open.
 * @param {Node}    props.notice    Optional. A problem with what has been typed,
 *                                   shown above the fields it concerns.
 * @param {string}  props.storageKey Stable id for this set, used to remember
 *                                   whether its steps were left open.
 * @param {string}  props.requirement 'required' or 'optional'. Marks the set,
 *                                   and an optional one starts collapsed.
 * @param {string}  props.requirementHint Why it is required, or what skipping
 *                                   the optional one actually costs.
 */
const MhCredentialGroup = ( { title, connected, helpUrl, children, extra, notice, requirement, requirementHint, action, guide, summary, commit, secondary, storageKey } ) => {
	const optional = 'optional' === requirement;

	/* A set folds away when it is done, or when it was never required. */
	const collapsible = connected || optional;

	/*
	 * Open when there is work to do, shut when there is not - and an optional
	 * set is never work to do until somebody says so, so it starts shut even
	 * with empty fields. Two open forms of password boxes on one screen is
	 * exactly what made it impossible to tell which one you actually needed.
	 *
	 * After that it is the reader's choice, which is why this is state and not
	 * a derived value.
	 */
	const [ open, setOpen ] = useState( ! connected && ! optional );

	/*
	 * The steps stay after connecting.
	 *
	 * They used to disappear the moment the set worked, on the reasoning that a
	 * finished job needs no instructions. That reads the screen as a one-time
	 * wizard, which it is not: keys get rotated, an app gets rebuilt, somebody
	 * comes back a year later to change a scope. Whoever opens a connected card
	 * is doing exactly the thing the steps describe, and by then they have
	 * certainly forgotten where any of it lives.
	 *
	 * Shut by default and remembered per set, so it costs a connected reader
	 * nothing but one line.
	 */
	const showGuide = !! ( open && guide );

	/*
	 * Built once, placed in one of two spots: on the guide strip's right end
	 * when there are steps to sit beside, and in a band of its own when there
	 * are not. Same control either way, so the two can never drift apart.
	 */
	/*
	 * Only before the set works. "Create an app" is a first-run instruction and
	 * saying it to somebody who plainly has one is nonsense - step one inside
	 * the guide still carries an Open link to the same place, which is the
	 * wording that stays true either way.
	 */
	const outLink = action && ! connected ? (
		<a
			className="gmt-cred__out"
			href={ action.href }
			target="_blank"
			rel="noreferrer noopener"
		>
			{ action.label }
			<ArrowGlyph />
		</a>
	) : null;

	/*
	 * `gmt-tw` carries Tailwind's scope, which every utility inside this card
	 * is written against - see the `important: '.gmt-tw'` note in
	 * tailwind.config.js for why the scope exists rather than `!important`. It
	 * sits on the card itself so the component stays self-sufficient: nothing
	 * about its appearance depends on a wrapper somebody else owns.
	 */
	return (
		<section className={ `gmt-cred gmt-tw${ connected ? ' is-connected' : '' }` }>
			{ /*
			  * An optional set opens by being pressed, anywhere on its head.
			  *
			  * It was a thin row with its name at one end and a "Set up" button
			  * at the other - a strip of mostly nothing, saying only what it was
			  * called, and asking for a click on a 69px target at the far side
			  * to find out what it did. So it read as something to skip.
			  *
			  * The row is the target now, the way the guide strip already works
			  * on this card, and it carries a line saying what it gets you.
			  * That line is the part that makes it worth opening; the button
			  * never was.
			  */ }
			<Head
				as={ collapsible ? 'button' : 'div' }
				onClick={ collapsible ? () => setOpen( ! open ) : undefined }
				open={ open }
				collapsible={ collapsible }
			>
				<span className="gmt-cred__heading">
					{ /*
					  * Name and badge on one line, summary under it.
					  *
					  * The badge used to be a sibling of the whole heading block,
					  * so with the name and its line stacked it centred on the
					  * pair - measured 12px below the title it qualifies, adrift
					  * between the two lines. A badge belongs to the name.
					  */ }
					<span className="gmt-cred__titlerow">
						<h2 className="gmt-cred__title">{ title }</h2>

						{ /* Once connected, the requirement is met; the Connected badge says so. */ }
						{ requirement && ! connected && (
							<span className={ `gmt-cred__req${ optional ? ' is-optional' : '' }` }>
								{ optional ? langString( 'conn_optional' ) : langString( 'conn_required' ) }
							</span>
						) }

						{ /*
						  * One word cannot say why a set is required, or what skipping
						  * an optional one actually costs - and both are the questions
						  * the badge raises the moment it is read. On demand, so
						  * neither costs a word at rest.
						  */ }

						{ requirementHint && ! connected && <MhHint text={ requirementHint } /> }
					</span>

					{ /*
					  * Beside the name, always.
					  *
					  * It used to show only while the set was shut, which meant the
					  * required set - open by definition until it is connected - never
					  * showed one at all. So the one card a newcomer has to deal with was
					  * the one headed by a piece of Zoom vocabulary and nothing else.
					  */ }
					{ summary && (
						<p className="gmt-cred__summary">{ summary }</p>
					) }
				</span>

				{ /*
				  * Only once it is connected.
				  *
				  * Unconnected, this said "Not connected" beside the header while
				  * the platform header above said it too and the second key set
				  * said it again - the same two words three times on one screen,
				  * over a form of empty fields that already says it. Connected is
				  * the state worth a chip, because it is the one you cannot read
				  * off the form.
				  */ }
				{ connected ? (
					<p className="gmt-cred__state is-on">
						<TickGlyph />
						{ langString( 'conn_connected' ) }
					</p>
				) : <span className="gmt-cred__spacer" /> }


				{ /*
				  * A connected set still gets a worded control, because Edit and
				  * Hide are not the same invitation and the head alone cannot
				  * say which one a press will do.
				  */ }
				{ /*
				  * On the right, with the other controls.
				  *
				  * On the left it indented the title by 25px, so the one card
				  * with a chevron and the one without started their names on
				  * different edges - 253 against 230 on the same screen. Over
				  * here the head's left edge is the card's, whatever the card
				  * can do.
				  */ }
				{ collapsible && <ChevronGlyph /> }

				{ connected && (
					<span className="gmt-cred__toggle" aria-hidden="true">
						{ open ? langString( 'conn_hide' ) : langString( 'conn_edit' ) }
					</span>
				) }
			</Head>

			{ /*
			  * The one way out, and the only thing on this card that leaves the
			  * site. Dark rather than brand green: it is the first move, but it
			  * is not the thing you came here to finish, and two filled blue
			  * buttons on one card rank nothing.
			  */ }
			{ open && action && ! showGuide && (
				<div className="gmt-cred__lead">{ outLink }</div>
			) }

			{ /*
			  * Between the way out and the form: after the trigger, before the
			  * work. Only while there is still something to do - once the keys
			  * are in, the sequence is answered.
			  *
			  * The way out rides on this strip rather than in a band above it,
			  * so the question and the button that answers it share one row.
			  */ }
			{ showGuide && (
				<MhSetupGuide
					label={ guide.label }
					steps={ guide.steps }
					links={ guide.links }
					trailing={ outLink }
					storageKey={ storageKey ? storageKey + '-guide' : undefined }
				/>
			) }

			{ open && (
				<div className="gmt-cred__body">
					{ /* Something wrong with what is already typed, above the fields it is about. */ }
					{ notice }
					{ extra }
					{ children }

					{ helpUrl && ! guide && (
						<a
							className="gmt-cred__help"
							href={ helpUrl }
							target="_blank"
							rel="noreferrer noopener"
						>
							{ langString( 'conn_where' ) }
							<ArrowGlyph />
						</a>
					) }
				</div>
			) }

			{ /*
			  * The card's act, on the card's own edge.
			  *
			  * It sat inside the field stack, indented 216px to line up with the
			  * inputs, which made the one button on the card read as a fourth
			  * form row - an orphan with 272px of empty card to its right and
			  * nothing marking it as the end of anything.
			  *
			  * A footer fixes both. Full width, its own ground and a hairline
			  * above it, so the card has a terminal edge the eye can find
			  * without reading; the action at the right end, where the head row
			  * already puts its own right-hand content, and where Fitts's law
			  * gets a target at a corner rather than in open space.
			  */ }
			{ open && commit && (
				<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-justify-end gmt-gap-3 gmt-rounded-b-[14px] gmt-bg-slate-50 gmt-px-4 gmt-py-3 gmt-shadow-[inset_0_1px_0_#E2E8F0]">
					{ /* The lesser control keeps the far end, so the two never crowd. */ }
					{ secondary && <div className="gmt-mr-auto">{ secondary }</div> }

					{ /*
					  * A submit unless the caller hands it something else to do.
					  *
					  * Zoom connects by saving: the server trades the keys for a
					  * token on the way through, so the card's act really is the
					  * form's act. Webex and Teams connect by leaving - the keys
					  * are saved first, then the browser goes to the provider to
					  * authorise - so on those the same button has to run a
					  * handler instead, and submitting the form there would save
					  * the row a second time and never authorise anything.
					  */ }
					<button
						type={ commit.onClick ? 'button' : 'submit' }
						onClick={ commit.onClick }
						disabled={ commit.disabled }
						className={
							'gmt-inline-flex gmt-items-center gmt-justify-center gmt-gap-2 ' +
							'gmt-min-h-[38px] gmt-px-5 gmt-py-2 gmt-border-0 gmt-rounded-lg ' +
							'gmt-font-sans gmt-text-sm gmt-font-semibold gmt-leading-5 ' +
							'gmt-transition-colors gmt-duration-200 ' +
							/* 5.02:1 white on the brand green, 6.53:1 on the hover. */
							'gmt-bg-brand gmt-text-white gmt-cursor-pointer ' +
							'hover:gmt-bg-brand-hover hover:gmt-text-white ' +
							'focus:gmt-text-white active:gmt-bg-brand-800 ' +
							'focus-visible:gmt-outline focus-visible:gmt-outline-2 ' +
							'focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand ' +
							/* 6.15:1 slate-600 on slate-200, so a dead button stays readable. */
							'disabled:gmt-bg-slate-200 disabled:gmt-text-slate-600 ' +
							'disabled:gmt-cursor-not-allowed disabled:hover:gmt-bg-slate-200'
						}
					>
						{ commit.busy && <Spinner /> }
						{ commit.busy && commit.busyLabel ? commit.busyLabel : commit.label }
					</button>
				</div>
			) }

		</section>
	);
};

export default MhCredentialGroup;
