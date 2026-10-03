import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import MhProBadge from '../common/MhProBadge';
import { useGoodmeetAdmin } from '../../App/GoodmeetAdminContext';
import { BTN, Icon, SMALL, SURFACE, TEXT, TITLE } from '../classroom/ui';

const { __ } = wp.i18n;

/*
 * The pieces the Settings sections outside Google Meet are built from.
 *
 * They used to live inside the Classroom screen's Settings tab. That tab held
 * two kinds of setting - the frontend dashboards, which work without Classroom,
 * and the Classroom rules, which do not - so it was split across two sections
 * of the one Settings page, and what both halves share moved here.
 */

export const PRO_SETTINGS_PATH = '/goodmeet-pro/v1/classroom/settings';

/*
 * Shared type for rows, so every section reads the same: a 14px label in ink,
 * a 13px hint in slate-500, the control on the right.
 */
const ROW = 'gmt-grid gmt-gap-3 gmt-py-4 gmt-shadow-[inset_0_1px_0_#F1F5F9] first:gmt-shadow-none min-[1100px]:gmt-grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[1100px]:gmt-gap-8 min-[1100px]:gmt-items-center';
const LABEL = 'gmt-block gmt-m-0 gmt-text-[14px] gmt-font-medium gmt-leading-5 gmt-text-slate-900';
const HINT = 'gmt-block gmt-m-0 gmt-mt-1 gmt-text-[13px] gmt-leading-[19px] gmt-text-slate-500';

/* A switch row: label and hint on the left, the switch on the right. */
export function Toggle( { id, checked, onChange, label, hint } ) {
	return (
		<label htmlFor={ id } className="gmt-flex gmt-items-center gmt-justify-between gmt-gap-6 gmt-py-4 gmt-cursor-pointer gmt-shadow-[inset_0_1px_0_#F1F5F9] first:gmt-shadow-none">
			<span className="gmt-min-w-0">
				<span className={ LABEL }>{ label }</span>
				{ hint && <span className={ HINT }>{ hint }</span> }
			</span>
			<span className="gmt-relative gmt-flex-none gmt-w-11 gmt-h-6">
				<input id={ id } type="checkbox" role="switch" className="gmt-peer gmt-absolute gmt-inset-0 gmt-opacity-0 gmt-m-0 gmt-cursor-pointer" checked={ !! checked } onChange={ ( e ) => onChange( e.target.checked ) } />
				<span className={ `gmt-absolute gmt-inset-0 gmt-rounded-full gmt-transition-colors motion-reduce:gmt-transition-none peer-focus-visible:gmt-ring-2 peer-focus-visible:gmt-ring-brand peer-focus-visible:gmt-ring-offset-2 ${ checked ? 'gmt-bg-brand' : 'gmt-bg-slate-200' }` } />
				<span className={ `gmt-absolute gmt-top-0.5 gmt-w-5 gmt-h-5 gmt-rounded-full gmt-bg-white gmt-shadow gmt-transition-transform motion-reduce:gmt-transition-none ${ checked ? 'gmt-translate-x-[22px]' : 'gmt-translate-x-0.5' }` } />
			</span>
		</label>
	);
}

/*
 * A row with any control: label and hint on the left, the control on the
 * right on wide screens, stacked on narrow ones.
 */
export function Row( { id, label, hint, align = 'center', children } ) {
	let className = ROW;
	if ( 'stack' === align ) {
		className = 'gmt-flex gmt-flex-col gmt-gap-3 gmt-py-4 gmt-shadow-[inset_0_1px_0_#F1F5F9] first:gmt-shadow-none';
	} else if ( 'start' === align ) {
		className = ROW.replace( 'min-[1100px]:gmt-items-center', 'min-[1100px]:gmt-items-start' );
	}

	return (
		<div className={ className }>
			<div className="gmt-min-w-0">
				{ id ? <label htmlFor={ id } className={ LABEL }>{ label }</label> : <p className={ LABEL }>{ label }</p> }
				{ hint && <p className={ HINT }>{ hint }</p> }
			</div>
			<div className="gmt-min-w-0 gmt-flex gmt-flex-col gmt-gap-2.5">{ children }</div>
		</div>
	);
}

/*
 * One settings card: its title and summary in the card head, its rows below.
 * The same shape as the Google Meet sections' cards, so the whole Settings page
 * reads as one product.
 */
