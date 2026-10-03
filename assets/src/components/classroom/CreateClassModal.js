import React, { useEffect, useRef, useState } from 'react';

import { BTN, FIELD, Icon, SMALL } from './ui';

const { __ } = wp.i18n;

/*
 * Create or edit a Google Classroom class. GoodMeet Pro only; the request goes to
 * Pro's own route. The fields are Classroom's own create form, minus Levels,
 * which Google does not expose to apps.
 */

const LABEL = 'gmt-flex gmt-flex-col gmt-gap-1.5 gmt-text-[13px] gmt-font-medium gmt-text-slate-700';

export default function CreateClassModal( { course = null, onClose, onCreated } ) {
	/* With a course, the same form edits it. */
	const editing = !! course;
	const initial = {
		name: editing ? course.name || '' : '',
		section: editing ? course.section || '' : '',
		subject: editing ? course.subject || '' : '',
		room: editing ? course.room || '' : '',
		description: editing ? course.about || '' : '',
	};
	const [ fields, setFields ] = useState( initial );
	const [ busy, setBusy ] = useState( false );
	const [ error, setError ] = useState( '' );
	const first = useRef( null );

	useEffect( () => {
		const opener = document.activeElement;

		if ( first.current ) {
			first.current.focus();
		}

		const onKey = ( event ) => {
			if ( 'Escape' === event.key ) {
				onClose();
			}
		};

		document.addEventListener( 'keydown', onKey );

		return () => {
			document.removeEventListener( 'keydown', onKey );

			if ( opener && opener.focus ) {
				opener.focus();
			}
		};
	}, [ onClose ] );

	const set = ( key ) => ( event ) => setFields( { ...fields, [ key ]: event.target.value } );

	const submit = ( event ) => {
		event.preventDefault();

		if ( ! fields.name.trim() ) {
			setError( __( 'Give the class a name.', 'goodmeet' ) );
			first.current.focus();
			return;
		}

		/*
		 * An edit sends only what changed. The class list is cached, so a field
		 * it did not carry yet must not be sent back empty and wipe the real one.
		 */
		const changed = editing
			? Object.keys( fields ).reduce( ( out, key ) => ( fields[ key ] !== initial[ key ] ? { ...out, [ key ]: fields[ key ] } : out ), {} )
			: fields;

		if ( editing && ! Object.keys( changed ).length ) {
			onClose();
			return;
		}

		setBusy( true );
		setError( '' );
		wp.apiFetch( editing
			? { path: `/goodmeet-pro/v1/classroom/courses/${ course.id }`, method: 'PATCH', data: changed }
			: { path: '/goodmeet-pro/v1/classroom/courses', method: 'POST', data: fields } )
			.then( onCreated )
			.catch( ( err ) => setError( err && err.message ? err.message : ( editing ? __( 'Google Classroom did not save the class.', 'goodmeet' ) : __( 'Google Classroom did not create the class.', 'goodmeet' ) ) ) )
			.finally( () => setBusy( false ) );
	};

	return (
		<div className="gmt-fixed gmt-inset-0 gmt-z-[100000] gmt-flex gmt-items-center gmt-justify-center gmt-p-4">
			<button type="button" tabIndex={ -1 } aria-label={ __( 'Close', 'goodmeet' ) } onClick={ onClose } className="gmt-absolute gmt-inset-0 gmt-border-0 gmt-p-0 gmt-bg-slate-900/30 gmt-cursor-default" />
			<form
				role="dialog"
				aria-modal="true"
				aria-labelledby="gmt-cr-create-title"
				onSubmit={ submit }
				className="gmt-relative gmt-w-full gmt-max-w-[480px] gmt-bg-white gmt-rounded-2xl gmt-shadow-[0_24px_48px_-12px_rgba(15,23,42,0.25),0_0_0_1px_rgba(15,23,42,0.06)] gmt-flex gmt-flex-col"
			>
				<div className="gmt-flex gmt-items-start gmt-justify-between gmt-gap-3 gmt-px-6 gmt-pt-5">
					<div>
						<h2 id="gmt-cr-create-title" className="gmt-m-0 gmt-text-[16px] gmt-font-semibold gmt-text-slate-900">{ editing ? __( 'Edit class', 'goodmeet' ) : __( 'New class', 'goodmeet' ) }</h2>
						<p className={ `${ SMALL } gmt-mt-0.5` }>{ editing ? __( 'Changes save to Google Classroom.', 'goodmeet' ) : __( 'Created in Google Classroom under the connected account.', 'goodmeet' ) }</p>
					</div>
					<button type="button" className={ `${ BTN.ghost } gmt-px-2 -gmt-mr-2 -gmt-mt-1` } onClick={ onClose } aria-label={ __( 'Close', 'goodmeet' ) }>
						<Icon name="close" size={ 18 } />
					</button>
				</div>

				<div className="gmt-flex gmt-flex-col gmt-gap-4 gmt-px-6 gmt-py-5">
					<label className={ LABEL }>
						<span>{ __( 'Class name', 'goodmeet' ) } <span className="gmt-text-red-600" aria-hidden="true">*</span></span>
						<input ref={ first } className={ FIELD } value={ fields.name } onChange={ set( 'name' ) } maxLength={ 750 } required aria-invalid={ !! error && ! fields.name.trim() } />
					</label>
					<div className="gmt-grid gmt-gap-4 sm:gmt-grid-cols-2">
						<label className={ LABEL }>
							{ __( 'Section', 'goodmeet' ) }
							<input className={ FIELD } value={ fields.section } onChange={ set( 'section' ) } maxLength={ 2800 } />
						</label>
						<label className={ LABEL }>
							{ __( 'Subject', 'goodmeet' ) }
							<input className={ FIELD } value={ fields.subject } onChange={ set( 'subject' ) } maxLength={ 3600 } />
						</label>
					</div>
					<label className={ LABEL }>
						{ __( 'Room', 'goodmeet' ) }
						<input className={ FIELD } value={ fields.room } onChange={ set( 'room' ) } maxLength={ 650 } />
					</label>
					<label className={ LABEL }>
						<span>{ __( 'Description', 'goodmeet' ) } <span className="gmt-font-normal gmt-text-slate-400">{ __( 'Optional', 'goodmeet' ) }</span></span>
						<textarea className={ `${ FIELD } gmt-h-auto gmt-min-h-[76px] gmt-py-2 gmt-leading-5` } value={ fields.description } onChange={ set( 'description' ) } maxLength={ 30000 } />
					</label>

					{ error && <p role="alert" className="gmt-m-0 gmt-text-[13px] gmt-text-red-700">{ error }</p> }
				</div>

				<div className="gmt-flex gmt-justify-end gmt-gap-2 gmt-px-6 gmt-py-4 gmt-bg-slate-50 gmt-rounded-b-2xl gmt-shadow-[inset_0_1px_0_#EEF0F3]">
					<button type="button" className={ BTN.ghost } onClick={ onClose }>{ __( 'Cancel', 'goodmeet' ) }</button>
					<button type="submit" className={ BTN.primary } disabled={ busy }>
						{ editing
							? ( busy ? __( 'Saving…', 'goodmeet' ) : __( 'Save changes', 'goodmeet' ) )
							: ( busy ? __( 'Creating…', 'goodmeet' ) : __( 'Create class', 'goodmeet' ) ) }
					</button>
				</div>
			</form>
		</div>
	);
}
