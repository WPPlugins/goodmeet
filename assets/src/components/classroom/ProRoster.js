import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { RING } from '../common/tokens';
import { BTN, FIELD, Icon, Monogram, SMALL, Spinner, Status, copyText, inviteLink } from './ui';

const { __, _n, sprintf } = wp.i18n;

/*
 * The student drawer's body under GoodMeet Pro: who joined, who is invited,
 * inviting more, and the products that sell a seat. Every call goes to Pro's
 * own routes.
 */

const BASE = '/goodmeet-pro/v1/classroom/courses/';

const STATUS = {
	joined: { label: __( 'Joined', 'goodmeet' ), tone: 'good' },
	invited: { label: __( 'Invited', 'goodmeet' ), tone: 'warn' },
	expired: { label: __( 'Invite gone', 'goodmeet' ), tone: 'idle' },
};

/* A remove control big enough to hit, red only once it is aimed at. */
const REMOVE = `gmt-flex-none gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-10 gmt-h-10 max-[600px]:gmt-w-11 max-[600px]:gmt-h-11 gmt-p-0 gmt-rounded-lg gmt-border-0 gmt-bg-transparent gmt-cursor-pointer gmt-text-slate-500 hover:gmt-bg-red-50 hover:gmt-text-red-600 ${ RING }`;

/* A quiet icon-only control the size of REMOVE, for row disclosures. */
const ICON_BTN = `gmt-flex-none gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-10 gmt-h-10 max-[600px]:gmt-w-11 max-[600px]:gmt-h-11 gmt-p-0 gmt-rounded-lg gmt-border-0 gmt-bg-transparent gmt-cursor-pointer gmt-text-slate-500 hover:gmt-bg-slate-100 hover:gmt-text-slate-900 ${ RING }`;

/* A group of linked items: one bordered card, a count on top. */
const GROUP = 'gmt-rounded-xl gmt-bg-white gmt-shadow-[inset_0_0_0_1px_#E5E7EB]';
const GROUP_HEAD = 'gmt-flex gmt-items-baseline gmt-justify-between gmt-gap-3 gmt-px-4 gmt-py-3 gmt-shadow-[inset_0_-1px_0_#EEF0F3]';
const GROUP_ROW = 'gmt-flex gmt-items-center gmt-gap-2 gmt-pl-4 gmt-pr-2 gmt-py-2 [&+&]:gmt-shadow-[inset_0_1px_0_#F1F3F5]';

/* Search suggestions shown at once; the rest wait behind "Show more". */
const SUGGEST = 6;

function Students( { courseId, query, reloadKey, admin, onTotal } ) {
	const [ rows, setRows ] = useState( null );
	const [ error, setError ] = useState( '' );
	const [ sending, setSending ] = useState( '' );

	const load = useCallback( ( refresh = false ) => {
		setRows( null );
		wp.apiFetch( { path: `${ BASE }${ courseId }/roster${ refresh ? '?refresh=1' : '' }` } )
			.then( ( list ) => {
				const next = Array.isArray( list ) ? list : [];
				setRows( next );
				onTotal( next.length );
			} )
			.catch( ( err ) => setError( err && err.message ? err.message : '' ) );
	}, [ courseId, onTotal ] );

	useEffect( () => {
		load( reloadKey > 0 );
	}, [ load, reloadKey ] );

	const resend = ( email ) => {
		setSending( email );
		wp.apiFetch( { path: `${ BASE }${ courseId }/invitations/resend`, method: 'POST', data: { email } } )
			.then( () => load( true ) )
			.finally( () => setSending( '' ) );
	};

	if ( error ) {
		return <p role="alert" className="gmt-m-2 gmt-p-3 gmt-rounded-[10px] gmt-bg-red-50 gmt-text-[13px] gmt-text-red-800">{ error }</p>;
	}

	if ( ! rows ) {
		return <p className={ `${ SMALL } gmt-flex gmt-items-center gmt-gap-2 gmt-px-2 gmt-py-6` }><Spinner /> { __( 'Reading the class from Google Classroom…', 'goodmeet' ) }</p>;
	}

	const needle = query.trim().toLowerCase();
	const shown = needle ? rows.filter( ( r ) => `${ r.name } ${ r.email }`.toLowerCase().includes( needle ) ) : rows;
	const count = ( s ) => rows.filter( ( r ) => r.status === s ).length;

	return (
		<>
			<p className={ `${ SMALL } gmt-px-2 gmt-pb-2` }>
				{ sprintf( /* translators: 1: joined count, 2: invited count. */ __( '%1$d joined · %2$d invited', 'goodmeet' ), count( 'joined' ), count( 'invited' ) ) }
			</p>
			{ ! rows.length && <p className={ `${ SMALL } gmt-px-2 gmt-py-6 gmt-text-center` }>{ __( 'Nobody yet. Invite students from the Invite tab.', 'goodmeet' ) }</p> }
			<ul className="gmt-m-0 gmt-p-0 gmt-list-none">
				{ shown.map( ( r ) => (
					<li key={ r.email } className="gmt-flex gmt-items-center gmt-gap-3 gmt-px-2 gmt-py-2.5 gmt-rounded-lg hover:gmt-bg-slate-50">
						<span className="gmt-flex-none gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-8 gmt-h-8 gmt-rounded-full gmt-bg-slate-100 gmt-text-slate-700 gmt-text-[12.5px] gmt-font-semibold" aria-hidden="true">
							{ ( r.name || r.email || '?' ).charAt( 0 ).toUpperCase() }
						</span>
						<span className="gmt-min-w-0 gmt-flex-1">
							<span className="gmt-block gmt-truncate gmt-text-[13.5px] gmt-font-medium gmt-text-slate-900">{ r.name || r.email }</span>
							<span className="gmt-block gmt-truncate gmt-text-[12px] gmt-text-slate-500">{ r.name ? `${ r.email } · ${ r.source }` : r.source }</span>
						</span>
						<Status tone={ ( STATUS[ r.status ] || STATUS.expired ).tone }>{ ( STATUS[ r.status ] || STATUS.expired ).label }</Status>
						{ 'joined' !== r.status && (
							<button type="button" className={ `${ BTN.ghost } gmt-min-h-8 gmt-px-2 gmt-text-[12.5px]` } disabled={ sending === r.email } onClick={ () => resend( r.email ) }>
								{ sending === r.email ? __( 'Sending…', 'goodmeet' ) : __( 'Resend', 'goodmeet' ) }
							</button>
						) }
					</li>
				) ) }
			</ul>
			{ admin && count( 'joined' ) > 0 && <Accounts courseId={ courseId } /> }
		</>
	);
}