export function Group( { title, summary, action, children } ) {
	return (
		<section className="gmt-mb-5 last:gmt-mb-0 gmt-rounded-[14px] gmt-bg-white gmt-shadow-[0_1px_2px_rgba(15,23,42,0.04),inset_0_0_0_1px_#E5E7EB]">
			<header className="gmt-flex gmt-flex-wrap gmt-items-start gmt-justify-between gmt-gap-3 gmt-px-5 gmt-pt-[18px] gmt-pb-4 gmt-shadow-[inset_0_-1px_0_#F1F5F9]">
				<div className="gmt-min-w-0">
					<h3 className="gmt-m-0 gmt-text-[15px] gmt-font-semibold gmt-leading-6 gmt-tracking-[-0.01em] gmt-text-slate-900">{ title }</h3>
					{ summary && <p className="gmt-m-0 gmt-mt-0.5 gmt-max-w-[68ch] gmt-text-[13px] gmt-leading-5 gmt-text-slate-600">{ summary }</p> }
				</div>
				{ action }
			</header>
			<div className="gmt-px-5 gmt-py-1 gmt-flex gmt-flex-col gmt-min-w-0">{ children }</div>
		</section>
	);
}

/* A value to copy: one bordered chip, the button inside it. */
export function Copy( { value } ) {
	const [ copied, setCopied ] = useState( false );

	const copy = () => {
		const done = () => {
			setCopied( true );
			setTimeout( () => setCopied( false ), 1600 );
		};

		if ( window.isSecureContext && navigator.clipboard ) {
			navigator.clipboard.writeText( value ).then( done );
			return;
		}

		const f = document.createElement( 'textarea' );
		f.value = value;
		f.style.position = 'fixed';
		f.style.opacity = '0';
		document.body.appendChild( f );
		f.select();

		try {
			if ( document.execCommand( 'copy' ) ) {
				done();
			}
		} catch ( e ) {
			/* The value stays visible to copy by hand. */
		}

		document.body.removeChild( f );
	};

	return (
		<span className="gmt-inline-flex gmt-items-stretch gmt-max-w-full gmt-h-8 gmt-box-border gmt-rounded-lg gmt-border gmt-border-solid gmt-border-slate-200 gmt-bg-white gmt-overflow-hidden gmt-align-middle">
			<code className="gmt-flex gmt-items-center gmt-min-w-0 gmt-truncate gmt-m-0 gmt-px-2.5 gmt-py-0 gmt-rounded-none gmt-bg-slate-50 gmt-font-mono gmt-text-[12.5px] gmt-leading-none gmt-text-slate-800">{ value }</code>
			<button
				type="button"
				onClick={ copy }
				className="gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-m-0 gmt-px-2.5 gmt-rounded-none gmt-border-0 gmt-border-l gmt-border-solid gmt-border-slate-200 gmt-bg-white gmt-cursor-pointer gmt-text-[12px] gmt-font-medium gmt-text-slate-600 hover:gmt-text-slate-900 hover:gmt-bg-slate-50 focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt--outline-offset-2 focus-visible:gmt-outline-brand"
				aria-label={ copied ? __( 'Copied', 'goodmeet' ) : __( 'Copy', 'goodmeet' ) }
			>
				<Icon name={ copied ? 'check' : 'copy' } size={ 13 } />
				{ copied ? __( 'Copied', 'goodmeet' ) : __( 'Copy', 'goodmeet' ) }
			</button>
		</span>
	);
}

/*
 * The part of GoodMeet Pro's settings one section owns.
 *
 * Pro's save merges - a key left out of the request keeps its stored value -
 * so each section posts only its own keys. Two sections holding their own copy
 * of the whole object would otherwise each write back the other's stale half.
 *
 * @param {string[]} keys Settings keys this section edits.
 * @return {Object} { data, form, setField, setForm, dirty, saving, error, save, discard, setData }
 */
