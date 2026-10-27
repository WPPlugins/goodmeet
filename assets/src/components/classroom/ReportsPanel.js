import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RING } from '../common/tokens';
import { toast } from 'react-toastify';

import { BTN, FIELD, Icon, Monogram, SMALL, SURFACE, Spinner, Status, TEXT, TITLE } from './ui';

const { __, _n, sprintf } = wp.i18n;

/*
 * Attendance and reports. GoodMeet Pro only; every request goes to Pro's
 * routes. Attendance is read from Google Meet after each session ends.
 */

const BASE = '/goodmeet-pro/v1/classroom/';

const STATUS = {
	present: { label: __( 'Present', 'goodmeet' ), tone: 'good' },
	late: { label: __( 'Late', 'goodmeet' ), tone: 'warn' },
	absent: { label: __( 'Absent', 'goodmeet' ), tone: 'bad' },
	guest: { label: __( 'Not on class list', 'goodmeet' ), tone: 'idle' },
};

const CARD = `${ SURFACE } gmt-p-5`;
const TH = 'gmt-text-left gmt-px-5 gmt-py-2.5 gmt-text-[12px] gmt-font-medium gmt-text-slate-500 gmt-bg-slate-50 gmt-shadow-[inset_0_-1px_0_#EEF0F3]';
const TD = 'gmt-px-5 gmt-py-3 gmt-text-[13.5px] gmt-text-slate-800 gmt-shadow-[inset_0_1px_0_#EEF0F3] gmt-whitespace-nowrap';
const SEG = 'gmt-inline-flex gmt-items-center gmt-h-8 gmt-px-3 gmt-rounded-md gmt-border-0 gmt-cursor-pointer gmt-text-[13px] gmt-font-medium';
const SEG_ON = 'gmt-bg-white gmt-text-slate-900 gmt-shadow-[0_1px_2px_rgba(15,23,42,0.08),0_0_0_1px_rgba(15,23,42,0.06)]';
const SEG_OFF = 'gmt-bg-transparent gmt-text-slate-500 hover:gmt-text-slate-800';

/* A date as YYYY-MM-DD in the viewer's own time zone, for the date inputs. */
const iso = ( d ) => `${ d.getFullYear() }-${ String( d.getMonth() + 1 ).padStart( 2, '0' ) }-${ String( d.getDate() ).padStart( 2, '0' ) }`;

/* A time for the spreadsheet: sortable and readable, in local time. */
const csvTime = ( value ) => {
	if ( ! value ) {
		return '';
	}

	const d = new Date( value );

	return `${ iso( d ) } ${ String( d.getHours() ).padStart( 2, '0' ) }:${ String( d.getMinutes() ).padStart( 2, '0' ) }`;
};

const clock = ( value ) => ( value ? new Date( value ).toLocaleTimeString( undefined, { timeStyle: 'short' } ) : '' );

/* Quick periods; picking dates by hand turns into "custom". */
const PERIODS = [
	{ id: 'today', label: __( 'Today', 'goodmeet' ) },
	{ id: '7', label: __( 'Last 7 days', 'goodmeet' ) },
	{ id: '30', label: __( 'Last 30 days', 'goodmeet' ) },
	{ id: 'month', label: __( 'This month', 'goodmeet' ) },
	{ id: '90', label: __( 'Last 90 days', 'goodmeet' ) },
	{ id: 'custom', label: __( 'Custom', 'goodmeet' ) },
];

function periodRange( id ) {
	const now = new Date();

	if ( 'today' === id ) {
		return [ iso( now ), iso( now ) ];
	}

	if ( 'month' === id ) {
		return [ iso( new Date( now.getFullYear(), now.getMonth(), 1 ) ), iso( now ) ];
	}

	const days = parseInt( id, 10 ) || 30;

	return [ iso( new Date( now.getFullYear(), now.getMonth(), now.getDate() - ( days - 1 ) ) ), iso( now ) ];
}

/* The most lines the attendee report returns; Pro caps it at the same number. */
const ROW_LIMIT = 5000;

function Rate( { value } ) {
	/* No one from the class list was expected, so there is no rate to show. */
	if ( null === value ) {
		return <span className="gmt-text-[13px] gmt-text-slate-400">—</span>;
	}

	/* One colour for the bar; the number carries the meaning. */
	const tone = value >= 60 ? 'gmt-bg-slate-800' : 'gmt-bg-red-500';

	return (
		<span className="gmt-inline-flex gmt-items-center gmt-gap-2">
			<span className="gmt-inline-block gmt-w-16 gmt-h-1 gmt-rounded-full gmt-bg-slate-100 gmt-overflow-hidden" aria-hidden="true">
				<span className={ `gmt-block gmt-h-full gmt-rounded-full ${ tone }` } style={ { width: `${ Math.max( 0, Math.min( 100, value ) ) }%` } } />
			</span>
			<span className="gmt-text-[13px] gmt-tabular-nums gmt-text-slate-700">{ value }%</span>
		</span>
	);
}

