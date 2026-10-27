import React, { useEffect, useMemo, useState } from 'react';
import Select from 'react-select';
import AsyncSelect from 'react-select/async';

import FormRow from '../kit/FormRow';
import Notice from '../kit/Notice';
import Segmented from '../kit/Segmented';
import StepCard from '../kit/StepCard';
import selectStyles from '../kit/selectStyles';
import { MOTION_COLORS, R_CONTROL, RING } from '../../../common/tokens';

const { __, sprintf } = wp.i18n;

/*
 * "Add to a course": show the meeting on LMS course pages and lessons.
 *
 * Rendered only when an extension fills `goodmeetMeetingsData.lms` through the
 * `goodmeet_meeting_form_lms` filter: { lms: [ { key, label } ], rest, createCourseUrls }.
 * Without that data the card, its requests and its payload keys do not exist.
 *
 * The attachments live in `formData.lms_links` as rows carrying their labels
 * ({ lms, lms_label, course, course_title, lesson, lesson_title }) and go out
 * as `lms_links` ([ { lms, course, lesson } ]) and `lms_access` with the meeting.
 * On the edit screen `lms_links` stays undefined until the saved attachments
 * have loaded, and nothing is sent until then, so a failed load can never
 * detach anything.
 */

/* The card's data, or null when nobody supplied it. */
export function lmsData() {
	const data = window.goodmeetMeetingsData && window.goodmeetMeetingsData.lms;

	return data && Array.isArray( data.lms ) && data.lms.length && data.rest ? data : null;
}

/* Saved attachments, as card rows. */
export function loadMeetingLinks( meetingId ) {
	const data = lmsData();

	if ( ! data || ! meetingId ) {
		return Promise.resolve( null );
	}

	return wp.apiFetch( { path: `/${ data.rest }/meetings/${ meetingId }/links` } ).then( ( response ) => ( {
		links: Array.isArray( response && response.links ) ? response.links : [],
		access: response && 'public' === response.access ? 'public' : 'students',
	} ) );
}

/*
 * The card's part of the save payload.
 *
 * @param {Object}  formData
 * @param {boolean} always   True on the edit screen, where an empty list means
 *                           "detach everything"; on create an empty list is
 *                           simply not sent.
 */
export function lmsPayload( formData, always = false ) {
	if ( ! lmsData() || ! Array.isArray( formData.lms_links ) || ( ! always && ! formData.lms_links.length ) ) {
		return {};
	}

	return {
		lms_links: formData.lms_links.map( ( link ) => ( {
			lms: link.lms,
			course: Number( link.course ) || 0,
			lesson: Number( link.lesson ) || 0,
		} ) ),
		lms_access: 'public' === formData.lms_access ? 'public' : 'students',
	};
}

/* ------------------------------------------------------------- requests -- */

const courseCache = {};
const lessonCache = {};

function fetchCourses( rest, search = '' ) {
	const key = search.trim().toLowerCase();

	if ( ! courseCache[ key ] ) {
		courseCache[ key ] = wp.apiFetch( { path: `/${ rest }/courses?search=${ encodeURIComponent( key ) }` } )
			.then( ( list ) => ( Array.isArray( list ) ? list : [] ) )
			.catch( ( error ) => {
				delete courseCache[ key ];
				throw error;
			} );
	}

	return courseCache[ key ];
}

function fetchLessons( rest, courseId ) {
	if ( ! lessonCache[ courseId ] ) {
		lessonCache[ courseId ] = wp.apiFetch( { path: `/${ rest }/courses/${ courseId }/lessons` } )
			.then( ( list ) => ( Array.isArray( list ) ? list : [] ) )
			.catch( ( error ) => {
				delete lessonCache[ courseId ];
				throw error;
			} );
	}

	return lessonCache[ courseId ];
}

/* --------------------------------------------------------------- pieces -- */

/* The LMS name as quiet text: one more word in the row, not one more coloured pill. */
function LmsName( { label } ) {
	return (
		<span className="gmt-flex-none gmt-whitespace-nowrap gmt-text-[12.5px] gmt-font-normal gmt-text-slate-500">
			{ label }
		</span>
	);
}

