import React, { useState } from 'react';
import { langString, proButtonLabel } from '../../../Helpers';
import { CopyIcon, TickIcon, LockIcon, ChevronIcon } from '../card-icons';
import '../../../scss/settings/shortcode-tab.scss';

/*
 * The Shortcodes tab, shared by all five platforms.
 *
 * Every platform used to carry its own copy of this markup and its own copy of
 * the clipboard handler, which is why they had drifted apart: Teams printed raw
 * English where the others printed translated strings, and only Zoom knew what
 * a locked shortcode looked like. One component, five lists of data.
 *
 * The screen it replaces put a grey card inside the white panel, a bordered
 * gradient block inside the card and a yellow block under that, so a single
 * shortcode was three nested boxes deep before you reached the line you came to
 * copy. Here the line you came to copy is the only box on the row, and the
 * parameters that explain it are folded away until asked for.
 */

/**
 * Put a string on the clipboard.
 *
 * `navigator.clipboard` is the real API and is what runs everywhere this plugin
 * is supported. The textarea path behind it is for http:// installs, where the
 * clipboard API is unavailable because the page is not a secure context - which
 * is a very ordinary way to run a local WordPress site.
 *
 * @param {string} text Text to copy.
 * @return {Promise<boolean>} Whether the copy succeeded.
 */
async function copyText( text ) {
	if ( navigator.clipboard && window.isSecureContext ) {
		try {
			await navigator.clipboard.writeText( text );
			return true;
		} catch ( e ) {
			/* Fall through to the textarea below. */
		}
	}

	const area = document.createElement( 'textarea' );
	area.value = text;
	area.setAttribute( 'readonly', '' );
	area.style.position = 'fixed';
	area.style.top = '-1000px';
	document.body.appendChild( area );
	area.select();

	let ok = false;
	try {
		ok = document.execCommand( 'copy' );
	} catch ( e ) {
		ok = false;
	}

	document.body.removeChild( area );
	return ok;
}

/**
 * Read the parameter rows off an item, old shape or new.
 *
 * @param {Object} item Shortcode entry.
 * @return {Array} Parameter rows.
 */
function paramsOf( item ) {
	if ( Array.isArray( item.parameters ) ) {
		return item.parameters;
	}

	if ( item.parameterInfo && Array.isArray( item.parameterInfo.items ) ) {
		return item.parameterInfo.items;
	}

	return [];
}

/**
 * A stand-in shortcode for the blurred preview on a locked row.
 *
 * Deliberately not the real one. Blurred text cannot be read, but it can be
 * un-blurred in a devtools panel in about four seconds, and what somebody would
 * find there should not be a working line they cannot use - that is the dead end
 * this preview exists to replace, just harder to reach.
 *
 * Built from the row's own parameter names so the block keeps the shape and
 * roughly the length of the real thing: a five-parameter shortcode blurs to a
 * different silhouette than a six-parameter one, and two identical grey smudges
 * down the page would read as a rendering fault rather than as a preview.
 *
 * @param {Array} params Parameter rows for this shortcode.
 * @return {string} A plausible-looking line that is not a real shortcode.
 */
function previewLine( params ) {
	const attrs = params.map( ( row ) => `${ row.param }="…"` ).join( ' ' );

	return `[gmt-pro-shortcode${ attrs ? ' ' + attrs : '' }]`;
}

