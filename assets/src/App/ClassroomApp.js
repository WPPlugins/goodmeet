import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import SetupCard from '../components/classroom/SetupCard';
import RosterDrawer from '../components/classroom/RosterDrawer';
import ProFeatures from '../components/classroom/ProFeatures';
import ReportsPanel from '../components/classroom/ReportsPanel';
import CreateClassModal from '../components/classroom/CreateClassModal';
import ClassConfirmDialog from '../components/classroom/ClassConfirmDialog';
import MhProBadge from '../components/common/MhProBadge';
import MhBack from '../components/common/MhBack';
import { useGoodmeetAdmin } from './GoodmeetAdminContext';
import { BTN, FIELD, Icon, Monogram, SMALL, SURFACE, Spinner, TEXT, TITLE, Tabs, copyText, inviteLink } from '../components/classroom/ui';
import { isProActive, langString } from '../Helpers';

const { __, sprintf } = wp.i18n;

/*
 * GoodMeet → Classroom.
 *
 * Until Classroom is on and allowed, a three-step setup. After that, the
 * teacher's classes as one list, and under GoodMeet Pro, attendance on a
 * tab of its own. Instructors see the same screen, scoped to their own
 * classes.
 *
 * Settings live on GoodMeet → Settings, under Google Classroom (the rules)
 * and Frontend → Page setup (the pages and who teaches); the gear in the
 * header goes there.
 */

const SETTINGS_URL = 'admin.php?page=goodmeet-settings#/classroom';

function GearGlyph() {
	return (
		<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
			<circle cx="12" cy="12" r="3" />
			<path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
		</svg>
	);
}

function CopyCode( { code } ) {
	const [ copied, setCopied ] = useState( false );

	const copy = ( event ) => {
		event.stopPropagation();

		const done = () => {
			setCopied( true );
			setTimeout( () => setCopied( false ), 1600 );
		};

		/*
		 * The Clipboard API exists only on HTTPS. Plenty of school and local
		 * sites run wp-admin over plain HTTP, where the button would otherwise
		 * do nothing at all, so fall back to a hidden field and execCommand.
		 */
		const fallback = () => {
			const field = document.createElement( 'textarea' );
			field.value = code;
			field.setAttribute( 'readonly', '' );
			field.style.position = 'fixed';
			field.style.opacity = '0';
			document.body.appendChild( field );
			field.select();

			try {
				if ( document.execCommand( 'copy' ) ) {
					done();
				}
			} catch ( e ) {
				/* The code stays visible to copy by hand. */
			}

			document.body.removeChild( field );
		};

		if ( window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText ) {
			navigator.clipboard.writeText( code ).then( done ).catch( fallback );
		} else {
			fallback();
		}
	};

	return (
		<button
			type="button"
			onClick={ copy }
			className="gmt-group gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-h-7 gmt-px-2 -gmt-ml-2 gmt-rounded-md gmt-border-0 gmt-bg-transparent hover:gmt-bg-slate-100 gmt-cursor-pointer gmt-font-mono gmt-text-[12.5px] gmt-text-slate-700"
			aria-label={ sprintf( /* translators: %s: class code. */ __( 'Copy class code %s', 'goodmeet' ), code ) }
		>
			{ code }
			<span className={ copied ? 'gmt-text-emerald-600' : 'gmt-text-slate-400 group-hover:gmt-text-slate-600' }>
				<Icon name={ copied ? 'check' : 'copy' } size={ 13 } />
			</span>
		</button>
	);
}

/*
 * Copy the class's invite link, to share wherever students are: chat, email,
 * a course page. Opening it signs them in to Google and offers "Join class".
 */
function CopyInvite( { course } ) {
	const [ copied, setCopied ] = useState( false );
	const label = copied ? __( 'Invite link copied', 'goodmeet' ) : __( 'Copy invite link', 'goodmeet' );

	return (
		<button
			type="button"
			className={ `${ BTN.ghost } gmt-px-2.5 ${ copied ? 'gmt-text-emerald-600' : '' }` }
			title={ label }
			aria-label={ label }
			onClick={ ( event ) => {
				event.stopPropagation();
				copyText( inviteLink( course ), () => {
					setCopied( true );
					setTimeout( () => setCopied( false ), 1800 );
				} );
			} }
		>
			<Icon name={ copied ? 'check' : 'link' } size={ 15 } />
		</button>
	);
}

