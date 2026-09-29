import React from 'react';
import { langString } from '../../Helpers';
import { useGoodmeetAdmin } from '../../App/GoodmeetAdminContext';
import { isPlatformConnected } from '../settings/platform-meta';
import MhPlatformHero from './MhPlatformHero';
import MhTabs, { MhTabPanel } from './MhTabs';
import MhConnectGate from './MhConnectGate';
import MhSaveBar from './MhSaveBar';
import Spinner from './Spinner';
import '../../scss/settings/tab.scss';

const { sprintf } = wp.i18n;

/*
 * The shell every platform settings screen is built from.
 *
 * The five screens - Zoom, Jitsi, Webex, Teams, Google Meet - were five copies
 * of the same ninety lines: the same header, the same tab strip, the same
 * spinner, the same form wrapping the same save bar, with one branch in the
 * middle for the tab that is not a form. Copies drift, and these had: only Zoom
 * had real tab semantics, only Zoom gated its settings behind a connection, and
 * all five carried a filled brand-blue Create Meeting button that had already
 * been removed from the header above it.
 *
 * Everything on this screen that is not a setting now lives here once. A
 * platform file supplies what is actually different: its id, its name, its
 * tabs, and what to do on submit.
 *
 * WHAT A PLATFORM FILE PASSES
 *
 * `tabs` is the whole description of the strip and its panels, one row per tab:
 *
 *   { id, label, panel, form = true, panelClass }
 *
 *   id         Stable key. Also the localStorage value, so renaming one resets
 *              that platform's remembered tab rather than breaking it.
 *   label      Translated, from langString.
 *   panel      The element to render when the tab is open.
 *   form       False for a panel that is not settings - the Shortcodes list is
 *              reference material, so nothing on it is gated behind a
 *              connection. It is still inside the screen's form, and the save
 *              bar still appears over it while there is anything unsaved, for
 *              the reason given under THE SAVE BAR below. Defaults to true.
 *   panelClass Extra class on the panel wrapper, for the few screens whose
 *              stylesheets still hook one.
 *
 * THE GATE
 *
 * Pass `connectTab` and the settings are shown but inert until the platform is
 * connected, with a notice above them carrying the button that connects. Leave
 * it out and nothing is gated, which is right for Jitsi: its public domains
 * need no credentials at all, so there is no connection to wait for and a gate
 * would be inventing a requirement the platform does not have.
 *
 * The gate never covers the connect tab itself - that is where the form you
 * connect with lives - and never covers a non-form panel.
 *
 * THE SAVE BAR
 *
 * One form wraps every panel, including the ones that hold no settings, and the
 * save bar sits inside it on every tab.
 *
 * It used to be rendered only on the tabs that are forms, which cost more than
 * a missing control. The bar keeps the baseline it compares against, so
 * unmounting it on the Shortcodes tab threw that baseline away, and coming back
 * took a fresh one from the edited form. The pending changes were then equal to
 * the baseline, the bar stayed away, and the edits sat on screen looking saved
 * with no way left to save or discard them - they were dropped by the next
 * reload. Nothing was ever written; it only looked as though something had
 * been.
 *
 * Keeping one form in the tree at every tab is what fixes it. The bar is
 * mounted for the life of the screen, so its baseline is the settings as they
 * were fetched, and switching tabs is what it always looked like: moving your
 * eyes, not abandoning your work.
 *
 * @param {Object}   props
 * @param {string}   props.platform     Platform id, e.g. 'zoom'. See platform-meta.
 * @param {string}   props.title        Platform name, translated.
 * @param {Array}    props.tabs         Tab rows, described above.
 * @param {string}   props.active       Open tab id.
 * @param {Function} props.onChange     Called with the id to open.
 * @param {boolean}  props.isLoading    Settings still being fetched.
 * @param {string}   [props.connectTab] Tab holding the credentials. Enables the gate.
 * @param {Function} [props.onSubmit]   Form submit handler.
 * @param {Object}   [props.saveBar]    Props forwarded to MhSaveBar.
 * @param {string}   [props.className]  Class on the outer container.
 */
const MhPlatformScreen = ( {
	platform,
	title,
	tabs,
	active,
	onChange,
	isLoading,
	connectTab,
	onSubmit,
	saveBar,
	className = '',
} ) => {
	const { connectionStatuses } = useGoodmeetAdmin();
	const connected = isPlatformConnected( connectionStatuses, platform );

	const current = tabs.find( ( tab ) => tab.id === active ) || tabs[ 0 ];
	const isForm = false !== current.form;

	/*
	 * Read after `current`, not before it.
	 *
	 * The Zoom screen once declared its equivalent of this two lines above the
	 * state it reads. That should have been a dead-zone ReferenceError, except
	 * Babel compiles these consts down to `var` for the browser targets, so the
	 * read returned `undefined` and the comparison quietly passed - which put
	 * the gate over every tab including the one you connect with. Order is
	 * load-bearing here, and this is why.
	 */
	const gated = !! connectTab && ! connected && isForm && current.id !== connectTab;

	const panel = (
		<div className={ current.panelClass || '' }>
			<div className="form-wrapper">
				{ /*
				  * One form, every tab. A panel that holds no settings submits
				  * nothing, and the save bar inside it needs a form to submit
				  * through - its button is a plain submit, which is what lets the
				  * screen own the save rather than the bar.
				  */ }
				<form onSubmit={ onSubmit }>
					{ /*
					  * Shown, not hidden. The settings are real and readable
					  * behind the notice; what they are not yet is editable.
					  */ }
					{ gated ? (
						<MhConnectGate
							title={ sprintf( langString( 'gate_title' ), title ) }
							action={ sprintf( langString( 'gate_action' ), title ) }
							onAction={ () => onChange( connectTab ) }
						>
							{ current.panel }
						</MhConnectGate>
					) : (
						current.panel
					) }

					{ saveBar && <MhSaveBar isLoading={ isLoading } { ...saveBar } /> }
				</form>
			</div>
		</div>
	);

	return (
		<div className={ className }>
			<div className="main-wrapper">
				<MhPlatformHero platform={ platform } title={ title } />

				<div className="tab-wrapper">
					<MhTabs
						idPrefix={ `gmt-${ platform }` }
						label={ title }
						tabs={ tabs.map( ( { id, label } ) => ( { id, label } ) ) }
						active={ current.id }
						onChange={ onChange }
					/>
				</div>

				{ isLoading ? (
					<Spinner />
				) : (
					<MhTabPanel idPrefix={ `gmt-${ platform }` } id={ current.id }>
						{ panel }
					</MhTabPanel>
				) }
			</div>
		</div>
	);
};

export default MhPlatformScreen;