function Chip( { status } ) {
	const s = STATUS[ status ] || STATUS.guest;

	return <Status tone={ s.tone }>{ s.label }</Status>;
}

function when( isoString ) {
	if ( ! isoString ) {
		return '—';
	}

	const d = new Date( isoString );

	return d.toLocaleString( undefined, { dateStyle: 'medium', timeStyle: 'short' } );
}

function toCsv( rows, columns ) {
	const esc = ( v ) => {
		const s = String( null === v || undefined === v ? '' : v );
		/* Leading =,+,-,@ would run as a formula in a spreadsheet. */
		const safe = /^[=+\-@]/.test( s ) ? `'${ s }` : s;

		return /[",\n]/.test( safe ) ? `"${ safe.replace( /"/g, '""' ) }"` : safe;
	};

	return [ columns.map( ( c ) => esc( c.label ) ).join( ',' ), ...rows.map( ( r ) => columns.map( ( c ) => esc( c.value( r ) ) ).join( ',' ) ) ].join( '\n' );
}

function download( name, text ) {
	const blob = new Blob( [ '﻿' + text ], { type: 'text/csv;charset=utf-8' } );
	const url = URL.createObjectURL( blob );
	const a = document.createElement( 'a' );
	a.href = url;
	a.download = name;
	document.body.appendChild( a );
	a.click();
	document.body.removeChild( a );
	setTimeout( () => URL.revokeObjectURL( url ), 1000 );
}

function SessionDrawer( { session, onClose } ) {
	const [ rows, setRows ] = useState( null );

	useEffect( () => {
		wp.apiFetch( { path: `${ BASE }reports/session?meeting=${ session.meeting_id }&record=${ encodeURIComponent( session.record ) }` } )
			.then( setRows )
			.catch( () => setRows( [] ) );

		const onKey = ( e ) => 'Escape' === e.key && onClose();
		document.addEventListener( 'keydown', onKey );

		return () => document.removeEventListener( 'keydown', onKey );
	}, [ session, onClose ] );

	const columns = [
		{ label: __( 'Name', 'goodmeet' ), value: ( r ) => r.name },
		{ label: __( 'Email', 'goodmeet' ), value: ( r ) => r.email },
		{ label: __( 'Status', 'goodmeet' ), value: ( r ) => ( STATUS[ r.status ] || STATUS.guest ).label },
		{ label: __( 'Joined', 'goodmeet' ), value: ( r ) => csvTime( r.joined ) },
		{ label: __( 'Left', 'goodmeet' ), value: ( r ) => csvTime( r.left ) },
		{ label: __( 'Minutes', 'goodmeet' ), value: ( r ) => r.minutes },
	];

	return (
		<div className="gmt-fixed gmt-inset-0 gmt-z-[100000] gmt-flex gmt-justify-end">
			<button type="button" tabIndex={ -1 } aria-label={ __( 'Close', 'goodmeet' ) } onClick={ onClose } className="gmt-absolute gmt-inset-0 gmt-border-0 gmt-p-0 gmt-bg-slate-900/30 gmt-cursor-default" />
			<aside role="dialog" aria-modal="true" aria-labelledby="gmt-cr-session-title" className="gmt-relative gmt-flex gmt-flex-col gmt-w-full gmt-max-w-[560px] gmt-h-full gmt-bg-white gmt-shadow-[-24px_0_48px_-24px_rgba(15,23,42,0.25),0_0_0_1px_rgba(15,23,42,0.06)]">
				<header className="gmt-flex gmt-items-start gmt-gap-3 gmt-px-5 gmt-pt-5 gmt-pb-4 gmt-shadow-[inset_0_-1px_0_#EEF0F3]">
					<div className="gmt-min-w-0 gmt-flex-1">
						<h2 id="gmt-cr-session-title" className={ TITLE }>{ session.title }</h2>
						<p className={ SMALL }>{ when( session.started ) }</p>
					</div>
					{ rows && rows.length > 0 && (
						<button type="button" className={ `${ BTN.secondary } gmt-min-h-9 gmt-px-3` } onClick={ () => download( `attendance-${ session.meeting_id }.csv`, toCsv( rows, columns ) ) }>
							{ __( 'CSV', 'goodmeet' ) }
						</button>
					) }
					<button type="button" autoFocus className={ `${ BTN.ghost } gmt-px-2.5` } onClick={ onClose } aria-label={ __( 'Close', 'goodmeet' ) }>
						<Icon name="close" />
					</button>
				</header>
				<div className="gmt-grid gmt-grid-cols-4 gmt-gap-2 gmt-px-5 gmt-py-4">
					{ [ [ 'present', session.present ], [ 'late', session.late ], [ 'absent', session.absent ], [ 'guest', session.guests ] ].map( ( [ key, n ] ) => (
						<div key={ key } className="gmt-px-3 gmt-py-2">
							<p className="gmt-m-0"><Status tone={ STATUS[ key ].tone }>{ STATUS[ key ].label }</Status></p>
							<p className="gmt-m-0 gmt-mt-0.5 gmt-text-[20px] gmt-font-semibold gmt-tabular-nums gmt-text-slate-900">{ n }</p>
						</div>
					) ) }
				</div>
				<div className="gmt-flex-1 gmt-overflow-y-auto gmt-px-3 gmt-pb-4">
					{ ! rows && <p className={ `${ SMALL } gmt-flex gmt-items-center gmt-gap-2 gmt-px-2 gmt-py-6` }><Spinner /> { __( 'Loading…', 'goodmeet' ) }</p> }
					{ rows && (
						<ul className="gmt-m-0 gmt-p-0 gmt-list-none">
							{ rows.map( ( r, i ) => (
								<li key={ i } className="gmt-flex gmt-items-center gmt-gap-3 gmt-px-2 gmt-py-2.5 gmt-rounded-lg hover:gmt-bg-slate-50">
									<Monogram text={ r.name } size={ 30 } />
									<span className="gmt-min-w-0 gmt-flex-1">
										<span className="gmt-block gmt-truncate gmt-text-[13.5px] gmt-font-medium gmt-text-slate-900">{ r.name || __( 'Unknown', 'goodmeet' ) }</span>
										<span className="gmt-block gmt-truncate gmt-text-[12px] gmt-text-slate-500">
											{ r.email && `${ r.email } · ` }
											{ r.joined && r.left && sprintf( /* translators: 1: join time, 2: leave time, 3: minutes. */ __( 'Joined %1$s · left %2$s · %3$d min', 'goodmeet' ), clock( r.joined ), clock( r.left ), r.minutes ) }
											{ r.joined && ! r.left && sprintf( /* translators: 1: time, 2: minutes. */ __( 'Joined %1$s · %2$d min', 'goodmeet' ), clock( r.joined ), r.minutes ) }
											{ ! r.joined && __( 'Did not join', 'goodmeet' ) }
										</span>
									</span>
									<Chip status={ r.status } />
								</li>
							) ) }
						</ul>
					) }
				</div>
			</aside>
		</div>
	);
}

/*
 * A compact filter: "Class: All classes" in one pill. A real <select> sits on
 * top, invisible, so keyboard, screen readers and mobile pickers work as usual.
 * The pill turns blue while it filters, so active filters read at a glance.
 */
function PillSelect( { label, value, onChange, options, allLabel } ) {
	const active = '' !== value && undefined !== value;
	const current = options.find( ( o ) => String( o.value ) === String( value ) );

	return (
		<label className={ `gmt-relative gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-h-9 gmt-max-w-full gmt-pl-3 gmt-pr-2.5 gmt-rounded-lg gmt-text-[13px] gmt-cursor-pointer gmt-whitespace-nowrap focus-within:gmt-shadow-[inset_0_0_0_1.5px_#188038] ${ active ? 'gmt-bg-brand-50 gmt-text-brand gmt-shadow-[inset_0_0_0_1px_rgba(24,128,56,0.35)]' : 'gmt-bg-white gmt-text-slate-700 gmt-shadow-[inset_0_0_0_1px_#D1D5DB] hover:gmt-shadow-[inset_0_0_0_1px_#9CA3AF]' }` }>
			<span className={ active ? 'gmt-text-brand-700' : 'gmt-text-slate-500' }>{ label }</span>
			<span className="gmt-font-medium gmt-truncate gmt-max-w-[150px]">{ current ? current.label : allLabel }</span>
			<Icon name="down" size={ 14 } />
			<select
				value={ value }
				onChange={ ( e ) => onChange( e.target.value ) }
				aria-label={ label }
				className="gmt-absolute gmt-inset-0 gmt-w-full gmt-h-full gmt-opacity-0 gmt-cursor-pointer"
			>
				<option value="">{ allLabel }</option>
				{ options.map( ( o ) => <option key={ o.value } value={ o.value }>{ o.label }</option> ) }
			</select>
		</label>
	);
}

const shortDate = ( value ) => new Date( `${ value }T00:00:00` ).toLocaleDateString( undefined, { month: 'short', day: 'numeric' } );

/*
 * One control for the date range: presets for the usual questions, two date
 * fields for anything else. Opens as a popover; Escape or a click outside
 * closes it and focus goes back to the button.
 */
function DateRange( { period, from, to, onPeriod, onFrom, onTo } ) {
	const [ open, setOpen ] = useState( false );
	const wrap = useRef( null );
	const button = useRef( null );

	useEffect( () => {
		if ( ! open ) {
			return undefined;
		}

		const onDown = ( e ) => {
			if ( wrap.current && ! wrap.current.contains( e.target ) ) {
				setOpen( false );
			}
		};
		const onKey = ( e ) => {
			if ( 'Escape' === e.key ) {
				e.stopPropagation();
				setOpen( false );
				button.current.focus();
			}
		};

		document.addEventListener( 'mousedown', onDown );
		document.addEventListener( 'keydown', onKey );

		return () => {
			document.removeEventListener( 'mousedown', onDown );
			document.removeEventListener( 'keydown', onKey );
		};
	}, [ open ] );

	const preset = PERIODS.find( ( p ) => p.id === period );
	const range = from === to ? shortDate( from ) : `${ shortDate( from ) } – ${ shortDate( to ) }`;

	return (
		<div ref={ wrap } className="gmt-relative">
			<button
				ref={ button }
				type="button"
				aria-haspopup="dialog"
				aria-expanded={ open }
				onClick={ () => setOpen( ! open ) }
				className={ `gmt-inline-flex gmt-items-center gmt-gap-2 gmt-h-9 gmt-pl-3 gmt-pr-2.5 gmt-rounded-lg gmt-border-0 gmt-bg-white gmt-cursor-pointer gmt-text-[13px] gmt-text-slate-800 gmt-whitespace-nowrap gmt-shadow-[inset_0_0_0_1px_#D1D5DB] hover:gmt-shadow-[inset_0_0_0_1px_#9CA3AF] ${ RING }` }
			>
				<span className="gmt-text-slate-500"><Icon name="calendar" size={ 15 } /></span>
				<span className="gmt-font-medium">{ preset && 'custom' !== period ? preset.label : __( 'Custom', 'goodmeet' ) }</span>
				<span className="gmt-text-slate-500 gmt-tabular-nums">{ range }</span>
				<Icon name="down" size={ 14 } />
			</button>

			{ open && (
				<div role="dialog" aria-label={ __( 'Date range', 'goodmeet' ) } className="gmt-absolute gmt-left-0 gmt-top-full gmt-mt-2 gmt-z-30 gmt-w-[300px] gmt-max-w-[calc(100vw-32px)] gmt-p-1.5 gmt-rounded-xl gmt-bg-white gmt-shadow-[0_16px_40px_-12px_rgba(15,23,42,0.25),0_0_0_1px_rgba(15,23,42,0.08)]">
					<ul className="gmt-m-0 gmt-p-0 gmt-list-none">
						{ PERIODS.filter( ( p ) => 'custom' !== p.id ).map( ( p ) => (
							<li key={ p.id }>
								<button
									type="button"
									onClick={ () => {
										onPeriod( p.id );
										setOpen( false );
										button.current.focus();
									} }
									className={ `gmt-w-full gmt-flex gmt-items-center gmt-justify-between gmt-h-9 gmt-px-3 gmt-rounded-lg gmt-border-0 gmt-cursor-pointer gmt-text-left gmt-text-[13px] ${ period === p.id ? 'gmt-bg-brand-50 gmt-text-brand gmt-font-medium' : 'gmt-bg-transparent gmt-text-slate-700 hover:gmt-bg-slate-50' }` }
								>
									{ p.label }
									{ period === p.id && <Icon name="check" size={ 15 } /> }
								</button>
							</li>
						) ) }
					</ul>
					<div className="gmt-mt-1.5 gmt-pt-3 gmt-px-1.5 gmt-pb-1.5 gmt-shadow-[inset_0_1px_0_#EEF0F3]">
						<p className="gmt-m-0 gmt-mb-2 gmt-text-[12px] gmt-font-medium gmt-text-slate-500">{ __( 'Custom range', 'goodmeet' ) }</p>
						<div className="gmt-grid gmt-grid-cols-2 gmt-gap-2">
							<label className="gmt-flex gmt-flex-col gmt-gap-1 gmt-text-[12px] gmt-text-slate-600">
								{ __( 'From', 'goodmeet' ) }
								<input type="date" className={ `${ FIELD } gmt-w-full gmt-px-2` } value={ from } max={ to } onChange={ ( e ) => e.target.value && onFrom( e.target.value ) } />
							</label>
							<label className="gmt-flex gmt-flex-col gmt-gap-1 gmt-text-[12px] gmt-text-slate-600">
								{ __( 'To', 'goodmeet' ) }
								<input type="date" className={ `${ FIELD } gmt-w-full gmt-px-2` } value={ to } min={ from } onChange={ ( e ) => e.target.value && onTo( e.target.value ) } />
							</label>
						</div>
					</div>
				</div>
			) }
		</div>
	);
}

export default function ReportsPanel( { courses, admin } ) {
	const [ view, setView ] = useState( 'sessions' );
	const [ period, setPeriod ] = useState( '30' );
	const [ from, setFrom ] = useState( () => periodRange( '30' )[ 0 ] );
	const [ to, setTo ] = useState( () => periodRange( '30' )[ 1 ] );
	const [ course, setCourse ] = useState( '' );
	const [ meeting, setMeeting ] = useState( '' );
	const [ author, setAuthor ] = useState( '' );
	const [ status, setStatus ] = useState( '' );
	const [ search, setSearch ] = useState( '' );
	const [ needle, setNeedle ] = useState( '' );
	const [ options, setOptions ] = useState( { meetings: [], instructors: [] } );
	const [ rows, setRows ] = useState( null );
	const [ error, setError ] = useState( '' );
	const [ open, setOpen ] = useState( null );
	const [ refreshing, setRefreshing ] = useState( false );
	const closeSession = useCallback( () => setOpen( null ), [] );

	const searchable = 'attendees' === view || 'students' === view;
	const className = useMemo( () => Object.fromEntries( courses.map( ( c ) => [ String( c.id ), c.name ] ) ), [ courses ] );

	/* Search waits for a pause in typing, so each key is not a request. */
	useEffect( () => {
		const t = setTimeout( () => setNeedle( search.trim() ), 300 );

		return () => clearTimeout( t );
	}, [ search ] );

	const pickPeriod = ( id ) => {
		setPeriod( id );

		if ( 'custom' !== id ) {
			const [ f, t ] = periodRange( id );
			setFrom( f );
			setTo( t );
		}
	};

	const query = useMemo( () => {
		const q = new URLSearchParams( { course, from, to } );

		if ( meeting ) {
			q.set( 'meeting', meeting );
		}

		if ( admin && author ) {
			q.set( 'author', author );
		}

		if ( 'attendees' === view && status ) {
			q.set( 'status', status );
		}

		if ( searchable && needle ) {
			q.set( 'search', needle );
		}

		return q.toString();
	}, [ course, from, to, meeting, author, status, needle, view, searchable, admin ] );

	/* Meetings (and for admins, instructors) that have attendance in the period. */
	useEffect( () => {
		let current = true;

		wp.apiFetch( { path: `${ BASE }reports/filters?${ new URLSearchParams( { course, from, to } ).toString() }` } )
			.then( ( res ) => current && setOptions( { meetings: res.meetings || [], instructors: res.instructors || [] } ) )
			.catch( () => current && setOptions( { meetings: [], instructors: [] } ) );

		return () => {
			current = false;
		};
	}, [ course, from, to ] );

	/*
	 * Filters can change faster than the server answers. Only the newest
	 * request may fill the table, or an older, slower answer would show rows
	 * that do not match the filters on screen.
	 */
	const latest = useRef( 0 );

	const load = useCallback( () => {
		const ticket = ++latest.current;

		setRows( null );
		setError( '' );

		wp.apiFetch( { path: `${ BASE }reports/${ view }?${ query }` } )
			.then( ( list ) => ticket === latest.current && setRows( Array.isArray( list ) ? list : [] ) )
			.catch( ( err ) => {
				if ( ticket !== latest.current ) {
					return;
				}

				setRows( [] );
				setError( err && err.message ? err.message : '' );
			} );
	}, [ view, query ] );

	useEffect( () => {
		load();
	}, [ load ] );

	const refresh = () => {
		setRefreshing( true );
		wp.apiFetch( { path: `${ BASE }attendance/refresh`, method: 'POST' } )
			.then( ( res ) => {
				if ( res.error ) {
					toast.error( res.error );
				} else {
					toast.success( sprintf( /* translators: %d: number of sessions. */ __( 'Attendance read from Google Meet for %d sessions.', 'goodmeet' ), res.sessions ) );
				}

				load();
			} )
			.catch( ( err ) => toast.error( err && err.message ? err.message : __( 'Could not read attendance.', 'goodmeet' ) ) )
			.finally( () => setRefreshing( false ) );
	};

	const reset = () => {
		pickPeriod( '30' );
		setCourse( '' );
		setMeeting( '' );
		setAuthor( '' );
		setStatus( '' );
		setSearch( '' );
		setNeedle( '' );
	};

	const filtered = !! ( course || meeting || author || status || search || '30' !== period );

	const views = [
		{ id: 'sessions', label: __( 'Sessions', 'goodmeet' ) },
		{ id: 'attendees', label: __( 'Attendees', 'goodmeet' ) },
		{ id: 'students', label: __( 'Students', 'goodmeet' ) },
		...( admin ? [ { id: 'instructors', label: __( 'Instructors', 'goodmeet' ) } ] : [] ),
	];

	const columns = useMemo( () => ( {
		sessions: [
			{ label: __( 'Date', 'goodmeet' ), value: ( r ) => csvTime( r.started ) },
			{ label: __( 'Meeting', 'goodmeet' ), value: ( r ) => r.title },
			{ label: __( 'Present', 'goodmeet' ), value: ( r ) => r.present },
			{ label: __( 'Late', 'goodmeet' ), value: ( r ) => r.late },
			{ label: __( 'Absent', 'goodmeet' ), value: ( r ) => r.absent },
			{ label: __( 'Not on class list', 'goodmeet' ), value: ( r ) => r.guests },
			{ label: __( 'Attendance %', 'goodmeet' ), value: ( r ) => r.rate },
		],
		attendees: [
			{ label: __( 'Date', 'goodmeet' ), value: ( r ) => csvTime( r.started ) },
			{ label: __( 'Meeting', 'goodmeet' ), value: ( r ) => r.title },
			{ label: __( 'Class', 'goodmeet' ), value: ( r ) => className[ r.course ] || r.course },
			{ label: __( 'Instructor', 'goodmeet' ), value: ( r ) => r.instructor },
			{ label: __( 'Name', 'goodmeet' ), value: ( r ) => r.name },
			{ label: __( 'Email', 'goodmeet' ), value: ( r ) => r.email },
			{ label: __( 'Status', 'goodmeet' ), value: ( r ) => ( STATUS[ r.status ] || STATUS.guest ).label },
			{ label: __( 'Joined', 'goodmeet' ), value: ( r ) => csvTime( r.joined ) },
			{ label: __( 'Left', 'goodmeet' ), value: ( r ) => csvTime( r.left ) },
			{ label: __( 'Minutes', 'goodmeet' ), value: ( r ) => r.minutes },
		],
		students: [
			{ label: __( 'Name', 'goodmeet' ), value: ( r ) => r.name },
			{ label: __( 'Email', 'goodmeet' ), value: ( r ) => r.email },
			{ label: __( 'Sessions', 'goodmeet' ), value: ( r ) => r.sessions },
			{ label: __( 'Present', 'goodmeet' ), value: ( r ) => r.present },
			{ label: __( 'Late', 'goodmeet' ), value: ( r ) => r.late },
			{ label: __( 'Absent', 'goodmeet' ), value: ( r ) => r.absent },
			{ label: __( 'Attendance %', 'goodmeet' ), value: ( r ) => r.rate },
		],
		instructors: [
			{ label: __( 'Instructor', 'goodmeet' ), value: ( r ) => r.name },
			{ label: __( 'Meetings', 'goodmeet' ), value: ( r ) => r.meetings },
			{ label: __( 'Sessions', 'goodmeet' ), value: ( r ) => r.sessions },
			{ label: __( 'Attendance %', 'goodmeet' ), value: ( r ) => r.rate },
		],
	} ), [ className ] );

	const list = rows || [];
	const rated = list.filter( ( r ) => null !== r.rate && undefined !== r.rate );
	const avg = rated.length ? Math.round( rated.reduce( ( a, r ) => a + ( r.rate || 0 ), 0 ) / rated.length ) : 0;
	const capped = 'attendees' === view && list.length >= ROW_LIMIT;
	const summary = {
		/* translators: %d: number of sessions. */
		sessions: sprintf( _n( '%d session', '%d sessions', list.length, 'goodmeet' ), list.length ),
		/* translators: %d: number of attendance lines. */
		attendees: sprintf( _n( '%d attendee line', '%d attendee lines', list.length, 'goodmeet' ), list.length ),
		/* translators: %d: number of students. */
		students: sprintf( _n( '%d student', '%d students', list.length, 'goodmeet' ), list.length ),
		/* translators: %d: number of instructors. */
		instructors: sprintf( _n( '%d instructor', '%d instructors', list.length, 'goodmeet' ), list.length ),
	}[ view ];

	return (
		<section className="gmt-flex gmt-flex-col gmt-gap-3" aria-label={ __( 'Attendance and reports', 'goodmeet' ) }>
			<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-justify-between gmt-gap-3">
				<div role="tablist" aria-label={ __( 'Report', 'goodmeet' ) } className="gmt-inline-flex gmt-max-w-full gmt-overflow-x-auto gmt-[scrollbar-width:none] [&::-webkit-scrollbar]:gmt-hidden gmt-gap-0.5 gmt-p-0.5 gmt-rounded-lg gmt-bg-slate-100">
					{ views.map( ( v ) => (
						<button
							key={ v.id }
							type="button"
							role="tab"
							aria-selected={ view === v.id }
							onClick={ () => setView( v.id ) }
							className={ `${ SEG } gmt-flex-none ${ view === v.id ? SEG_ON : SEG_OFF }` }
						>
							{ v.label }
						</button>
					) ) }
				</div>
				<div className="gmt-flex gmt-items-center gmt-gap-2">
					<button type="button" className={ BTN.secondary } onClick={ refresh } disabled={ refreshing } title={ __( 'Read attendance from Google Meet now', 'goodmeet' ) }>
						<span className={ refreshing ? 'gmt-inline-flex gmt-animate-spin motion-reduce:gmt-animate-none' : 'gmt-inline-flex' }><Icon name="refresh" size={ 15 } /></span>
						{ refreshing ? __( 'Reading Meet…', 'goodmeet' ) : __( 'Refresh', 'goodmeet' ) }
					</button>
					<button type="button" className={ BTN.primary } disabled={ ! list.length } onClick={ () => download( `goodmeet-${ view }-${ from }-to-${ to }.csv`, toCsv( list, columns[ view ] ) ) }>
						{ __( 'Export CSV', 'goodmeet' ) }
					</button>
				</div>
			</div>

			<div role="group" aria-label={ __( 'Filters', 'goodmeet' ) } className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-2 gmt-p-2 gmt-rounded-xl gmt-bg-slate-50 gmt-shadow-[inset_0_0_0_1px_#EEF0F3]">
				{ searchable && (
					<label className="gmt-relative gmt-w-full sm:gmt-w-[240px]">
						<span className="gmt-sr-only">{ __( 'Search by name or email', 'goodmeet' ) }</span>
						<span className="gmt-absolute gmt-left-3 gmt-top-1/2 -gmt-translate-y-1/2 gmt-text-slate-400 gmt-pointer-events-none"><Icon name="search" size={ 15 } /></span>
						<input type="search" value={ search } onChange={ ( e ) => setSearch( e.target.value ) } placeholder={ __( 'Search name or email', 'goodmeet' ) } className={ `${ FIELD } gmt-w-full gmt-pl-9` } />
					</label>
				) }
				<DateRange period={ period } from={ from } to={ to } onPeriod={ pickPeriod } onFrom={ ( v ) => { setFrom( v ); setPeriod( 'custom' ); } } onTo={ ( v ) => { setTo( v ); setPeriod( 'custom' ); } } />
				<span className="gmt-hidden sm:gmt-block gmt-w-px gmt-h-5 gmt-mx-1 gmt-bg-slate-200" aria-hidden="true" />
				<PillSelect
					label={ __( 'Class', 'goodmeet' ) }
					allLabel={ __( 'All', 'goodmeet' ) }
					value={ course }
					onChange={ ( v ) => { setCourse( v ); setMeeting( '' ); } }
					options={ courses.map( ( c ) => ( { value: String( c.id ), label: c.section ? `${ c.name } · ${ c.section }` : c.name } ) ) }
				/>
				<PillSelect
					label={ __( 'Meeting', 'goodmeet' ) }
					allLabel={ __( 'All', 'goodmeet' ) }
					value={ meeting }
					onChange={ setMeeting }
					options={ options.meetings.map( ( m ) => ( { value: String( m.id ), label: m.title || `#${ m.id }` } ) ) }
				/>
				{ admin && (
					<PillSelect
						label={ __( 'Instructor', 'goodmeet' ) }
						allLabel={ __( 'All', 'goodmeet' ) }
						value={ author }
						onChange={ setAuthor }
						options={ options.instructors.map( ( u ) => ( { value: String( u.id ), label: u.name } ) ) }
					/>
				) }
				{ 'attendees' === view && (
					<PillSelect
						label={ __( 'Status', 'goodmeet' ) }
						allLabel={ __( 'Any', 'goodmeet' ) }
						value={ status }
						onChange={ setStatus }
						options={ Object.keys( STATUS ).map( ( k ) => ( { value: k, label: STATUS[ k ].label } ) ) }
					/>
				) }
				{ filtered && (
					<button type="button" className={ `${ BTN.ghost } gmt-h-9 gmt-px-2.5 gmt-text-slate-600` } onClick={ reset }>
						<Icon name="close" size={ 14 } />
						{ __( 'Clear filters', 'goodmeet' ) }
					</button>
				) }
			</div>

			{ capped && (
				<p className={ `${ SMALL } gmt-text-amber-800` } role="status">
					{ sprintf( /* translators: %d: row limit. */ __( 'Showing the latest %d lines. Narrow the period or pick a class to see the rest.', 'goodmeet' ), ROW_LIMIT ) }
				</p>
			) }

			{ ! rows && (
				<div className={ `${ CARD } gmt-flex gmt-items-center gmt-gap-2` }><Spinner /><span className={ SMALL }>{ __( 'Loading…', 'goodmeet' ) }</span></div>
			) }

			{ error && <div className={ `${ CARD } gmt-bg-red-50` } role="alert"><p className={ TEXT }>{ error }</p></div> }

			{ rows && ! rows.length && ! error && (
				<div className={ `${ CARD } gmt-text-center gmt-py-12` }>
					<span className="gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-10 gmt-h-10 gmt-rounded-lg gmt-bg-slate-100 gmt-text-slate-500 gmt-mb-3"><Icon name="chart" size={ 18 } /></span>
					{ filtered ? (
						<>
							<p className={ TITLE }>{ __( 'Nothing matches these filters', 'goodmeet' ) }</p>
							<p className={ `${ TEXT } gmt-mt-1` }><button type="button" className={ BTN.link } onClick={ reset }>{ __( 'Clear filters', 'goodmeet' ) }</button></p>
						</>
					) : (
						<>
							<p className={ TITLE }>{ __( 'No attendance for these dates yet', 'goodmeet' ) }</p>
							<p className={ `${ TEXT } gmt-mt-1 gmt-max-w-[56ch] gmt-mx-auto` }>
								{ __( 'GoodMeet reads who joined from Google Meet about 15 minutes after a class meeting ends. Press “Refresh attendance” to read it now.', 'goodmeet' ) }
							</p>
						</>
					) }
				</div>
			) }

			{ rows && rows.length > 0 && (
				<div className={ `${ CARD } gmt-p-0 gmt-overflow-hidden` }>
					<p className={ `${ SMALL } gmt-px-5 gmt-py-3 gmt-shadow-[inset_0_-1px_0_#EEF0F3]` } role="status">
						<span className="gmt-font-medium gmt-text-slate-800">{ summary }</span>
						{ rated.length > 0 && <> · { sprintf( /* translators: %d: average percent. */ __( 'average attendance %d%%', 'goodmeet' ), avg ) }</> }
					</p>
					<div className="gmt-overflow-x-auto">
					<table className="gmt-w-full gmt-border-collapse">
						<thead>
							<tr>
								{ 'sessions' === view && [ __( 'Date', 'goodmeet' ), __( 'Meeting', 'goodmeet' ), __( 'Present', 'goodmeet' ), __( 'Late', 'goodmeet' ), __( 'Absent', 'goodmeet' ), __( 'Not on list', 'goodmeet' ), __( 'Attendance', 'goodmeet' ) ].map( ( h ) => <th key={ h } className={ TH }>{ h }</th> ) }
								{ 'attendees' === view && [ __( 'Date', 'goodmeet' ), __( 'Person', 'goodmeet' ), __( 'Meeting', 'goodmeet' ), __( 'Status', 'goodmeet' ), __( 'Joined', 'goodmeet' ), __( 'Left', 'goodmeet' ), __( 'Minutes', 'goodmeet' ) ].map( ( h ) => <th key={ h } className={ TH }>{ h }</th> ) }
								{ 'students' === view && [ __( 'Student', 'goodmeet' ), __( 'Sessions', 'goodmeet' ), __( 'Present', 'goodmeet' ), __( 'Late', 'goodmeet' ), __( 'Absent', 'goodmeet' ), __( 'Attendance', 'goodmeet' ) ].map( ( h ) => <th key={ h } className={ TH }>{ h }</th> ) }
								{ 'instructors' === view && [ __( 'Instructor', 'goodmeet' ), __( 'Meetings', 'goodmeet' ), __( 'Sessions', 'goodmeet' ), __( 'Attendance', 'goodmeet' ) ].map( ( h ) => <th key={ h } className={ TH }>{ h }</th> ) }
							</tr>
						</thead>
						<tbody>
							{ 'sessions' === view && rows.map( ( r ) => (
								<tr key={ `${ r.meeting_id }-${ r.record }` } className="hover:gmt-bg-slate-50 gmt-cursor-pointer" onClick={ () => setOpen( r ) }>
									<td className={ TD }>{ when( r.started ) }</td>
									<td className={ `${ TD } gmt-font-medium` }>
										<button type="button" className="gmt-border-0 gmt-bg-transparent gmt-p-0 gmt-cursor-pointer gmt-font-medium gmt-text-slate-900 hover:gmt-text-brand gmt-text-left" onClick={ ( e ) => { e.stopPropagation(); setOpen( r ); } }>
											{ r.title }
										</button>
									</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ r.present }</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ r.late }</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ r.absent }</td>
									<td className={ `${ TD } gmt-tabular-nums gmt-text-slate-500` }>{ r.guests }</td>
									<td className={ TD }><Rate value={ r.rate } /></td>
								</tr>
							) ) }
							{ 'attendees' === view && rows.map( ( r, i ) => (
								<tr key={ i } className="hover:gmt-bg-slate-50">
									<td className={ `${ TD } gmt-text-slate-600` }>{ when( r.started ) }</td>
									<td className={ TD }>
										<span className="gmt-block gmt-font-medium gmt-text-slate-900">{ r.name || __( 'Unknown', 'goodmeet' ) }</span>
										<span className="gmt-block gmt-text-[12px] gmt-text-slate-500">{ r.email || '—' }</span>
									</td>
									<td className={ TD }>
										<span className="gmt-block gmt-max-w-[220px] gmt-truncate">{ r.title }</span>
										{ ( className[ r.course ] || ( admin && r.instructor ) ) && (
											<span className="gmt-block gmt-max-w-[220px] gmt-truncate gmt-text-[12px] gmt-text-slate-500">{ [ className[ r.course ], admin && r.instructor ].filter( Boolean ).join( ' · ' ) }</span>
										) }
									</td>
									<td className={ TD }><Chip status={ r.status } /></td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ clock( r.joined ) || '—' }</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ clock( r.left ) || '—' }</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ r.minutes }</td>
								</tr>
							) ) }
							{ 'students' === view && rows.map( ( r ) => (
								<tr key={ r.email } className="hover:gmt-bg-slate-50">
									<td className={ TD }>
										<span className="gmt-block gmt-font-medium gmt-text-slate-900">{ r.name || r.email }</span>
										<span className="gmt-block gmt-text-[12px] gmt-text-slate-500">{ r.email }</span>
									</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ r.sessions }</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ r.present }</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ r.late }</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ r.absent }</td>
									<td className={ TD }><Rate value={ r.rate } /></td>
								</tr>
							) ) }
							{ 'instructors' === view && rows.map( ( r ) => (
								<tr key={ r.id } className="hover:gmt-bg-slate-50">
									<td className={ `${ TD } gmt-font-medium` }>{ r.name }</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ r.meetings }</td>
									<td className={ `${ TD } gmt-tabular-nums` }>{ r.sessions }</td>
									<td className={ TD }><Rate value={ r.rate } /></td>
								</tr>
							) ) }
						</tbody>
					</table>
					</div>
				</div>
			) }

			{ open && <SessionDrawer session={ open } onClose={ closeSession } /> }
		</section>
	);
}