const MENU_ITEM = 'gmt-flex gmt-items-center gmt-gap-2.5 gmt-w-full gmt-min-h-9 gmt-px-2.5 gmt-rounded-lg gmt-border-0 gmt-bg-transparent gmt-text-left gmt-text-[13px] gmt-font-medium gmt-no-underline gmt-cursor-pointer focus:gmt-outline-none';
const MENU_TONE = 'gmt-text-slate-700 hover:gmt-bg-slate-100 hover:gmt-text-slate-900 focus:gmt-bg-slate-100 focus:gmt-text-slate-900';

/*
 * The row's "more" menu, with the same keyboard model as All Meetings: arrows
 * move, Home and End jump, Escape closes and gives focus back, Tab leaves.
 */
function RowMenu( { course, pro, onAction } ) {
	const [ open, setOpen ] = useState( false );
	const [ copied, setCopied ] = useState( false );
	const wrapper = useRef( null );
	const trigger = useRef( null );
	const panel = useRef( null );
	const pending = 'PROVISIONED' === course.state;

	const items = () => ( panel.current ? [ ...panel.current.querySelectorAll( '[role="menuitem"]' ) ] : [] );

	const focusItem = ( index ) => {
		const list = items();

		if ( list.length ) {
			list[ ( index + list.length ) % list.length ].focus();
		}
	};

	const close = ( restoreFocus = true ) => {
		setOpen( false );

		if ( restoreFocus && trigger.current ) {
			trigger.current.focus();
		}
	};

	useEffect( () => {
		if ( ! open ) {
			return undefined;
		}

		const raf = window.requestAnimationFrame( () => focusItem( 0 ) );

		const onDocument = ( event ) => {
			if ( wrapper.current && ! wrapper.current.contains( event.target ) ) {
				close( false );
			}
		};

		const onKey = ( event ) => {
			const at = items().indexOf( document.activeElement );
			const moves = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 };

			if ( 'Escape' === event.key ) {
				event.preventDefault();
				close();
			} else if ( 'Tab' === event.key ) {
				close( false );
			} else if ( event.key in moves ) {
				event.preventDefault();
				focusItem( moves[ event.key ] );
			}
		};

		document.addEventListener( 'mousedown', onDocument );
		document.addEventListener( 'keydown', onKey );

		return () => {
			window.cancelAnimationFrame( raf );
			document.removeEventListener( 'mousedown', onDocument );
			document.removeEventListener( 'keydown', onKey );
		};
	}, [ open ] );

	const pick = ( action ) => {
		close( false );
		onAction( action, course );
	};

	return (
		<div className="gmt-relative" ref={ wrapper }>
			<button
				type="button"
				ref={ trigger }
				className={ `${ BTN.ghost } gmt-px-2.5 ${ open ? 'gmt-bg-slate-100 gmt-text-slate-900' : '' }` }
				aria-haspopup="menu"
				aria-expanded={ open }
				title={ __( 'More actions', 'goodmeet' ) }
				onClick={ () => ( open ? close() : setOpen( true ) ) }
			>
				<Icon name="more" size={ 16 } />
				<span className="gmt-sr-only">
					{ sprintf( /* translators: %s: class name. */ __( 'More actions for %s', 'goodmeet' ), course.name ) }
				</span>
			</button>

			{ open && (
				<div
					ref={ panel }
					role="menu"
					aria-label={ sprintf( /* translators: %s: class name. */ __( 'Actions for %s', 'goodmeet' ), course.name ) }
					className="gmt-absolute gmt-right-0 gmt-top-[calc(100%+6px)] gmt-z-20 gmt-w-[220px] gmt-p-1.5 gmt-rounded-xl gmt-bg-white gmt-shadow-[0_12px_32px_rgba(13,21,38,0.14),inset_0_0_0_1px_#E5E7EB]"
				>
					{ course.code && (
						<button
							type="button"
							role="menuitem"
							className={ `${ MENU_ITEM } ${ MENU_TONE }` }
							onClick={ () => copyText( course.code, () => {
								setCopied( true );
								setTimeout( () => {
									setCopied( false );
									close();
								}, 900 );
							} ) }
						>
							<span className={ copied ? 'gmt-text-emerald-600' : 'gmt-text-slate-400' }><Icon name={ copied ? 'check' : 'copy' } size={ 15 } /></span>
							{ copied ? __( 'Class code copied', 'goodmeet' ) : __( 'Copy class code', 'goodmeet' ) }
						</button>
					) }
					{ course.link && (
						<a role="menuitem" className={ `${ MENU_ITEM } ${ MENU_TONE }` } href={ course.link } target="_blank" rel="noopener noreferrer" onClick={ () => close() }>
							<span className="gmt-text-slate-400"><Icon name="external" size={ 15 } /></span>
							{ __( 'Open in Classroom', 'goodmeet' ) }
						</a>
					) }

					{ pro && (
						<>
							<div className="gmt-h-px gmt-my-1.5 gmt-mx-1 gmt-bg-slate-100" role="separator" />
							{ ! pending && (
								<button type="button" role="menuitem" className={ `${ MENU_ITEM } ${ MENU_TONE }` } onClick={ () => pick( 'archive' ) }>
									<span className="gmt-text-slate-400"><Icon name="archive" size={ 15 } /></span>
									{ __( 'Archive class', 'goodmeet' ) }
								</button>
							) }
							<button type="button" role="menuitem" className={ `${ MENU_ITEM } gmt-text-red-600 hover:gmt-bg-red-50 hover:gmt-text-red-700 focus:gmt-bg-red-50 focus:gmt-text-red-700` } onClick={ () => pick( 'delete' ) }>
								<Icon name="trash" size={ 15 } />
								{ __( 'Delete class', 'goodmeet' ) }
							</button>
						</>
					) }
				</div>
			) }
		</div>
	);
}