/*
 * Site accounts for the students of the class, so they can sign in and see
 * their classes, sessions and attendance on the student dashboard.
 */
function Accounts( { courseId } ) {
	const [ notify, setNotify ] = useState( true );
	const [ enroll, setEnroll ] = useState( true );
	const [ linked, setLinked ] = useState( 0 );
	const [ busy, setBusy ] = useState( false );
	const [ result, setResult ] = useState( null );
	const [ error, setError ] = useState( '' );

	/* LMS courses linked to the class: offer to enroll the students in them too. */
	useEffect( () => {
		wp.apiFetch( { path: `${ BASE }${ courseId }/lms` } )
			.then( ( res ) => setLinked( res && res.available ? res.courses.length : 0 ) )
			.catch( () => setLinked( 0 ) );
	}, [ courseId ] );

	const run = () => {
		setBusy( true );
		setError( '' );
		wp.apiFetch( { path: `${ BASE }${ courseId }/accounts`, method: 'POST', data: { notify, enroll: linked > 0 && enroll } } )
			.then( setResult )
			.catch( ( err ) => setError( err && err.message ? err.message : __( 'Could not create the accounts.', 'goodmeet' ) ) )
			.finally( () => setBusy( false ) );
	};

	return (
		<div className="gmt-flex gmt-flex-col gmt-gap-2.5 gmt-mx-2 gmt-mt-4 gmt-p-4 gmt-rounded-xl gmt-bg-slate-50 gmt-shadow-[inset_0_0_0_1px_#EEF0F3]">
			<div>
				<p className="gmt-m-0 gmt-text-[13.5px] gmt-font-semibold gmt-text-slate-900">{ __( 'Site accounts', 'goodmeet' ) }</p>
				<p className={ `${ SMALL } gmt-mt-0.5` }>
					{ __( 'Give joined students a login to see their classes here.', 'goodmeet' ) }
				</p>
			</div>
			<label className="gmt-inline-flex gmt-items-center gmt-gap-2 gmt-text-[13px] gmt-text-slate-700 gmt-cursor-pointer">
				<input type="checkbox" checked={ notify } onChange={ ( e ) => setNotify( e.target.checked ) } />
				{ __( 'Email each new account a link to set a password', 'goodmeet' ) }
			</label>
			{ linked > 0 && (
				<label className="gmt-inline-flex gmt-items-center gmt-gap-2 gmt-text-[13px] gmt-text-slate-700 gmt-cursor-pointer">
					<input type="checkbox" checked={ enroll } onChange={ ( e ) => setEnroll( e.target.checked ) } />
					{ sprintf( /* translators: %d: number of LMS courses. */ _n( 'Also enroll them in the linked LMS course', 'Also enroll them in the %d linked LMS courses', linked, 'goodmeet' ), linked ) }
				</label>
			) }
			<div>
				<button type="button" className={ BTN.secondary } onClick={ run } disabled={ busy }>
					<Icon name="users" size={ 15 } />
					{ busy ? __( 'Creating…', 'goodmeet' ) : __( 'Create site accounts', 'goodmeet' ) }
				</button>
			</div>
			{ result && (
				<p role="status" className="gmt-m-0 gmt-text-[13px] gmt-text-emerald-800">
					{ sprintf(
						/* translators: 1: accounts created, 2: students who had one, 3: skipped. */
						__( '%1$d created · %2$d already had an account · %3$d skipped', 'goodmeet' ),
						result.created || 0,
						result.existing || 0,
						result.skipped || 0
					) }
					{ result.enrolled > 0 && ` · ${ sprintf( /* translators: %d: enrollments made. */ _n( '%d course enrollment', '%d course enrollments', result.enrolled, 'goodmeet' ), result.enrolled ) }` }
				</p>
			) }
			{ error && <p role="alert" className="gmt-m-0 gmt-text-[13px] gmt-text-red-700">{ error }</p> }
		</div>
	);
}

