import React, { useCallback, useEffect, useRef, useState } from 'react';

import { BTN, FIELD, Icon, Monogram, SMALL, Spinner, TITLE, Tabs, copyText, inviteLink } from './ui';
import ProRoster from './ProRoster';
import { isProActive } from '../../Helpers';

const { __, _n, sprintf } = wp.i18n;

/*
 * The students of one class, read from Classroom.
 *
 * A side panel rather than a page, so the class grid stays where it was when
 * the panel closes. It behaves as a dialog: focus moves in on open, Escape and
 * the backdrop close it, and focus returns to the button that opened it.
 */
export default function RosterDrawer( { course, onClose, admin = true } ) {
	const [ students, setStudents ] = useState( [] );
	const [ state, setState ] = useState( 'loading' );
	const [ error, setError ] = useState( '' );
	const [ query, setQuery ] = useState( '' );
	const [ proRefresh, setProRefresh ] = useState( 0 );
	const [ tab, setTab ] = useState( 'students' );
	const [ total, setTotal ] = useState( undefined );
	const [ copied, setCopied ] = useState( false );
	const closeRef = useRef( null );
	const pro = isProActive();
	const link = inviteLink( course );

	const tabs = [
		{ id: 'students', label: __( 'Students', 'goodmeet' ), count: total },
		{ id: 'invite', label: __( 'Invite', 'goodmeet' ) },
		/* Courses and products are the site's, so linking them stays with the site admin. */
		...( admin ? [
			{ id: 'courses', label: __( 'Courses', 'goodmeet' ) },
			{ id: 'sell', label: __( 'Sell seats', 'goodmeet' ) },
		] : [] ),
	];

	/* Search filters the student list, so it shows only where that list is. */
	const searchable = ! pro || 'students' === tab;

	const copyLink = () => copyText( link, () => {
		setCopied( true );
		setTimeout( () => setCopied( false ), 1800 );
	} );

	const load = useCallback( ( refresh = false ) => {
		setState( 'loading' );
		wp.apiFetch( { path: `/goodmeet/v2/classroom/courses/${ course.id }/students${ refresh ? '?refresh=1' : '' }` } )
			.then( ( list ) => {
				setStudents( Array.isArray( list ) ? list : [] );
				setState( 'ready' );
			} )
			.catch( ( err ) => {
				setError( err && err.message ? err.message : '' );
				setState( 'error' );
			} );
	}, [ course.id ] );

	useEffect( () => {
		if ( ! pro ) {
			load();
		}
	}, [ load, pro ] );

	useEffect( () => {
		const opener = document.activeElement;

		if ( closeRef.current ) {
			closeRef.current.focus();
		}

		const onKey = ( event ) => {
			if ( 'Escape' === event.key ) {
				onClose();
			}
		};

		document.addEventListener( 'keydown', onKey );

		/* The page under the panel stays put while the panel scrolls. */
		const overflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		return () => {
			document.removeEventListener( 'keydown', onKey );
			document.body.style.overflow = overflow;

			if ( opener && opener.focus ) {
				opener.focus();
			}
		};
	}, [ onClose ] );

	const needle = query.trim().toLowerCase();
	const shown = needle
		? students.filter( ( s ) => `${ s.name } ${ s.email }`.toLowerCase().includes( needle ) )
		: students;

	return (
		<div className="gmt-fixed gmt-inset-0 gmt-z-[100000] gmt-flex gmt-justify-end">
			<button
				type="button"
				className="gmt-absolute gmt-inset-0 gmt-border-0 gmt-p-0 gmt-bg-slate-900/30 gmt-cursor-default"
				aria-label={ __( 'Close', 'goodmeet' ) }
				tabIndex={ -1 }
				onClick={ onClose }
			/>
			<aside
				role="dialog"
				aria-modal="true"
				aria-labelledby="gmt-cr-roster-title"
				className="gmt-relative gmt-flex gmt-flex-col gmt-w-full gmt-max-w-[560px] gmt-h-full gmt-bg-white gmt-shadow-[-24px_0_48px_-24px_rgba(15,23,42,0.25),0_0_0_1px_rgba(15,23,42,0.06)]"
			>
				<header className={ `gmt-flex-none gmt-px-5 gmt-pt-5 ${ pro ? '' : 'gmt-pb-4 gmt-shadow-[inset_0_-1px_0_#EEF0F3]' }` }>
					<div className="gmt-flex gmt-items-start gmt-gap-3">
						<Monogram text={ course.name } size={ 40 } />
						<div className="gmt-min-w-0 gmt-flex-1">
							<h2 id="gmt-cr-roster-title" className={ `${ TITLE } gmt-truncate` }>{ course.name }</h2>
							<p className={ `${ SMALL } gmt-truncate` }>
								{ [
									course.section,
									course.code && sprintf( /* translators: %s: class code. */ __( 'Code %s', 'goodmeet' ), course.code ),
									! pro && 'ready' === state && sprintf( _n( '%d student', '%d students', students.length, 'goodmeet' ), students.length ),
								].filter( Boolean ).join( ' · ' ) }
							</p>
						</div>
						{ link && (
							<button type="button" className={ `${ BTN.secondary } gmt-h-8 gmt-px-2.5 gmt-text-[12.5px] ${ copied ? 'gmt-text-emerald-700' : '' }` } onClick={ copyLink }>
								<Icon name={ copied ? 'check' : 'link' } size={ 14 } />
								{ copied ? __( 'Copied', 'goodmeet' ) : __( 'Invite link', 'goodmeet' ) }
							</button>
						) }
						<button ref={ closeRef } type="button" className={ `${ BTN.ghost } gmt-h-8 gmt-px-2` } onClick={ onClose } aria-label={ __( 'Close student list', 'goodmeet' ) }>
							<Icon name="close" />
						</button>
					</div>
					{ pro && (
						<div className="gmt-mt-3">
							<Tabs tabs={ tabs } active={ tab } onChange={ setTab } label={ __( 'Class sections', 'goodmeet' ) } />
						</div>
					) }
				</header>

				{ searchable && (
				<div className="gmt-flex-none gmt-flex gmt-items-center gmt-gap-2 gmt-px-5 gmt-py-3">
					<label className="gmt-relative gmt-flex-1">
						<span className="gmt-sr-only">{ __( 'Search students', 'goodmeet' ) }</span>
						<span className="gmt-absolute gmt-left-3 gmt-top-1/2 -gmt-translate-y-1/2 gmt-text-slate-400"><Icon name="search" size={ 15 } /></span>
						<input
							type="search"
							value={ query }
							onChange={ ( e ) => setQuery( e.target.value ) }
							placeholder={ __( 'Search by name or email', 'goodmeet' ) }
							className={ `${ FIELD } gmt-w-full gmt-pl-9` }
						/>
					</label>
					<button type="button" className={ `${ BTN.secondary } gmt-px-3` } onClick={ () => ( pro ? setProRefresh( proRefresh + 1 ) : load( true ) ) } disabled={ ! pro && 'loading' === state } aria-label={ __( 'Refresh from Classroom', 'goodmeet' ) }>
						<Icon name="refresh" size={ 15 } />
					</button>
				</div>
				) }

				<div className={ `gmt-flex-1 gmt-overflow-y-auto gmt-px-3 gmt-pb-6 ${ searchable ? '' : 'gmt-pt-4' }` }>
					{ pro && <ProRoster key={ proRefresh } course={ course } tab={ tab } query={ query } refresh={ proRefresh > 0 } admin={ admin } onTotal={ setTotal } /> }

					{ ! pro && 'loading' === state && (
						<p className={ `${ SMALL } gmt-flex gmt-items-center gmt-gap-2 gmt-px-2 gmt-py-6` }><Spinner /> { __( 'Reading the class from Google Classroom…', 'goodmeet' ) }</p>
					) }

					{ ! pro && 'error' === state && (
						<div className="gmt-m-2 gmt-p-3.5 gmt-rounded-[10px] gmt-bg-red-50 gmt-text-[13px] gmt-text-red-800" role="alert">
							<p className="gmt-m-0 gmt-font-semibold">{ __( 'Could not read the students', 'goodmeet' ) }</p>
							{ error && <p className="gmt-m-0 gmt-mt-1 gmt-font-mono gmt-text-[11.5px] gmt-break-words">{ error }</p> }
						</div>
					) }

					{ ! pro && 'ready' === state && ! students.length && (
						<p className={ `${ SMALL } gmt-px-2 gmt-py-6 gmt-text-center` }>
							{ __( 'No students have joined this class yet. Share the class code so they can join in Classroom.', 'goodmeet' ) }
						</p>
					) }

					{ ! pro && 'ready' === state && students.length > 0 && (
						<ul className="gmt-m-0 gmt-p-0 gmt-list-none">
							{ shown.map( ( s ) => (
								<li key={ s.id } className="gmt-flex gmt-items-center gmt-gap-3 gmt-px-2 gmt-py-2.5 gmt-rounded-lg hover:gmt-bg-slate-50">
									<span className="gmt-flex-none gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-8 gmt-h-8 gmt-rounded-full gmt-bg-slate-100 gmt-text-slate-700 gmt-text-[12.5px] gmt-font-semibold" aria-hidden="true">
										{ ( s.name || s.email || '?' ).charAt( 0 ).toUpperCase() }
									</span>
									<span className="gmt-min-w-0">
										<span className="gmt-block gmt-truncate gmt-text-[13.5px] gmt-font-medium gmt-text-slate-900">{ s.name || __( 'Student', 'goodmeet' ) }</span>
										<span className="gmt-block gmt-truncate gmt-text-[12.5px] gmt-text-slate-500">{ s.email }</span>
									</span>
								</li>
							) ) }
							{ ! shown.length && <li className={ `${ SMALL } gmt-px-2 gmt-py-4` }>{ __( 'No student matches that search.', 'goodmeet' ) }</li> }
						</ul>
					) }
				</div>
			</aside>
		</div>
	);
}