function ClassRow( { course, pro, onStudents, onAction } ) {
	const detail = [ course.section, course.room ].filter( Boolean ).join( ' · ' );
	/* Created through the API but not yet accepted by its owner in Classroom. */
	const pending = 'PROVISIONED' === course.state;

	return (
		<li className="gmt-grid gmt-grid-cols-1 sm:gmt-grid-cols-[minmax(0,1fr)_auto] md:gmt-grid-cols-[minmax(0,1fr)_150px_230px] gmt-items-center gmt-gap-4 gmt-px-5 gmt-py-3.5 gmt-shadow-[inset_0_1px_0_#EEF0F3] first:gmt-shadow-none last:gmt-rounded-b-xl hover:gmt-bg-slate-50">
			<div className="gmt-flex gmt-items-center gmt-gap-3 gmt-min-w-0">
				<Monogram text={ course.name } size={ 34 } />
				<div className="gmt-min-w-0">
					<p className={ `${ TITLE } gmt-flex gmt-items-center gmt-gap-2 gmt-min-w-0` }>
						<span className="gmt-truncate">{ course.name }</span>
						{ pending && (
							<span className="gmt-inline-flex gmt-flex-none gmt-items-center gmt-h-5 gmt-px-2 gmt-rounded-full gmt-bg-amber-50 gmt-text-amber-800 gmt-text-[11.5px] gmt-font-medium gmt-shadow-[inset_0_0_0_1px_#FDE68A]">
								{ __( 'Not accepted', 'goodmeet' ) }
							</span>
						) }
					</p>
					<p className={ `${ SMALL } gmt-truncate` }>{ detail || __( 'No section', 'goodmeet' ) }</p>
				</div>
			</div>

			<div className="gmt-hidden md:gmt-block">
				{ course.code ? <CopyCode code={ course.code } /> : <span className={ SMALL }>—</span> }
			</div>

			<div className="gmt-flex gmt-items-center gmt-justify-start sm:gmt-justify-end gmt-gap-1">
				<button type="button" className={ BTN.secondary } onClick={ () => onStudents( course ) }>
					<Icon name="users" size={ 15 } />
					{ __( 'Students', 'goodmeet' ) }
				</button>
				{ course.link && <CopyInvite course={ course } /> }
				{ pro && (
					<button type="button" className={ `${ BTN.ghost } gmt-px-2.5` } title={ __( 'Edit class', 'goodmeet' ) } onClick={ () => onAction( 'edit', course ) }>
						<Icon name="pencil" size={ 15 } />
						<span className="gmt-sr-only">{ sprintf( /* translators: %s: class name. */ __( 'Edit %s', 'goodmeet' ), course.name ) }</span>
					</button>
				) }
				<RowMenu course={ course } pro={ pro } onAction={ onAction } />
			</div>

			{ pending && (
				<div className="gmt-col-span-full gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-x-3 gmt-gap-y-2 gmt-px-3.5 gmt-py-2.5 gmt-rounded-[10px] gmt-bg-amber-50 gmt-shadow-[inset_0_0_0_1px_#FDE68A]" role="status">
					<span className="gmt-flex-none gmt-text-amber-600" aria-hidden="true">
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
					</span>
					<p className="gmt-m-0 gmt-flex-1 gmt-min-w-[220px] gmt-text-[13px] gmt-leading-5 gmt-text-amber-900">
						<strong className="gmt-font-semibold">{ __( 'Waiting to be accepted.', 'goodmeet' ) }</strong>{ ' ' }
						{ __( 'Accept this class in Google Classroom to make it active. Students can’t join until then.', 'goodmeet' ) }
					</p>
					{ course.link && (
						<a
							className="gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-h-8 gmt-px-3 gmt-rounded-lg gmt-bg-white gmt-no-underline gmt-text-[12.5px] gmt-font-semibold gmt-text-amber-900 gmt-shadow-[inset_0_0_0_1px_#FCD34D] hover:gmt-bg-amber-100 hover:gmt-text-amber-900 focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-amber-600"
							href={ course.link }
							target="_blank"
							rel="noopener noreferrer"
						>
							{ __( 'Accept in Classroom', 'goodmeet' ) }
							<Icon name="external" size={ 13 } />
						</a>
					) }
				</div>
			) }
		</li>
	);
}

