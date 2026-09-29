import React from 'react';
import { Link } from 'react-router-dom';
import { langString } from '../../Helpers';
import SettingIcons from '../settings/SettingIcons';
import { useGoodmeetAdmin } from '../../App/GoodmeetAdminContext';
import { isPlatformConnected } from '../settings/platform-meta';
import '../../scss/settings/platform-hero.scss';

/*
 * The top of a platform screen: where you are, then what you are looking at.
 *
 * It was one row - a back button, a hairline, the mark, the name, its state and
 * the action, all on one baseline. Four different jobs at peer weight, and the
 * back button pushed the identity 136px inward, so the page's own name started
 * further right than every card beneath it. Flat is not the same as simple.
 *
 * Two rows now, and the first is 20px of it. The way back became the
 * breadcrumb it had been imitating - "Platform settings", which says where it
 * goes, where "Back" never did - and with that off the second row, the mark and
 * the name begin on the column the rest of the page is built on.
 */

function TickGlyph() {
	return (
		<svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
			<path d="M3.6 8.4 6.5 11.3l5.9-6.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

function PlusGlyph() {
	return (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
			<path d="M8 3.4v9.2M3.4 8h9.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
		</svg>
	);
}

function CrumbGlyph() {
	return (
		<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
			<path d="M9.6 3.6 5.2 8l4.4 4.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

/**
 * @param {Object}   props
 * @param {string}   props.platform  Platform key, e.g. 'zoom'.
 * @param {string}   props.title     Platform name.
 * @param {Function} [props.onConnect] Opens this screen's credentials tab. Given
 *                                   one, the header offers Connect while the
 *                                   platform is unconnected instead of an action
 *                                   that cannot succeed yet.
 */
const MhPlatformHero = ( { platform, title, onConnect } ) => {
	const { connectionStatuses } = useGoodmeetAdmin();
	const connected = isPlatformConnected( connectionStatuses, platform );
	const icon = SettingIcons[ platform ] || null;

	const createUrl = ( typeof goodmeetMeetingsData !== 'undefined' && goodmeetMeetingsData.createMeetingUrl ) || '';

	return (
		<header className="gmt-hero">
			{ /*
			  * A way back that names where it goes, which for a hierarchy
			  * one level deep is what both a breadcrumb and a back button are
			  * trying to be. The chevron leads, because trailing it promised a
			  * crumb after it that only ever turned out to be the title.
			  *
			  * It also takes the line, so the row underneath can start on the
			  * page's own left edge.
			  */ }
			<Link to="/" className="gmt-hero__crumb">
				<CrumbGlyph />
				{ langString( 'platform_settings' ) }
			</Link>

			<div className="gmt-hero__body">
				<span className="gmt-hero__logo">{ icon }</span>
				<h1 className="gmt-hero__title">{ title }</h1>

				{ /*
				  * Beside the name, not across the header.
				  *
				  * A mark on the connected chip and nothing on the other, which
				  * is the rule the platform grid already follows. The pair used
				  * to be a tick against a filled dot, on the argument that shape
				  * should carry the difference rather than colour - but two
				  * glyphs in two colours is two dots, which is the thing that
				  * argument was trying to avoid. Presence against absence is the
				  * shape difference it actually wanted, and it survives the
				  * colour being taken away.
				  */ }
				<p className={ `gmt-hero__state${ connected ? ' is-on' : '' }` }>
					{ connected && <TickGlyph /> }
					{ connected ? langString( 'account_connected' ) : langString( 'platform_not_connected' ) }
				</p>

				{ /*
				  * The next step, beside the state that earned it.
				  *
				  * It spent a version as a button in the header's far right corner,
				  * which measured badly twice over: 550px of empty row between it and
				  * the last thing on the left, and a right edge at 1172 sitting
				  * directly under a toolbar whose own controls end at 1275 and 1388 -
				  * a second right-aligned cluster, aligned to neither of them.
				  *
				  * It is also not this screen's work. A settings screen configures;
				  * meetings are made elsewhere. So it stops being the page's action and
				  * becomes what it always was: once the account is connected, here is
				  * where to go next. Beside the state because that is the sentence -
				  * connected, so make one - and because it is where the eye already is.
				  */ }
				{ connected && createUrl && (
					<a className="gmt-hero__next" href={ createUrl }>
						<PlusGlyph />
						{ langString( 'create_meeting' ) }
					</a>
				) }

				{ /*
				  * The one control that keeps the corner, because it is the one action
				  * this screen owns.
				  *
				  * Create Meeting used to be offered here on a screen reporting that
				  * the platform was not connected, which is the one state in which it
				  * cannot work. Unconnected, the only thing worth a button is the thing
				  * standing in the way of everything else.
				  */ }
				{ ! connected && onConnect && (
					<button type="button" className="gmt-hero__action" onClick={ onConnect }>
						{ langString( 'connect' ) }
					</button>
				) }
			</div>
		</header>
	);
};

export default MhPlatformHero;