/* The LMS plugins the backend reports as active; an older backend only knew Tutor. */
const FALLBACK_LMS = [ { key: 'tutor', label: 'Tutor LMS' } ];

const lmsList = ( data ) => ( data && Array.isArray( data.lms ) ? data.lms : FALLBACK_LMS );

/* Which LMS a course belongs to; courses from an older backend are Tutor's. */
const lmsOf = ( course ) => course.lms || 'tutor';

/* The LMS a course lives in, as a word for the row's quiet second line. */
const lmsName = ( course, list ) => {
	const known = list.find( ( l ) => l.key === lmsOf( course ) );

	return course.lms_label || ( known ? known.label : '' );
};

/* Class stream and files: one compact "Label Value" pill over a real select. */
const optionValues = () => [
	{ value: '', label: __( 'Default', 'goodmeet' ) },
	{ value: 'on', label: __( 'Show', 'goodmeet' ) },
	{ value: 'off', label: __( 'Hide', 'goodmeet' ) },
];

function OptionPill( { label, value, onChange } ) {
	const options = optionValues();
	const current = options.find( ( o ) => o.value === ( value || '' ) ) || options[ 0 ];

	return (
		<label className="gmt-relative gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-h-10 max-[600px]:gmt-h-11 gmt-pl-3 gmt-pr-2.5 gmt-rounded-lg gmt-bg-white gmt-text-[13px] gmt-text-slate-700 gmt-cursor-pointer gmt-whitespace-nowrap gmt-shadow-[inset_0_0_0_1px_#D1D5DB] hover:gmt-shadow-[inset_0_0_0_1px_#9CA3AF] focus-within:gmt-shadow-[inset_0_0_0_1.5px_#188038,0_0_0_3px_rgba(24,128,56,0.18)]">
			<span className="gmt-text-slate-500">{ label }</span>
			<span className="gmt-font-medium gmt-text-slate-900">{ current.label }</span>
			<Icon name="down" size={ 14 } />
			<select
				value={ value || '' }
				onChange={ ( e ) => onChange( e.target.value ) }
				aria-label={ label }
				className="gmt-absolute gmt-inset-0 gmt-w-full gmt-h-full gmt-m-0 gmt-opacity-0 gmt-cursor-pointer"
			>
				{ options.map( ( o ) => <option key={ o.value } value={ o.value }>{ o.label }</option> ) }
			</select>
		</label>
	);
}

/*
 * LMS courses (Tutor LMS, LearnPress, Academy LMS) that include this class: a
 * completed enrollment in any of them sends the student the Classroom invitation.
 */