/*
 * An instructor's Google account, when the site lets instructors use their own.
 */
function AccountCard( { me } ) {
	if ( ! me || ! me.instructor || 'school' === me.mode ) {
		return null;
	}

	return (
		<div className={ `${ SURFACE } gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-4 gmt-px-5 gmt-py-4` }>
			<div className="gmt-min-w-0 gmt-flex-1">
				<p className={ TITLE }>{ me.email ? __( 'Google account', 'goodmeet' ) : __( 'Connect your Google account', 'goodmeet' ) }</p>
				<p className={ SMALL }>
					{ me.email
						? sprintf( /* translators: %s: Google email. */ __( 'Connected as %s. Classes you create belong to this account.', 'goodmeet' ), me.email )
						: 'own' === me.mode
							? __( 'Your classes live in your own Google Classroom. Connect once to manage them here.', 'goodmeet' )
							: __( 'You are using the school account. Connect your own to use your own classes instead.', 'goodmeet' ) }
				</p>
			</div>
			{ me.connect_url && (
				<a className={ me.email ? BTN.secondary : BTN.primary } href={ me.connect_url }>
					{ me.email ? __( 'Reconnect', 'goodmeet' ) : __( 'Connect Google', 'goodmeet' ) }
				</a>
			) }
		</div>
	);
}

/*
 * `view` shows one section ('classes' or 'reports') without the page header
 * and tab bar, for a page that already has its own navigation. `createUrl`
 * is where the "create a meeting" hint links to. `backTo` is a router path:
 * when set (the screen opened inside the meetings app), the page starts with
 * the same way back the meeting form has.
 */