function ShortcodeRow( { item, index, copied, onCopy, locked, onUpgrade } ) {
	const params = paramsOf( item );

	return (
		<li className={ `gmt-sc-item${ locked ? ' is-locked' : '' }` }>
			{ /*
			  * Name and description, and on a locked row the one control the row
			  * has - the same "label left, control right" shape every settings tab
			  * on this screen uses.
			  */ }
			<div className="gmt-sc-item__head">
				<div className="gmt-sc-item__name">
					<h3 className="gmt-sc-item__title">{ item.title }</h3>

					{ item.description && (
						<p className="gmt-sc-item__desc">{ item.description }</p>
					) }
				</div>

			</div>

			{ /*
			  * The code and the button that copies it, on one surface.
			  *
			  * An unlocked row shows the real line and the control that takes it. A
			  * locked row shows the same surface with a stand-in behind a blur and
			  * the one control it does have sitting on top of it.
			  *
			  * The blur is doing a specific job here that it could not do on the real
			  * code. Printing the working shortcode next to a button saying you
			  * cannot have it is a dead end: the line is complete, so it gets
			  * retyped, pasted, and renders nothing. Blurring the real line only hid
			  * that dead end. Blurring a stand-in turns the block into what it should
			  * have been all along - a picture of the thing you would get, with the
			  * way to get it drawn on top of it.
			  */ }
			<div className={ `gmt-sc-code${ locked ? ' is-locked' : '' }` }>
				{ locked ? (
					<>
						{ /*
						  * Decoration, and marked as such. `inert` takes it out of the
						  * tab order and off the accessibility tree in one attribute,
						  * which matters more than the blur: a screen reader offered a
						  * fake shortcode as real content is worse than one offered
						  * nothing. It is a string, not a boolean, because this React
						  * only passes the attribute through in that form.
						  */ }
						<code className="gmt-sc-code__text" inert="" aria-hidden="true">
							{ previewLine( params ) }
						</code>

						<span className="gmt-sc-lockover">
							<button type="button" className="gmt-sc-unlock" onClick={ onUpgrade }>
								<LockIcon />
								{ proButtonLabel( langString( 'sc_upgrade_now' ) ) }
							</button>
						</span>
					</>
				) : (
					<>
						<code className="gmt-sc-code__text">{ item.code }</code>

						<button
							type="button"
							className={ `gmt-sc-copy${ copied ? ' is-done' : '' }` }
							onClick={ () => onCopy( item.code, index ) }
						>
							{ copied ? <TickIcon /> : <CopyIcon /> }
							{ copied ? langString( 'sc_copied' ) : langString( 'sc_copy' ) }
						</button>
					</>
				) }
			</div>

			{ params.length > 0 && (
				/*
				 * A native disclosure. `details`/`summary` is operable by keyboard,
				 * announced as expandable and open to in-page search without a line
				 * of state - and the parameters are reference material, wanted once
				 * and then in the way.
				 */
				<details className="gmt-sc-params">
					<summary className="gmt-sc-params__summary">
						<ChevronIcon />
						{ langString( 'sc_parameters' ) }
						<span className="gmt-sc-params__count">{ params.length }</span>
					</summary>

					<dl className="gmt-sc-params__list">
						{ params.map( ( row, i ) => (
							<div className="gmt-sc-params__row" key={ i }>
								<dt><code>{ row.param }</code></dt>
								<dd>{ row.description }</dd>
							</div>
						) ) }
					</dl>
				</details>
			) }
		</li>
	);
}

/**
 * @param {Object}   props
 * @param {Array}    props.items     Shortcode entries.
 * @param {Function} props.onUpgrade Called by a locked row's Upgrade button.
 */
const ShortcodeList = ( { items, onUpgrade } ) => {
	const [ copiedIndex, setCopiedIndex ] = useState( null );

	const handleCopy = async ( code, index ) => {
		const ok = await copyText( code );

		if ( ! ok ) {
			return;
		}

		setCopiedIndex( index );
		setTimeout( () => setCopiedIndex( ( current ) => ( current === index ? null : current ) ), 1800 );
	};

	return (
		<div className="gmt-sc">
			<div className="gmt-sc__head">
				<h2 className="gmt-sc__title">{ langString( 'shortcodes' ) }</h2>
				<p className="gmt-sc__intro">{ langString( 'shortcodes_instruction' ) }</p>
			</div>

			<ul className="gmt-sc__list">
				{ items.map( ( item, index ) => (
					<ShortcodeRow
						key={ index }
						item={ item }
						index={ index }
						copied={ copiedIndex === index }
						onCopy={ handleCopy }
						locked={ !! item.locked }
						onUpgrade={ onUpgrade }
					/>
				) ) }
			</ul>
		</div>
	);
};

export default ShortcodeList;