function LmsCourses( { courseId } ) {
	const [ data, setData ] = useState( null );
	const [ query, setQuery ] = useState( '' );
	const [ found, setFound ] = useState( [] );
	const [ creating, setCreating ] = useState( '' );
	const [ openId, setOpenId ] = useState( 0 );

	const load = useCallback( () => {
		wp.apiFetch( { path: `${ BASE }${ courseId }/lms` } ).then( setData ).catch( () => setData( { available: false, courses: [] } ) );
	}, [ courseId ] );

	useEffect( () => {
		load();
	}, [ load ] );

	useEffect( () => {
		if ( ! query.trim() ) {
			setFound( [] );
			return undefined;
		}

		const t = setTimeout( () => {
			wp.apiFetch( { path: `/goodmeet-pro/v1/classroom/lms-courses?search=${ encodeURIComponent( query ) }` } )
				.then( ( list ) => setFound( Array.isArray( list ) ? list : [] ) )
				.catch( () => setFound( [] ) );
		}, 250 );

		return () => clearTimeout( t );
	}, [ query ] );

	if ( ! data || ! data.available ) {
		return null;
	}

	const courses = data.courses || [];
	const ids = courses.map( ( c ) => c.id );
	const lms = lmsList( data );

	/* Name the LMS on each course only when there is more than one to tell apart. */
	const badges = lms.length > 1;

	/* One course's own stream and files choice; empty follows Settings. */
	const setOption = ( course, key, value ) => {
		const next = { stream: course.stream || '', files: course.files || '', [ key ]: value };

		wp.apiFetch( { path: `/goodmeet-pro/v1/classroom/lms-courses/${ course.id }/options`, method: 'POST', data: next } )
			.then( ( updated ) => setData( { ...data, courses: courses.map( ( c ) => ( c.id === updated.id ? updated : c ) ) } ) )
			.catch( ( err ) => toast.error( err && err.message ? err.message : __( 'Could not save.', 'goodmeet' ) ) );
	};

	/* One course per class in each LMS: the course already made from this class, if any. */
	const madeFromClass = ( key ) => courses.find( ( c ) => c.from && String( c.from ) === String( courseId ) && lmsOf( c ) === key );
	const made = lms.map( ( l ) => ( { ...l, course: madeFromClass( l.key ) } ) );
	const canCreate = made.filter( ( l ) => ! l.course );

	const createCourse = ( l ) => {
		setCreating( l.key );
		wp.apiFetch( { path: `${ BASE }${ courseId }/lms-course`, method: 'POST', data: { lms: l.key } } )
			.then( ( course ) => {
				setData( { ...data, courses: [ ...courses.filter( ( c ) => c.id !== course.id ), course ] } );
				toast.success( sprintf( /* translators: %s: LMS name, like Tutor LMS. */ __( 'Draft %s course created and linked.', 'goodmeet' ), l.label ) );
			} )
			.catch( ( err ) => {
				toast.error( err && err.message ? err.message : __( 'Could not create the course.', 'goodmeet' ) );

				/* A course was already made from this class in that LMS: show it. */
				if ( err && err.data && 409 === err.data.status ) {
					load();
				}
			} )
			.finally( () => setCreating( '' ) );
	};

	const save = ( next ) => {
		wp.apiFetch( { path: `${ BASE }${ courseId }/lms`, method: 'POST', data: { courses: next } } ).then( setData );
		setQuery( '' );
	};

	const results = found.filter( ( c ) => ! ids.includes( c.id ) );

	/* A row's second line: LMS, draft, made here, and any stream or files override. */
	const metaOf = ( c ) => {
		const parts = [];
		const name = badges ? lmsName( c, lms ) : '';

		if ( name ) {
			parts.push( name );
		}

		if ( 'publish' !== c.status ) {
			parts.push( __( 'Draft', 'goodmeet' ) );
		}

		if ( c.from && String( c.from ) === String( courseId ) ) {
			parts.push( __( 'From this class', 'goodmeet' ) );
		}

		if ( c.stream ) {
			parts.push( 'on' === c.stream ? __( 'Stream shown', 'goodmeet' ) : __( 'Stream hidden', 'goodmeet' ) );
		}

		if ( c.files ) {
			parts.push( 'on' === c.files ? __( 'Files shown', 'goodmeet' ) : __( 'Files hidden', 'goodmeet' ) );
		}

		return parts.join( ' · ' );
	};

	return (
		<div className="gmt-flex gmt-flex-col gmt-gap-3">
			<section className={ GROUP } aria-labelledby="gmt-cr-lms-title">
				<div className={ GROUP_HEAD }>
					<h3 id="gmt-cr-lms-title" className="gmt-m-0 gmt-text-[13.5px] gmt-font-semibold gmt-text-slate-900">
						{ courses.length
							? sprintf( /* translators: %d: number of LMS courses. */ _n( '%d LMS course', '%d LMS courses', courses.length, 'goodmeet' ), courses.length )
							: __( 'LMS courses', 'goodmeet' ) }
					</h3>
				</div>
				{ ! courses.length && (
					<p className={ `${ SMALL } gmt-px-4 gmt-py-4` }>{ __( 'None linked yet.', 'goodmeet' ) }</p>
				) }
				{ courses.length > 0 && (
					<ul className="gmt-m-0 gmt-p-0 gmt-list-none">
						{ courses.map( ( c ) => {
							const open = openId === c.id;
							const meta = metaOf( c );

							return (
								<li key={ c.id } className="gmt-flex gmt-flex-col gmt-gap-1 gmt-pl-4 gmt-pr-1.5 gmt-py-1.5 [&+&]:gmt-shadow-[inset_0_1px_0_#F1F3F5]">
									<div className="gmt-flex gmt-items-center gmt-gap-1">
										<span className="gmt-flex-1 gmt-min-w-0 gmt-flex gmt-flex-col gmt-gap-0.5 gmt-py-1">
											<span className="gmt-min-w-0 gmt-truncate gmt-text-[13.5px] gmt-font-medium gmt-text-slate-900">{ c.title }</span>
											{ meta && <span className="gmt-min-w-0 gmt-truncate gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-500">{ meta }</span> }
										</span>
										{ c.edit && (
											<a className={ `${ BTN.link } gmt-flex-none gmt-justify-center gmt-min-h-10 max-[600px]:gmt-min-h-11 gmt-px-2 gmt-rounded-lg` } href={ c.edit } target="_blank" rel="noopener noreferrer" aria-label={ sprintf( /* translators: %s: course title. */ __( 'Edit %s', 'goodmeet' ), c.title ) }>
												{ __( 'Edit', 'goodmeet' ) }
											</a>
										) }
										<button
											type="button"
											className={ ICON_BTN }
											aria-expanded={ open }
											aria-controls={ `gmt-cr-lms-opt-${ c.id }` }
											aria-label={ sprintf( /* translators: %s: course title. */ __( 'Stream and files for %s', 'goodmeet' ), c.title ) }
											title={ __( 'Stream and files', 'goodmeet' ) }
											onClick={ () => setOpenId( open ? 0 : c.id ) }
										>
											<span className={ `gmt-inline-flex gmt-transition-transform gmt-duration-200 motion-reduce:gmt-transition-none ${ open ? 'gmt-rotate-180' : '' }` }><Icon name="down" size={ 16 } /></span>
										</button>
										<button type="button" className={ REMOVE } aria-label={ sprintf( /* translators: %s: course title. */ __( 'Unlink %s', 'goodmeet' ), c.title ) } title={ __( 'Unlink', 'goodmeet' ) } onClick={ () => save( ids.filter( ( id ) => id !== c.id ) ) }>
											<Icon name="close" size={ 15 } />
										</button>
									</div>
									<div id={ `gmt-cr-lms-opt-${ c.id }` } hidden={ ! open } className="gmt-flex gmt-flex-wrap gmt-gap-2 gmt-pb-2">
										{ open && (
											<>
												<OptionPill label={ __( 'Class stream', 'goodmeet' ) } value={ c.stream } onChange={ ( v ) => setOption( c, 'stream', v ) } />
												<OptionPill label={ __( 'Files', 'goodmeet' ) } value={ c.files } onChange={ ( v ) => setOption( c, 'files', v ) } />
											</>
										) }
									</div>
								</li>
							);
						} ) }
					</ul>
				) }
				<p className={ `${ SMALL } gmt-px-4 gmt-py-3 gmt-shadow-[inset_0_1px_0_#EEF0F3]` }>
					{ __( 'Enrolling sends the Classroom invite.', 'goodmeet' ) }
				</p>
			</section>

			<div className="gmt-flex gmt-flex-col gmt-gap-1.5">
				<label htmlFor="gmt-cr-lms-search" className="gmt-text-[13px] gmt-font-semibold gmt-text-slate-800">{ __( 'Link a course', 'goodmeet' ) }</label>
				<span className="gmt-relative">
					<span className="gmt-absolute gmt-left-3 gmt-top-1/2 -gmt-translate-y-1/2 gmt-text-slate-400"><Icon name="search" size={ 15 } /></span>
					<input
						id="gmt-cr-lms-search"
						type="search"
						value={ query }
						onChange={ ( e ) => setQuery( e.target.value ) }
						placeholder={ __( 'Search your courses', 'goodmeet' ) }
						className={ `${ FIELD } gmt-w-full gmt-pl-9` }
					/>
				</span>
				{ query.trim() && ! found.length && <p className={ SMALL }>{ __( 'No courses match.', 'goodmeet' ) }</p> }
				{ results.length > 0 && (
					<ul className="gmt-m-0 gmt-p-1 gmt-list-none gmt-flex gmt-flex-col gmt-gap-0.5 gmt-rounded-xl gmt-bg-white gmt-shadow-[inset_0_0_0_1px_#E5E7EB]">
						{ results.map( ( c ) => (
							<li key={ c.id }>
								<button type="button" onClick={ () => save( [ ...ids, c.id ] ) } className={ `gmt-w-full gmt-flex gmt-items-center gmt-gap-2 gmt-min-h-11 gmt-px-3 gmt-py-2 gmt-rounded-lg gmt-border-0 gmt-bg-transparent hover:gmt-bg-brand-50 gmt-cursor-pointer gmt-text-left ${ RING }` }>
									<span className="gmt-text-brand"><Icon name="plus" size={ 14 } /></span>
									<span className="gmt-flex-1 gmt-min-w-0 gmt-truncate gmt-text-[13.5px] gmt-text-slate-900">{ c.title }</span>
									{ badges && <span className="gmt-flex-none gmt-text-[12.5px] gmt-text-slate-500">{ lmsName( c, lms ) }</span> }
								</button>
							</li>
						) ) }
					</ul>
				) }
			</div>

			{ /* One course per class in each LMS: offered only where none was made from this class yet. */ }
			{ canCreate.length > 0 && (
				<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-x-1 gmt-gap-y-0.5">
					<span className={ `${ SMALL } gmt-mr-1` }>{ __( 'New draft course:', 'goodmeet' ) }</span>
					{ canCreate.map( ( l ) => (
						<button
							key={ l.key }
							type="button"
							className={ `${ BTN.link } gmt-min-h-10 max-[600px]:gmt-min-h-11 gmt-px-2 gmt-rounded-lg disabled:gmt-text-slate-400 disabled:gmt-cursor-not-allowed` }
							disabled={ !! creating }
							aria-label={ sprintf( /* translators: %s: LMS name, like Tutor LMS. */ __( 'Create %s course from this class', 'goodmeet' ), l.label ) }
							onClick={ () => createCourse( l ) }
						>
							<Icon name="plus" size={ 14 } />
							{ creating === l.key ? __( 'Creating…', 'goodmeet' ) : l.label }
						</button>
					) ) }
				</div>
			) }
		</div>
	);
}