export function useProSettings( keys ) {
	const [ data, setData ] = useState( null );
	const [ form, setForm ] = useState( null );
	const [ saving, setSaving ] = useState( false );
	const [ error, setError ] = useState( '' );

	const pick = ( settings ) => keys.reduce( ( carry, key ) => ( { ...carry, [ key ]: settings ? settings[ key ] : undefined } ), {} );

	useEffect( () => {
		wp.apiFetch( { path: PRO_SETTINGS_PATH } )
			.then( ( res ) => {
				setData( res );
				setForm( pick( res.settings ) );
			} )
			.catch( ( err ) => setError( err && err.message ? err.message : __( 'Could not load settings.', 'goodmeet' ) ) );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	const dirty = !! ( data && form ) && JSON.stringify( form ) !== JSON.stringify( pick( data.settings ) );

	const save = () => {
		setSaving( true );
		wp.apiFetch( { path: PRO_SETTINGS_PATH, method: 'POST', data: form } )
			.then( ( res ) => {
				setData( res );
				setForm( pick( res.settings ) );
				toast.success( __( 'Settings saved.', 'goodmeet' ) );
			} )
			.catch( ( err ) => toast.error( err && err.message ? err.message : __( 'Could not save.', 'goodmeet' ) ) )
			.finally( () => setSaving( false ) );
	};

	return {
		data,
		setData,
		form,
		setForm,
		setField: ( key ) => ( value ) => setForm( ( prev ) => ( { ...prev, [ key ]: value } ) ),
		dirty,
		saving,
		error,
		save,
		discard: () => data && setForm( pick( data.settings ) ),
	};
}

/* Loading and failure, the same for every section that fetches. */
export function SectionLoading() {
	return (
		<div className={ `${ SURFACE } gmt-flex gmt-items-center gmt-gap-2 gmt-px-5 gmt-py-4` }>
			<span className="gmt-inline-block gmt-w-4 gmt-h-4 gmt-rounded-full gmt-animate-spin motion-reduce:gmt-animate-none gmt-border-solid gmt-border-2 gmt-border-slate-200 gmt-border-t-brand" aria-hidden="true" />
			<span className={ SMALL }>{ __( 'Loading settings…', 'goodmeet' ) }</span>
		</div>
	);
}

export function SectionError( { message } ) {
	return (
		<div className={ `${ SURFACE } gmt-p-5 gmt-bg-red-50` } role="alert">
			<p className={ TEXT }>{ message }</p>
		</div>
	);
}

/*
 * Unsaved work, pinned to the bottom of the section while there is any.
 * Nothing here saves on its own; the reader presses Save.
 */
export function SectionSaveBar( { dirty, saving, onSave, onDiscard } ) {
	if ( ! dirty ) {
		return null;
	}

	return (
		<div className="gmt-sticky gmt-bottom-4 gmt-z-10 gmt-flex gmt-justify-end gmt-mt-2">
			<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-3 gmt-p-2 gmt-pl-4 gmt-rounded-xl gmt-bg-white gmt-shadow-[0_8px_24px_-8px_rgba(15,23,42,0.18),0_0_0_1px_rgba(15,23,42,0.06)]" role="region" aria-label={ __( 'Unsaved changes', 'goodmeet' ) }>
				<span className={ SMALL }>{ __( 'You have unsaved changes', 'goodmeet' ) }</span>
				<button type="button" className={ BTN.secondary } disabled={ saving } onClick={ onDiscard }>{ __( 'Discard', 'goodmeet' ) }</button>
				<button type="button" className={ BTN.primary } disabled={ saving } onClick={ onSave }>{ saving ? __( 'Saving…', 'goodmeet' ) : __( 'Save changes', 'goodmeet' ) }</button>
			</div>
		</div>
	);
}

/*
 * What a GoodMeet Pro section offers, shown to a free site.
 *
 * Display only: nothing here loads, saves or calls a Pro route. The button
 * opens the upgrade dialog and that is all it does.
 *
 * @param {Object}   props
 * @param {string}   props.id      Heading id, for the section's label.
 * @param {string}   props.title   What Pro adds, in one line.
 * @param {string}   [props.text]  One sentence under the title.
 * @param {string[]} props.bullets Short benefits.
 */
export function ProTeaser( { id, title, text, bullets } ) {
	const { openProModal } = useGoodmeetAdmin();

	return (
		<section className={ `${ SURFACE } gmt-p-5 gmt-flex gmt-flex-col gmt-gap-4` } aria-labelledby={ id }>
			<div className="gmt-flex gmt-items-start gmt-justify-between gmt-gap-3">
				<div className="gmt-min-w-0 gmt-max-w-[62ch]">
					<h3 id={ id } className="gmt-m-0 gmt-text-[15px] gmt-font-semibold gmt-leading-6 gmt-tracking-[-0.01em] gmt-text-slate-900">{ title }</h3>
					{ text && <p className={ `${ TEXT } gmt-mt-1` }>{ text }</p> }
				</div>
				<MhProBadge onClick={ openProModal } />
			</div>

			<ul className="gmt-m-0 gmt-p-0 gmt-list-none gmt-flex gmt-flex-col gmt-gap-2">
				{ bullets.map( ( bullet ) => (
					<li key={ bullet } className="gmt-flex gmt-items-center gmt-gap-2.5 gmt-m-0 gmt-text-[13.5px] gmt-leading-5 gmt-text-slate-700">
						<span className="gmt-inline-flex gmt-items-center gmt-justify-center gmt-flex-none gmt-w-5 gmt-h-5 gmt-rounded-full gmt-bg-slate-100 gmt-text-slate-600">
							<Icon name="check" size={ 12 } />
						</span>
						{ bullet }
					</li>
				) ) }
			</ul>

			<div>
				<button type="button" className={ BTN.primary } onClick={ openProModal }>
					{ __( 'Unlock with GoodMeet Pro', 'goodmeet' ) }
				</button>
			</div>
		</section>
	);
}