const ICON_COURSE = (
	<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
		<path d="M4 19.5V5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2Z" />
		<path d="M19 18v3H6a2 2 0 0 1-2-1.5" />
	</svg>
);

const ICON_LESSON = (
	<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
		<rect x="3" y="5" width="13" height="14" rx="2" />
		<path d="m16 10 5-3v10l-5-3" />
	</svg>
);

const ICON_REMOVE = (
	<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
		<path d="M18 6 6 18M6 6l12 12" />
	</svg>
);

const ICON_PLUS = (
	<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
		<path d="M12 5v14M5 12h14" />
	</svg>
);

/*
 * One row of a single hairline list: a neutral glyph (book for the course
 * page, camera for a lesson), the course, then where it shows in quiet text.
 */
function Attachment( { link, onRemove } ) {
	const isLesson = Number( link.lesson ) > 0;
	const where = isLesson
		? sprintf( /* translators: %s: lesson title. */ __( 'Lesson: %s', 'goodmeet' ), link.lesson_title || `#${ link.lesson }` )
		: __( 'Course page', 'goodmeet' );

	return (
		<li className="gmt-flex gmt-items-center gmt-gap-3 gmt-min-h-[60px] gmt-pl-3 gmt-pr-1 gmt-py-2 [&+&]:gmt-shadow-[inset_0_1px_0_#EEF0F3]">
			<span className="gmt-flex gmt-items-center gmt-justify-center gmt-flex-none gmt-w-8 gmt-h-8 gmt-rounded-lg gmt-bg-slate-100 gmt-text-slate-600">
				{ isLesson ? ICON_LESSON : ICON_COURSE }
			</span>

			<span className="gmt-flex gmt-flex-col gmt-gap-0.5 gmt-flex-1 gmt-min-w-0">
				<span className="gmt-line-clamp-2 gmt-break-words gmt-text-[14px] gmt-font-semibold gmt-leading-5 gmt-text-slate-900">
					{ link.course_title || sprintf( /* translators: %d: course ID. */ __( 'Course #%d', 'goodmeet' ), Number( link.course ) ) }
				</span>
				<span className="gmt-min-w-0 gmt-line-clamp-2 gmt-break-words gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-600">
					{ `${ link.lms_label || link.lms } · ${ where }` }
				</span>
			</span>

			<button
				type="button"
				onClick={ onRemove }
				className={ `gmt-flex gmt-items-center gmt-justify-center gmt-flex-none gmt-w-11 gmt-h-11 gmt-p-0 ${ R_CONTROL } gmt-border-0 gmt-bg-transparent gmt-shadow-none gmt-text-slate-500 gmt-cursor-pointer hover:gmt-bg-[#FEF3F2] hover:gmt-text-[#B42318] ${ MOTION_COLORS } ${ RING }` }
				aria-label={ sprintf( /* translators: %s: course title, then where in it (course page or lesson). */ __( 'Remove from %s', 'goodmeet' ), `${ link.course_title || link.course }, ${ where }` ) }
				title={ __( 'Remove', 'goodmeet' ) }
			>
				{ ICON_REMOVE }
			</button>
		</li>
	);
}

/* Course options, grouped by LMS when more than one is active. */
function courseOptions( list, lmsCount ) {
	const options = list.map( ( course ) => ( {
		value: Number( course.id ),
		label: course.title || sprintf( /* translators: %d: course ID. */ __( 'Course #%d', 'goodmeet' ), Number( course.id ) ),
		course,
	} ) );

	if ( lmsCount < 2 ) {
		return options;
	}

	const groups = [];

	options.forEach( ( option ) => {
		let group = groups.find( ( g ) => g.key === option.course.lms );

		if ( ! group ) {
			group = { key: option.course.lms, label: option.course.lms_label, options: [] };
			groups.push( group );
		}

		group.options.push( option );
	} );

	return groups;
}

const STATUS_LABEL = () => ( {
	draft: __( 'Draft', 'goodmeet' ),
	pending: __( 'Pending', 'goodmeet' ),
	private: __( 'Private', 'goodmeet' ),
	future: __( 'Scheduled', 'goodmeet' ),
} );