function Invite( { course, onSent } ) {
	const courseId = course.id;
	const code = course.code;
	const link = inviteLink( course );
	const [ copied, setCopied ] = useState( false );
	const [ text, setText ] = useState( '' );
	const [ busy, setBusy ] = useState( false );
	const [ result, setResult ] = useState( null );
	const [ error, setError ] = useState( '' );

	const emails = text.split( /[\s,;]+/ ).map( ( e ) => e.trim() ).filter( Boolean );
	const bad = emails.filter( ( e ) => ! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( e ) );

	const send = () => {
		setBusy( true );
		setError( '' );
		wp.apiFetch( { path: `${ BASE }${ courseId }/invitations`, method: 'POST', data: { emails: emails.filter( ( e ) => ! bad.includes( e ) ) } } )
			.then( ( res ) => {
				setResult( res );
				setText( '' );
				onSent();
			} )
			.catch( ( err ) => setError( err && err.message ? err.message : '' ) )
			.finally( () => setBusy( false ) );
	};

	const failed = result ? Object.entries( result ).filter( ( [ , v ] ) => 'invited' !== v && 'joined' !== v ) : [];
	const ok = result ? Object.keys( result ).length - failed.length : 0;

	return (
		<div className="gmt-flex gmt-flex-col gmt-gap-3 gmt-px-2">
			<label className="gmt-flex gmt-flex-col gmt-gap-1.5 gmt-text-[13px] gmt-font-medium gmt-text-slate-700">
				{ __( 'Student emails', 'goodmeet' ) }
				<textarea
					value={ text }
					onChange={ ( e ) => setText( e.target.value ) }
					rows={ 5 }
					placeholder={ 'rahim@school.edu\ntanvir@school.edu' }
					className={ `${ FIELD } gmt-w-full gmt-h-auto gmt-py-2 gmt-leading-5 gmt-font-normal` }
				/>
				<span className={ `${ SMALL } gmt-font-normal` }>{ __( 'One per line or comma separated.', 'goodmeet' ) }</span>
			</label>

			{ bad.length > 0 && (
				<p role="alert" className="gmt-m-0 gmt-text-[12.5px] gmt-text-amber-800">
					{ sprintf( /* translators: %s: invalid addresses. */ __( 'Not email addresses, skipped: %s', 'goodmeet' ), bad.join( ', ' ) ) }
				</p>
			) }

			<div className="gmt-flex gmt-items-center gmt-gap-2">
				<button type="button" className={ BTN.primary } onClick={ send } disabled={ busy || ! emails.length || bad.length === emails.length }>
					<Icon name="mail" size={ 15 } />
					{ busy && __( 'Sending…', 'goodmeet' ) }
					{ ! busy && ( emails.length - bad.length > 0
						? sprintf( _n( 'Send %d invite', 'Send %d invites', emails.length - bad.length, 'goodmeet' ), emails.length - bad.length )
						: __( 'Send invites', 'goodmeet' ) ) }
				</button>
			</div>

			{ result && (
				<div role="status" className="gmt-p-3 gmt-rounded-[10px] gmt-bg-emerald-50 gmt-text-[13px] gmt-text-emerald-900">
					{ sprintf( _n( '%d invitation sent or already open.', '%d invitations sent or already open.', ok, 'goodmeet' ), ok ) }
					{ failed.map( ( [ email, msg ] ) => (
						<span key={ email } className="gmt-block gmt-mt-1 gmt-text-red-800">{ `${ email }: ${ msg }` }</span>
					) ) }
				</div>
			) }
			{ error && <p role="alert" className="gmt-m-0 gmt-p-3 gmt-rounded-[10px] gmt-bg-red-50 gmt-text-[13px] gmt-text-red-800">{ error }</p> }

			{ link && (
				<div className="gmt-flex gmt-flex-col gmt-gap-2 gmt-mt-1 gmt-pt-4 gmt-shadow-[inset_0_1px_0_#EEF0F3]">
					<p className="gmt-m-0 gmt-text-[13px] gmt-font-medium gmt-text-slate-700">{ __( 'Or share the invite link', 'goodmeet' ) }</p>
					<div className="gmt-flex gmt-items-stretch gmt-h-9 gmt-box-border gmt-rounded-lg gmt-border gmt-border-solid gmt-border-slate-200 gmt-overflow-hidden">
						<input type="text" readOnly value={ link } onFocus={ ( e ) => e.target.select() } aria-label={ __( 'Class invite link', 'goodmeet' ) } className="gmt-flex-1 gmt-min-w-0 gmt-m-0 gmt-px-3 gmt-border-0 gmt-rounded-none gmt-bg-slate-50 gmt-font-mono gmt-text-[12px] gmt-text-slate-700 gmt-shadow-none focus:gmt-outline-none" />
						<button type="button" onClick={ () => copyText( link, () => { setCopied( true ); setTimeout( () => setCopied( false ), 1800 ); } ) } className={ `gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-m-0 gmt-px-3 gmt-rounded-none gmt-border-0 gmt-border-l gmt-border-solid gmt-border-slate-200 gmt-bg-white gmt-cursor-pointer gmt-text-[12.5px] gmt-font-medium hover:gmt-bg-slate-50 ${ copied ? 'gmt-text-emerald-700' : 'gmt-text-slate-700' }` }>
							<Icon name={ copied ? 'check' : 'copy' } size={ 13 } />
							{ copied ? __( 'Copied', 'goodmeet' ) : __( 'Copy link', 'goodmeet' ) }
						</button>
					</div>
					<p className={ SMALL }>
						{ code
							? sprintf( /* translators: %s: class code. */ __( 'Or use class code %s in Classroom.', 'goodmeet' ), code )
							: __( 'Anyone with the link can join.', 'goodmeet' ) }
					</p>
				</div>
			) }
		</div>
	);
}

