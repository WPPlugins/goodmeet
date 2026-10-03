import React, { useEffect, useRef, useState } from 'react';

import { BTN, FIELD, Icon, SMALL } from './ui';

const { __, sprintf } = wp.i18n;

/*
 * Archive or delete a Google Classroom class. GoodMeet Pro only; the request
 * goes to Pro's own route.
 *
 * Delete cannot be undone, in Classroom or here, so it asks for the class
 * name first. Archive can be undone in Classroom, so one click confirms it.
 */
export default function ClassConfirmDialog( { course, action, onClose, onDone } ) {
	const [ typed, setTyped ] = useState( '' );
	const [ busy, setBusy ] = useState( false );
	const [ error, setError ] = useState( '' );
	/* Google refused the change for this account; only Classroom itself can do it. */
	const [ denied, setDenied ] = useState( false );
	const first = useRef( null );
	const remove = 'delete' === action;
	const matches = typed.trim() === ( course.name || '' ).trim();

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

	const submit = ( event ) => {
		event.preventDefault();

		if ( remove && ! matches ) {
			return;
		}

		setBusy( true );
		setError( '' );
		wp.apiFetch( remove
			? { path: `/goodmeet-pro/v1/classroom/courses/${ course.id }`, method: 'DELETE' }
			: { path: `/goodmeet-pro/v1/classroom/courses/${ course.id }/archive`, method: 'POST' } )
			.then( () => onDone( action ) )
			.catch( ( err ) => {
				setError( err && err.message ? err.message : __( 'Google Classroom did not accept the change.', 'goodmeet' ) );
				setDenied( !! ( err && 'goodmeet_classroom_state_denied' === err.code ) );
				setBusy( false );
			} );
	};

	return (
		<div className="gmt-fixed gmt-inset-0 gmt-z-[100000] gmt-flex gmt-items-center gmt-justify-center gmt-p-4">
			<button type="button" tabIndex={ -1 } aria-label={ __( 'Close', 'goodmeet' ) } onClick={ onClose } className="gmt-absolute gmt-inset-0 gmt-border-0 gmt-p-0 gmt-bg-slate-900/30 gmt-cursor-default" />
			<form
				role="alertdialog"
				aria-modal="true"
				aria-labelledby="gmt-cr-confirm-title"
				aria-describedby="gmt-cr-confirm-text"
				onSubmit={ submit }
				className="gmt-relative gmt-w-full gmt-max-w-[440px] gmt-bg-white gmt-rounded-2xl gmt-shadow-[0_24px_48px_-12px_rgba(15,23,42,0.25),0_0_0_1px_rgba(15,23,42,0.06)] gmt-flex gmt-flex-col"
			>
				<div className="gmt-flex gmt-gap-3.5 gmt-px-6 gmt-pt-6 gmt-pb-5">
					<span className={ `gmt-flex-none gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-10 gmt-h-10 gmt-rounded-full ${ remove ? 'gmt-bg-red-50 gmt-text-red-600' : 'gmt-bg-amber-50 gmt-text-amber-600' }` } aria-hidden="true">
						<Icon name={ remove ? 'trash' : 'archive' } size={ 18 } />
					</span>
					<div className="gmt-min-w-0 gmt-flex gmt-flex-col gmt-gap-1.5">
						<h2 id="gmt-cr-confirm-title" className="gmt-m-0 gmt-text-[16px] gmt-font-semibold gmt-leading-6 gmt-text-slate-900">
							{ remove ? __( 'Delete this class?', 'goodmeet' ) : __( 'Archive this class?', 'goodmeet' ) }
						</h2>
						<p id="gmt-cr-confirm-text" className="gmt-m-0 gmt-text-[13.5px] gmt-leading-5 gmt-text-slate-600">
							{ remove
								? sprintf(
									/* translators: %s: class name. */
									__( '“%s” and everything in it (posts, classwork, grades) is removed from Google Classroom for good. Students lose access. This cannot be undone.', 'goodmeet' ),
									course.name
								)
								: sprintf(
									/* translators: %s: class name. */
									__( '“%s” leaves this list and becomes read-only in Google Classroom. You can restore it there any time.', 'goodmeet' ),
									course.name
								) }
						</p>

						{ remove && (
							<label className="gmt-flex gmt-flex-col gmt-gap-1.5 gmt-mt-2 gmt-text-[13px] gmt-font-medium gmt-text-slate-700">
								<span>
									{ __( 'Type the class name to confirm', 'goodmeet' ) }
								</span>
								<input
									ref={ first }
									className={ FIELD }
									value={ typed }
									onChange={ ( e ) => setTyped( e.target.value ) }
									placeholder={ course.name }
									autoComplete="off"
									spellCheck={ false }
								/>
							</label>
						) }

						{ error && <p role="alert" className="gmt-m-0 gmt-mt-1 gmt-text-[13px] gmt-text-red-700">{ error }</p> }
						{ ! remove && <p className={ `${ SMALL } gmt-mt-1` }>{ __( 'Meetings already posted to it stay in Classroom.', 'goodmeet' ) }</p> }
					</div>
				</div>

				<div className="gmt-flex gmt-justify-end gmt-gap-2 gmt-px-6 gmt-py-4 gmt-bg-slate-50 gmt-rounded-b-2xl gmt-shadow-[inset_0_1px_0_#EEF0F3]">
					<button type="button" ref={ remove ? null : first } className={ BTN.ghost } onClick={ onClose }>{ denied ? __( 'Close', 'goodmeet' ) : __( 'Cancel', 'goodmeet' ) }</button>
					{ denied && course.link ? (
						<a className={ BTN.primary } href={ course.link } target="_blank" rel="noopener noreferrer">
							{ __( 'Open in Classroom', 'goodmeet' ) }
							<Icon name="external" size={ 13 } />
						</a>
					) : (
					<button
						type="submit"
						disabled={ busy || ( remove && ! matches ) }
						className={ remove ? BTN.danger : BTN.primary }
					>
						{ remove
							? ( busy ? __( 'Deleting…', 'goodmeet' ) : __( 'Delete class', 'goodmeet' ) )
							: ( busy ? __( 'Archiving…', 'goodmeet' ) : __( 'Archive class', 'goodmeet' ) ) }
					</button>
					) }
				</div>
			</form>
		</div>
	);
}