function CourseOption( option, { context } ) {
	const status = STATUS_LABEL()[ option.course.status ];

	/* The menu renders in a portal on <body>, outside `.gmt-tw`, where the
	   scoped utilities do not reach; it is styled inline. */
	if ( 'menu' === context ) {
		return (
			<span style={ { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 } }>
				<span style={ { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }>{ option.label }</span>
				{ status && (
					<span style={ { flex: 'none', padding: '1px 6px', borderRadius: '4px', background: '#F1F5F9', color: '#475569', fontSize: '11px', fontWeight: 500, lineHeight: '16px' } }>{ status }</span>
				) }
			</span>
		);
	}

	return (
		<span className="gmt-flex gmt-items-center gmt-gap-2 gmt-min-w-0">
			<span className="gmt-truncate">{ option.label }</span>
			{ /* Hidden on a phone, where the title needs the room more. */ }
			<span className="gmt-flex max-[600px]:gmt-hidden">
				<LmsName label={ option.course.lms_label } />
			</span>
		</span>
	);
}

/* Group headings in the menus: quiet small caps, the way a menu section reads. */
function pickerStyles() {
	const base = selectStyles();

	return {
		...base,
		group: ( style ) => ( { ...style, padding: '4px 0' } ),
		groupHeading: ( style ) => ( {
			...style,
			margin: 0,
			padding: '6px 10px 4px',
			fontSize: '11px',
			fontWeight: 600,
			letterSpacing: '0.04em',
			color: '#64748B',
		} ),
		singleValue: ( style ) => ( { ...base.singleValue( style ), display: 'flex', alignItems: 'center', maxWidth: 'calc(100% - 8px)' } ),
	};
}

const ACCESS_WRAP = 'gmt-w-full max-[600px]:[&_.gmt-seg]:gmt-grid max-[600px]:[&_.gmt-seg]:gmt-grid-cols-2 max-[600px]:[&_.gmt-seg]:gmt-w-full max-[600px]:[&_.gmt-opt]:gmt-h-auto max-[600px]:[&_.gmt-opt]:gmt-min-h-[40px] max-[600px]:[&_.gmt-opt]:gmt-py-2 max-[600px]:[&_.gmt-opt]:gmt-px-2 max-[600px]:[&_.gmt-opt]:gmt-whitespace-normal max-[600px]:[&_.gmt-opt]:gmt-text-center max-[600px]:[&_.gmt-opt]:gmt-leading-[18px]';

/* ----------------------------------------------------------------- card -- */

export default function LmsCoursesCard( { formData, handleChange, meetingId = 0, loadError = '' } ) {
	const data = lmsData();
	const [ courses, setCourses ] = useState( [] );
	const [ state, setState ] = useState( 'loading' );
	const [ error, setError ] = useState( '' );
	const [ course, setCourse ] = useState( null );
	const [ lessons, setLessons ] = useState( [] );
	const [ lessonsState, setLessonsState ] = useState( 'idle' );
	const [ lesson, setLesson ] = useState( 0 );
	// The access answer stays folded to one line until someone asks to change it.
	const [ accessOpen, setAccessOpen ] = useState( false );

	// Opening the choice hands focus to the answer in force, not back to the page.
	useEffect( () => {
		const checked = accessOpen ? document.querySelector( 'input[name="lms_access"]:checked' ) : null;

		if ( checked ) {
			checked.focus();
		}
	}, [ accessOpen ] );

	const rest = data ? data.rest : '';
	const lmsCount = data ? data.lms.length : 0;

	useEffect( () => {
		if ( ! rest ) {
			return;
		}

		fetchCourses( rest )
			.then( ( list ) => {
				setCourses( list );
				setState( 'ready' );
			} )
			.catch( ( err ) => {
				setError( err && err.message ? err.message : '' );
				setState( 'error' );
			} );
	}, [ rest ] );

	useEffect( () => {
		setLesson( 0 );
		setLessons( [] );

		if ( ! course ) {
			setLessonsState( 'idle' );
			return;
		}

		setLessonsState( 'loading' );

		// Fresh each time a course is picked: a lesson may have taken a meeting in another tab.
		delete lessonCache[ course.value ];

		fetchLessons( rest, course.value )
			.then( ( list ) => {
				setLessons( list );
				setLessonsState( 'ready' );
			} )
			.catch( () => setLessonsState( 'error' ) );
	}, [ course ] );

	const defaultOptions = useMemo( () => courseOptions( courses, lmsCount ), [ courses, lmsCount ] );

	if ( ! data ) {
		return null;
	}

	const links = Array.isArray( formData.lms_links ) ? formData.lms_links : null;
	const waiting = ! links && meetingId > 0 && ! loadError;
	const access = 'public' === formData.lms_access ? 'public' : 'students';
	const lmsNames = data.lms.map( ( item ) => item.label ).join( ', ' );

	const keyOf = ( link ) => `${ link.lms }:${ Number( link.course ) }:${ Number( link.lesson ) || 0 }`;

	const lessonOptions = ( () => {
		const whole = { value: 0, label: __( 'Course page', 'goodmeet' ) };
		const topics = [];

		lessons.forEach( ( item ) => {
			const name = item.topic || __( 'Lessons', 'goodmeet' );
			let group = topics.find( ( g ) => g.label === name );

			if ( ! group ) {
				group = { label: name, options: [] };
				topics.push( group );
			}

			group.options.push( {
				value: Number( item.id ),
				label: item.title || `#${ item.id }`,
				// The one meeting this lesson already holds, if any.
				holds: Number( item.meeting ) || 0,
				holdsTitle: item.meeting_title || '',
			} );
		} );

		return [ whole, ...topics ];
	} )();

	const flatLessons = lessonOptions.reduce( ( all, option ) => all.concat( option.options || [ option ] ), [] );
	const pickedLesson = flatLessons.find( ( option ) => option.value === lesson ) || lessonOptions[ 0 ];

	const draft = course ? {
		lms: course.course.lms,
		lms_label: course.course.lms_label,
		course: course.value,
		course_title: course.label,
		lesson: pickedLesson.value,
		lesson_title: pickedLesson.value ? pickedLesson.label : '',
	} : null;
	const duplicate = !! ( draft && links && links.some( ( link ) => keyOf( link ) === keyOf( draft ) ) );
	// A lesson holds one meeting: say so before this one takes the place of another.
	const replaces = pickedLesson && pickedLesson.holds && pickedLesson.holds !== Number( meetingId ) ? pickedLesson.holdsTitle : '';

	const add = () => {
		if ( ! draft || duplicate || ! links ) {
			return;
		}

		handleChange( 'lms_links', [ ...links, draft ] );
		setCourse( null );
	};

	const remove = ( key ) => handleChange( 'lms_links', links.filter( ( link ) => keyOf( link ) !== key ) );

	const loadOptions = ( search ) => fetchCourses( rest, search ).then( ( list ) => courseOptions( list, lmsCount ) );

	/*
	 * The course list is read once per page load and cached, so a course made in
	 * another tab never showed up. Opening the menu re-reads the default list in
	 * the background; what is on screen stays until the fresh list lands.
	 */
	const refreshCourses = () => {
		if ( 'ready' !== state ) {
			return;
		}

		delete courseCache[ '' ];
		fetchCourses( rest ).then( setCourses ).catch( () => {} );
	};

	const createUrls = data.createCourseUrls && 'object' === typeof data.createCourseUrls ? data.createCourseUrls : {};
	const createLinks = data.lms.filter( ( item ) => createUrls[ item.key ] );
	const noCourses = 'ready' === state && ! courses.length;

	return (
		<StepCard
			title={ __( 'Add to a course', 'goodmeet' ) }
			summary={ __( 'Show it on a course page or in a lesson.', 'goodmeet' ) }
		>
			{ waiting && (
				<div className="gmt-px-[18px] gmt-py-3.5" aria-busy="true">
					<div className="gmt-h-[56px] gmt-rounded-[10px] gmt-bg-slate-100 gmt-animate-pulse" />
					<span className="gmt-sr-only">{ __( 'Loading courses…', 'goodmeet' ) }</span>
				</div>
			) }

			{ loadError && (
				<div className="gmt-px-[18px] gmt-py-3.5">
					<Notice
						tone="warn"
						title={ __( 'Could not load the courses this meeting is in', 'goodmeet' ) }
						body={ __( 'Its course links stay as they are when you update. Reload the page to change them.', 'goodmeet' ) }
						detail={ loadError }
					/>
				</div>
			) }

			{ links && links.length > 0 && (
				<div className="gmt-px-[18px] gmt-py-3.5">
					<ul className="gmt-list-none gmt-m-0 gmt-p-0 gmt-rounded-xl gmt-bg-white gmt-shadow-[inset_0_0_0_1px_#E2E8F0]" aria-label={ __( 'Courses this meeting is in', 'goodmeet' ) }>
						{ links.map( ( link ) => (
							<Attachment key={ keyOf( link ) } link={ link } onRemove={ () => remove( keyOf( link ) ) } />
						) ) }
					</ul>
				</div>
			) }

			{ links && noCourses && ! links.length && (
				<div className="gmt-px-[18px] gmt-py-4 gmt-flex gmt-items-start gmt-gap-3">
					<span className="gmt-flex gmt-items-center gmt-justify-center gmt-flex-none gmt-w-9 gmt-h-9 gmt-rounded-[9px] gmt-bg-slate-100 gmt-text-slate-500">
						{ ICON_COURSE }
					</span>
					<span className="gmt-flex gmt-flex-col gmt-gap-1 gmt-min-w-0">
						<span className="gmt-text-[14px] gmt-font-semibold gmt-leading-5 gmt-text-slate-900">{ __( 'No courses yet', 'goodmeet' ) }</span>
						<span className="gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-600">
							{ sprintf( /* translators: %s: list of LMS plugin names. */ __( 'Your courses in %s show up here.', 'goodmeet' ), lmsNames ) }
						</span>
						{ createLinks.length > 0 && (
							<span className="gmt-flex gmt-flex-wrap gmt-gap-x-4 gmt-gap-y-1 gmt-mt-1">
								{ createLinks.map( ( item ) => (
									<a key={ item.key } className="gmt-text-[13px] gmt-font-semibold gmt-text-brand gmt-no-underline hover:gmt-text-brand-hover gmt-underline-offset-2 hover:gmt-underline" href={ createUrls[ item.key ] } target="_blank" rel="noopener noreferrer">
										{ sprintf( /* translators: %s: LMS plugin name. */ __( 'Create a course in %s', 'goodmeet' ), item.label ) }
									</a>
								) ) }
							</span>
						) }
					</span>
				</div>
			) }

			{ 'error' === state && (
				<div className="gmt-px-[18px] gmt-py-3.5">
					<Notice tone="error" title={ __( 'Could not load your courses', 'goodmeet' ) } detail={ error } />
				</div>
			) }

			{ links && ! noCourses && 'error' !== state && (
				<>
					<FormRow
						label={ links.length ? __( 'Add another', 'goodmeet' ) : __( 'Course', 'goodmeet' ) }
					>
						{ ( id ) => (
							<AsyncSelect
								inputId={ id }
								cacheOptions
								defaultOptions={ defaultOptions }
								loadOptions={ loadOptions }
								value={ course }
								onChange={ setCourse }
								onMenuOpen={ refreshCourses }
								isClearable
								isLoading={ 'loading' === state }
								formatOptionLabel={ CourseOption }
								className="gmt-w-full"
								classNamePrefix="gmt-rs"
								menuPortalTarget={ document.body }
								placeholder={ 'loading' === state ? __( 'Loading courses…', 'goodmeet' ) : __( 'Search courses', 'goodmeet' ) }
								noOptionsMessage={ () => __( 'No matching courses', 'goodmeet' ) }
								loadingMessage={ () => __( 'Searching…', 'goodmeet' ) }
								styles={ pickerStyles() }
							/>
						) }
					</FormRow>

					{ course && (
						<FormRow
							top
							label={ __( 'Show it on', 'goodmeet' ) }
							hint={ 'ready' === lessonsState && ! lessons.length ? __( 'No lessons yet.', 'goodmeet' ) : '' }
						>
							{ ( id ) => (
								<span className="gmt-flex gmt-flex-col gmt-gap-2.5 gmt-w-full">
									<Select
										inputId={ id }
										options={ lessonOptions }
										value={ pickedLesson }
										onChange={ ( option ) => setLesson( option ? option.value : 0 ) }
										isLoading={ 'loading' === lessonsState }
										isDisabled={ 'loading' === lessonsState }
										className="gmt-w-full"
										classNamePrefix="gmt-rs"
										menuPortalTarget={ document.body }
										styles={ pickerStyles() }
									/>
									<span className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-2.5">
										<button
											type="button"
											onClick={ add }
											disabled={ duplicate || 'loading' === lessonsState }
											className={ `gmt-inline-flex gmt-items-center gmt-justify-center gmt-gap-1.5 gmt-min-h-11 gmt-px-4 max-[600px]:gmt-w-full ${ R_CONTROL } gmt-border-0 gmt-bg-brand gmt-text-white hover:gmt-text-white focus:gmt-text-white gmt-text-[13.5px] gmt-font-semibold gmt-cursor-pointer hover:gmt-bg-[#146C30] active:gmt-bg-[#0F5A27] disabled:gmt-bg-slate-200 disabled:gmt-text-slate-500 disabled:gmt-cursor-not-allowed ${ MOTION_COLORS } ${ RING }` }
										>
											{ ICON_PLUS }
											{ __( 'Add to course', 'goodmeet' ) }
										</button>
										{ duplicate && (
											<span className="gmt-text-[12.5px] gmt-text-slate-600">{ __( 'Already added.', 'goodmeet' ) }</span>
										) }
									</span>
									{ /* Always in the tree, so a screen reader hears the warning when it appears. */ }
									<span role="status" aria-live="polite" className={ replaces && ! duplicate ? 'gmt-text-[12.5px] gmt-leading-[18px] gmt-text-amber-800' : 'gmt-sr-only' }>
										{ replaces && ! duplicate ? sprintf( /* translators: %s: title of the meeting already on the lesson. */ __( 'Replaces "%s" on this lesson.', 'goodmeet' ), replaces ) : '' }
									</span>
								</span>
							) }
						</FormRow>
					) }
				</>
			) }

			{ links && links.length > 0 && (
				<FormRow
					group
					label={ __( 'Who can join', 'goodmeet' ) }
					hint={ accessOpen && 'students' === access
						? __( 'Plus instructors and admins. Page access still applies.', 'goodmeet' )
						/* Two access rows on one step: say how they stack, in four words. */
						: __( 'Page access still applies.', 'goodmeet' ) }
				>
					{ ( id ) => ( accessOpen ? (
						/* On a phone the two answers share the width as equal
						   tiles whose words may wrap, so the track never runs out
						   of the card. */
						<div className={ ACCESS_WRAP } id={ `${ id }-panel` }>
							<Segmented
								name="lms_access"
								labelledBy={ `${ id }-label` }
								value={ access }
								onChange={ ( next ) => handleChange( 'lms_access', next ) }
								options={ [
									{ value: 'students', label: __( 'Course students', 'goodmeet' ) },
									{ value: 'public', label: __( 'Anyone with link', 'goodmeet' ) },
								] }
							/>
						</div>
					) : (
						/* The answer in force, one line; the choice opens on request. */
						<span className="gmt-flex gmt-items-center gmt-gap-2 gmt-min-w-0">
							<span className="gmt-truncate gmt-text-[13.5px] gmt-font-medium gmt-text-slate-900">
								{ 'public' === access ? __( 'Anyone with link', 'goodmeet' ) : __( 'Course students', 'goodmeet' ) }
							</span>
							<button
								type="button"
								aria-expanded="false"
								aria-controls={ `${ id }-panel` }
								aria-describedby={ `${ id }-label` }
								onClick={ () => setAccessOpen( true ) }
								className={ `gmt-inline-flex gmt-items-center gmt-flex-none gmt-min-h-11 gmt-px-2.5 ${ R_CONTROL } gmt-border-0 gmt-bg-transparent gmt-shadow-none gmt-text-[13.5px] gmt-font-semibold gmt-text-brand hover:gmt-bg-brand-50 hover:gmt-text-brand-hover gmt-cursor-pointer ${ MOTION_COLORS } ${ RING }` }
							>
								{ __( 'Change', 'goodmeet' ) }
							</button>
						</span>
					) ) }
				</FormRow>
			) }
		</StepCard>
	);
}