function Sell( { courseId } ) {
	const [ linked, setLinked ] = useState( null );
	const [ query, setQuery ] = useState( '' );
	const [ found, setFound ] = useState( null );
	const [ available, setAvailable ] = useState( true );
	const [ limit, setLimit ] = useState( SUGGEST );

	useEffect( () => {
		wp.apiFetch( { path: `${ BASE }${ courseId }/products` } ).then( setLinked ).catch( () => setLinked( [] ) );
	}, [ courseId ] );

	useEffect( () => {
		setLimit( SUGGEST );

		const t = setTimeout( () => {
			wp.apiFetch( { path: `/goodmeet-pro/v1/classroom/products?search=${ encodeURIComponent( query ) }` } )
				.then( ( res ) => {
					setAvailable( !! res.available );
					setFound( res.products || [] );
				} )
				.catch( () => setFound( [] ) );
		}, 250 );

		return () => clearTimeout( t );
	}, [ query ] );

	const save = ( ids ) => {
		wp.apiFetch( { path: `${ BASE }${ courseId }/products`, method: 'POST', data: { products: ids } } ).then( setLinked );
	};

	if ( ! available ) {
		return (
			<div className="gmt-flex gmt-flex-col gmt-gap-5 gmt-px-2">
				<p className={ `${ SMALL } gmt-py-2` }>{ __( 'Turn on WooCommerce to sell seats.', 'goodmeet' ) }</p>
			</div>
		);
	}

	const ids = ( linked || [] ).map( ( p ) => p.id );
	const matches = ( query.trim() ? found || [] : [] ).filter( ( p ) => ! ids.includes( p.id ) );

	return (
		<div className="gmt-flex gmt-flex-col gmt-gap-5 gmt-px-2">
			<section className={ GROUP } aria-labelledby="gmt-cr-sell-title">
				<div className={ GROUP_HEAD }>
					<h3 id="gmt-cr-sell-title" className="gmt-m-0 gmt-text-[13.5px] gmt-font-semibold gmt-text-slate-900">
						{ linked && linked.length
							? sprintf( /* translators: %d: number of products. */ _n( '%d product sells this class', '%d products sell this class', linked.length, 'goodmeet' ), linked.length )
							: __( 'Products that sell this class', 'goodmeet' ) }
					</h3>
					{ null === linked && <Spinner /> }
				</div>
				{ linked && ! linked.length && (
					<p className={ `${ SMALL } gmt-px-4 gmt-py-4` }>
						{ __( 'No products yet.', 'goodmeet' ) }
					</p>
				) }
				{ linked && linked.length > 0 && (
					<ul className="gmt-m-0 gmt-p-0 gmt-list-none">
						{ linked.map( ( p ) => (
							<li key={ p.id } className={ GROUP_ROW }>
								<span className="gmt-flex-1 gmt-min-w-0 gmt-truncate gmt-text-[13.5px] gmt-text-slate-900">{ p.name }</span>
								<span className="gmt-text-[13px] gmt-font-medium gmt-text-slate-700 gmt-tabular-nums">{ p.price }</span>
								<button type="button" className={ REMOVE } aria-label={ sprintf( /* translators: %s: product name. */ __( 'Stop selling with %s', 'goodmeet' ), p.name ) } title={ __( 'Remove', 'goodmeet' ) } onClick={ () => save( ids.filter( ( id ) => id !== p.id ) ) }>
									<Icon name="close" size={ 15 } />
								</button>
							</li>
						) ) }
					</ul>
				) }
				{ linked && linked.length > 0 && (
					<p className={ `${ SMALL } gmt-px-4 gmt-py-3 gmt-shadow-[inset_0_1px_0_#EEF0F3]` }>
						{ __( 'A paid order sends the invite.', 'goodmeet' ) }
					</p>
				) }
			</section>

			<div className="gmt-flex gmt-flex-col gmt-gap-1.5">
				<label htmlFor="gmt-cr-sell-search" className="gmt-text-[13px] gmt-font-semibold gmt-text-slate-800">{ __( 'Add a product', 'goodmeet' ) }</label>
				<span className="gmt-relative">
					<span className="gmt-absolute gmt-left-3 gmt-top-1/2 -gmt-translate-y-1/2 gmt-text-slate-400"><Icon name="search" size={ 15 } /></span>
					<input
						id="gmt-cr-sell-search"
						type="search"
						value={ query }
						onChange={ ( e ) => setQuery( e.target.value ) }
						placeholder={ __( 'Search your products', 'goodmeet' ) }
						className={ `${ FIELD } gmt-w-full gmt-pl-9` }
					/>
				</span>
				{ query.trim() && null !== found && ! matches.length && <p className={ SMALL }>{ __( 'No products match.', 'goodmeet' ) }</p> }
				{ matches.length > 0 && (
					<ul className="gmt-m-0 gmt-p-1 gmt-list-none gmt-flex gmt-flex-col gmt-gap-0.5 gmt-rounded-xl gmt-bg-white gmt-shadow-[inset_0_0_0_1px_#E5E7EB]">
						{ matches.slice( 0, limit ).map( ( p ) => (
							<li key={ p.id }>
								<button type="button" onClick={ () => save( [ ...ids, p.id ] ) } className="gmt-w-full gmt-flex gmt-items-center gmt-gap-2 gmt-px-3 gmt-py-2 gmt-rounded-lg gmt-border-0 gmt-bg-transparent hover:gmt-bg-brand-50 gmt-cursor-pointer gmt-text-left">
									<span className="gmt-text-brand"><Icon name="plus" size={ 14 } /></span>
									<span className="gmt-flex-1 gmt-min-w-0 gmt-truncate gmt-text-[13.5px] gmt-text-slate-900">{ p.name }</span>
									<span className="gmt-text-[12.5px] gmt-text-slate-600 gmt-tabular-nums">{ p.price }</span>
								</button>
							</li>
						) ) }
						{ matches.length > limit && (
							<li>
								<button type="button" className={ `${ BTN.link } gmt-px-3 gmt-py-2 gmt-text-[12.5px]` } onClick={ () => setLimit( limit + SUGGEST ) }>
									{ sprintf( /* translators: %d: products not shown yet. */ __( 'Show more (%d)', 'goodmeet' ), matches.length - limit ) }
								</button>
							</li>
						) }
					</ul>
				) }
			</div>
		</div>
	);
}

export default function ProRoster( { course, tab, query, refresh = false, admin = true, onTotal } ) {
	const [ reloadKey, setReloadKey ] = useState( refresh ? 1 : 0 );

	return (
		<>
			{ 'students' === tab && <Students courseId={ course.id } query={ query } reloadKey={ reloadKey } admin={ admin } onTotal={ onTotal } /> }
			{ 'invite' === tab && <Invite course={ course } onSent={ () => setReloadKey( reloadKey + 1 ) } /> }
			{ 'courses' === tab && admin && (
				<div className="gmt-flex gmt-flex-col gmt-gap-5 gmt-px-2">
					<LmsCourses courseId={ course.id } />
				</div>
			) }
			{ 'sell' === tab && admin && <Sell courseId={ course.id } /> }
		</>
	);
}