export default function ClassroomApp( { view = '', createUrl = '', backTo = '' } = {} ) {
	const [ status, setStatus ] = useState( null );
	const [ me, setMe ] = useState( null );
	const [ courses, setCourses ] = useState( [] );
	const [ coursesState, setCoursesState ] = useState( 'idle' );
	const [ coursesError, setCoursesError ] = useState( '' );
	const [ busy, setBusy ] = useState( false );
	const [ roster, setRoster ] = useState( null );
	const [ query, setQuery ] = useState( '' );
	const [ creating, setCreating ] = useState( false );
	const [ editing, setEditing ] = useState( null );
	const [ confirm, setConfirm ] = useState( null );
	const [ tab, setTab ] = useState( view || 'classes' );
	const bare = !! view;
	const pro = isProActive();
	const { openProModal } = useGoodmeetAdmin();

	/* Who is looking. GoodMeet Pro describes the user; without it, the site admin. */
	const user = ( typeof window !== 'undefined' && window.goodmeetClassroomUser ) || null;
	const instructor = !! ( pro && user && user.can_teach && ! user.admin );

	const loadStatus = useCallback( () => {
		if ( instructor ) {
			return wp.apiFetch( { path: '/goodmeet-pro/v1/classroom/me' } )
				.then( ( info ) => {
					setMe( info );
					setStatus( { enabled: info.enabled, connected: info.connected, granted: info.connected } );
				} )
				.catch( () => setStatus( { enabled: false, connected: false, granted: false } ) );
		}

		if ( pro ) {
			wp.apiFetch( { path: '/goodmeet-pro/v1/classroom/me' } ).then( setMe ).catch( () => {} );
		}

		return wp.apiFetch( { path: '/goodmeet/v2/classroom/status' } )
			.then( setStatus )
			.catch( () => setStatus( { enabled: false, connected: false, granted: false } ) );
	}, [ instructor, pro ] );

	const loadCourses = useCallback( ( refresh = false, silent = false ) => {
		if ( ! silent ) {
			setCoursesState( 'loading' );
		}
		const base = pro ? '/goodmeet-pro/v1/classroom/my-courses' : '/goodmeet/v2/classroom/courses';

		wp.apiFetch( { path: `${ base }${ refresh ? '?refresh=1' : '' }` } )
			.then( ( list ) => {
				setCourses( Array.isArray( list ) ? list : [] );
				setCoursesState( 'ready' );
			} )
			.catch( ( err ) => {
				if ( silent ) {
					return;
				}

				setCoursesError( err && err.message ? err.message : '' );
				setCoursesState( 'error' );
			} );
	}, [ pro ] );

	useEffect( () => {
		loadStatus();
	}, [ loadStatus ] );

	const ready = !! ( status && status.enabled && status.granted );

	useEffect( () => {
		if ( ready ) {
			loadCourses();
		}
	}, [ ready, loadCourses ] );

	/*
	 * A class waiting to be accepted is accepted in Google Classroom, in
	 * another tab. When the teacher comes back, ask Google again instead of
	 * showing the cached list, so the class turns active without a manual
	 * refresh. At most once every 10 seconds.
	 */
	const waiting = courses.some( ( c ) => 'PROVISIONED' === c.state );

	useEffect( () => {
		if ( ! waiting ) {
			return undefined;
		}

		let last = 0;

		const onBack = () => {
			if ( 'visible' !== document.visibilityState || Date.now() - last < 10000 ) {
				return;
			}

			last = Date.now();
			loadCourses( true, true );
		};

		document.addEventListener( 'visibilitychange', onBack );
		window.addEventListener( 'focus', onBack );

		return () => {
			document.removeEventListener( 'visibilitychange', onBack );
			window.removeEventListener( 'focus', onBack );
		};
	}, [ waiting, loadCourses ] );

	const toggle = ( enabled ) => {
		setBusy( true );
		wp.apiFetch( { path: '/goodmeet/v2/classroom/settings', method: 'POST', data: { enabled } } )
			.then( ( next ) => {
				setStatus( next );
				toast.success( enabled ? __( 'Google Classroom is on.', 'goodmeet' ) : __( 'Google Classroom is off. Existing class posts stay in Classroom.', 'goodmeet' ) );
			} )
			.catch( ( err ) => toast.error( err && err.message ? err.message : __( 'Could not save.', 'goodmeet' ) ) )
			.finally( () => setBusy( false ) );
	};

	/* Row actions: edit opens the class form, archive and delete ask first. */
	const onAction = ( action, course ) => {
		if ( 'edit' === action ) {
			setEditing( course );
		} else {
			setConfirm( { action, course } );
		}
	};

	const needle = query.trim().toLowerCase();
	const shown = needle
		? courses.filter( ( c ) => `${ c.name } ${ c.section } ${ c.room }`.toLowerCase().includes( needle ) )
		: courses;

	const tabs = [
		{ id: 'classes', label: __( 'Classes', 'goodmeet' ), count: 'ready' === coursesState ? courses.length : undefined },
		{ id: 'reports', label: __( 'Attendance', 'goodmeet' ) },
	];

	const classes = (
		<section className="gmt-flex gmt-flex-col gmt-gap-3" aria-label={ __( 'Classes', 'goodmeet' ) }>
			<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-justify-between gmt-gap-3">
				<label className="gmt-relative gmt-w-full sm:gmt-w-[280px]">
					<span className="gmt-sr-only">{ __( 'Search classes', 'goodmeet' ) }</span>
					<span className="gmt-absolute gmt-left-3 gmt-top-1/2 -gmt-translate-y-1/2 gmt-text-slate-400 gmt-pointer-events-none"><Icon name="search" size={ 15 } /></span>
					<input
						type="search"
						value={ query }
						onChange={ ( e ) => setQuery( e.target.value ) }
						placeholder={ __( 'Search classes', 'goodmeet' ) }
						className={ `${ FIELD } gmt-w-full gmt-pl-9` }
					/>
				</label>
				<div className="gmt-flex gmt-items-center gmt-gap-2">
					<button type="button" className={ `${ BTN.ghost } gmt-px-2.5` } onClick={ () => loadCourses( true ) } disabled={ 'loading' === coursesState } title={ __( 'Refresh from Google Classroom', 'goodmeet' ) }>
						<Icon name="refresh" size={ 15 } />
						<span className="gmt-sr-only">{ __( 'Refresh from Google Classroom', 'goodmeet' ) }</span>
					</button>
					{ pro ? (
						<button type="button" className={ BTN.primary } onClick={ () => setCreating( true ) }>
							<Icon name="plus" size={ 15 } />
							{ __( 'New class', 'goodmeet' ) }
						</button>
					) : (
						<button type="button" className={ BTN.secondary } onClick={ openProModal }>
							<Icon name="plus" size={ 15 } />
							{ __( 'New class', 'goodmeet' ) }
							<MhProBadge />
						</button>
					) }
				</div>
			</div>

			{ /* No overflow-hidden: the row menu must be able to open past the last row. */ }
			<div className={ SURFACE }>
				<div className="gmt-hidden md:gmt-grid gmt-grid-cols-[minmax(0,1fr)_150px_230px] gmt-gap-4 gmt-px-5 gmt-py-2.5 gmt-rounded-t-xl gmt-bg-slate-50 gmt-shadow-[inset_0_-1px_0_#EEF0F3]">
					<span className="gmt-text-[12px] gmt-font-medium gmt-text-slate-500">{ __( 'Class', 'goodmeet' ) }</span>
					<span className="gmt-text-[12px] gmt-font-medium gmt-text-slate-500">{ __( 'Class code', 'goodmeet' ) }</span>
					<span />
				</div>

				{ 'loading' === coursesState && (
					<ul className="gmt-m-0 gmt-p-0 gmt-list-none" aria-hidden="true">
						{ [ 0, 1, 2 ].map( ( i ) => (
							<li key={ i } className="gmt-flex gmt-items-center gmt-gap-3 gmt-px-5 gmt-py-4 gmt-shadow-[inset_0_1px_0_#EEF0F3] first:gmt-shadow-none">
								<span className="gmt-w-[34px] gmt-h-[34px] gmt-rounded-lg gmt-bg-slate-100 gmt-animate-pulse motion-reduce:gmt-animate-none" />
								<span className="gmt-flex-1 gmt-grid gmt-gap-1.5">
									<span className="gmt-h-3 gmt-w-40 gmt-rounded gmt-bg-slate-100 gmt-animate-pulse motion-reduce:gmt-animate-none" />
									<span className="gmt-h-2.5 gmt-w-24 gmt-rounded gmt-bg-slate-100 gmt-animate-pulse motion-reduce:gmt-animate-none" />
								</span>
							</li>
						) ) }
					</ul>
				) }

				{ 'error' === coursesState && (
					<div className="gmt-px-5 gmt-py-6" role="alert">
						<p className={ TITLE }>{ __( 'Could not read your classes from Google Classroom', 'goodmeet' ) }</p>
						<p className={ `${ TEXT } gmt-mt-1` }>{ __( 'If your school manages Google accounts, its admin may need to allow this app. Then refresh.', 'goodmeet' ) }</p>
						{ coursesError && <p className="gmt-m-0 gmt-mt-2 gmt-font-mono gmt-text-[11.5px] gmt-text-slate-500 gmt-break-words">{ coursesError }</p> }
					</div>
				) }

				{ 'ready' === coursesState && ! courses.length && (
					<div className="gmt-px-5 gmt-py-12 gmt-text-center">
						<p className={ TITLE }>{ __( 'No active classes yet', 'goodmeet' ) }</p>
						<p className={ `${ TEXT } gmt-mt-1` }>
							{ pro ? __( 'Create one with “New class”, or create it in Google Classroom and refresh.', 'goodmeet' ) : __( 'Create a class in Google Classroom, then refresh.', 'goodmeet' ) }
						</p>
					</div>
				) }

				{ 'ready' === coursesState && courses.length > 0 && (
					<ul className="gmt-m-0 gmt-p-0 gmt-list-none">
						{ shown.map( ( course ) => (
							<ClassRow key={ course.id } course={ course } pro={ pro } onStudents={ setRoster } onAction={ onAction } />
						) ) }
						{ ! shown.length && <li className={ `${ SMALL } gmt-px-5 gmt-py-6 gmt-text-center` }>{ __( 'No class matches that search.', 'goodmeet' ) }</li> }
					</ul>
				) }
			</div>

			<p className={ SMALL }>
				{ __( 'To post a meeting to a class, pick the class in the Access step of the meeting form.', 'goodmeet' ) }
				{ ( createUrl || ! instructor ) && (
					<>
						{ ' ' }
						<a className={ BTN.link } href={ createUrl || 'admin.php?page=goodmeet#/meeting/create' }>{ __( 'Create a meeting', 'goodmeet' ) }</a>
					</>
				) }
			</p>
		</section>
	);

	return (
		<div className="gmt-tw">
			<div className={ bare ? 'gmt-box-border' : 'gmt-box-border gmt-max-w-[1120px] gmt-mx-auto gmt-px-[var(--gmt-page-gutter,24px)] gmt-pt-6 gmt-pb-16' }>
				{ backTo && <MhBack to={ backTo } label={ langString( 'all_meetings' ) } /> }

				{ ! bare && (
				<header className="gmt-flex gmt-flex-wrap gmt-items-end gmt-justify-between gmt-gap-4 gmt-mb-6">
					<div className="gmt-min-w-0">
						<h1 className="gmt-m-0 gmt-text-[22px] gmt-font-semibold gmt-leading-7 gmt-tracking-[-0.02em] gmt-text-slate-900">
							{ instructor ? __( 'Live classes', 'goodmeet' ) : __( 'Google Classroom', 'goodmeet' ) }
						</h1>
						<p className={ `${ TEXT } gmt-mt-1` }>
							{ instructor ? __( 'Your classes, students and attendance.', 'goodmeet' ) : __( 'Post meetings to your classes, manage students and track attendance.', 'goodmeet' ) }
						</p>
					</div>
					{ /* Only the way to settings. The connection shows when it needs
					     attention (the setup card), and switching Classroom off lives in
					     Settings, away from the screen people work in every day. */ }
					{ ! instructor && (
						<div className="gmt-flex gmt-items-center gmt-gap-3">
							{ ! instructor && (
								<a className={ `${ BTN.secondary } gmt-h-8 gmt-text-[12.5px]` } href={ SETTINGS_URL }>
									<GearGlyph />
									{ __( 'Settings', 'goodmeet' ) }
								</a>
							) }
						</div>
					) }
				</header>
				) }

				<div className="gmt-flex gmt-flex-col gmt-gap-5">
					{ ! status && (
						<div className={ `${ SURFACE } gmt-flex gmt-items-center gmt-gap-2 gmt-px-5 gmt-py-4` }>
							<Spinner />
							<span className={ SMALL }>{ __( 'Checking the Google connection…', 'goodmeet' ) }</span>
						</div>
					) }

					{ instructor && ( ! bare || ( status && ! ready ) ) && <AccountCard me={ me } /> }

					{ status && ! ready && ! instructor && <SetupCard status={ status } busy={ busy } onToggle={ toggle } /> }

					{ status && ! ready && instructor && me && ! me.uses_own && (
						<div className={ `${ SURFACE } gmt-px-5 gmt-py-12 gmt-text-center` }>
							<p className={ TITLE }>{ __( 'Google Classroom is not ready yet', 'goodmeet' ) }</p>
							<p className={ `${ TEXT } gmt-mt-1` }>{ __( 'The site admin still has to finish the Google Classroom setup.', 'goodmeet' ) }</p>
						</div>
					) }

					{ ready && pro && ! bare && <Tabs tabs={ tabs } active={ tab } onChange={ setTab } label={ __( 'Classroom sections', 'goodmeet' ) } /> }

					{ ready && ( ! pro || 'classes' === tab ) && classes }
					{ ready && pro && 'reports' === tab && <ReportsPanel courses={ courses } admin={ ! instructor } /> }

					{ ! pro && <ProFeatures /> }
				</div>
			</div>

			{ roster && <RosterDrawer course={ roster } onClose={ () => setRoster( null ) } admin={ ! instructor } /> }

			{ creating && (
				<CreateClassModal
					onClose={ () => setCreating( false ) }
					onCreated={ ( course ) => {
						setCreating( false );
						toast.success(
							course && 'PROVISIONED' === course.state
								? __( 'Class created. Accept it in Google Classroom to make it active.', 'goodmeet' )
								: __( 'Class created in Google Classroom.', 'goodmeet' )
						);
						loadCourses( true );
					} }
				/>
			) }

			{ editing && (
				<CreateClassModal
					course={ editing }
					onClose={ () => setEditing( null ) }
					onCreated={ ( updated ) => {
						setEditing( null );
						setCourses( ( list ) => list.map( ( c ) => ( c.id === updated.id ? { ...c, ...updated } : c ) ) );
						toast.success( __( 'Class saved.', 'goodmeet' ) );
					} }
				/>
			) }

			{ confirm && (
				<ClassConfirmDialog
					course={ confirm.course }
					action={ confirm.action }
					onClose={ () => setConfirm( null ) }
					onDone={ ( action ) => {
						const gone = confirm.course.id;
						setConfirm( null );
						setCourses( ( list ) => list.filter( ( c ) => c.id !== gone ) );
						toast.success( 'delete' === action ? __( 'Class deleted from Google Classroom.', 'goodmeet' ) : __( 'Class archived. Restore it any time in Google Classroom.', 'goodmeet' ) );
					} }
				/>
			) }

			<ToastContainer position="top-right" autoClose={ 3000 } theme="light" style={ { marginTop: '30px' } } />
		</div>
	);
}
