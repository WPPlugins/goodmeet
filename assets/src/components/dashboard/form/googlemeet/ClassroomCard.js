import React, { useEffect, useState } from 'react';

import FormRow from '../kit/FormRow';
import Notice from '../kit/Notice';
import ProLock from '../kit/ProLock';
import StepCard from '../kit/StepCard';
import ClassroomProFields from './ClassroomProFields';
import { Select, Switch } from '../kit/controls';
import { R_CONTROL, RING } from '../../../common/tokens';
import { isProActive } from '../../../../Helpers';

const { __, sprintf } = wp.i18n;

/*
 * "Tell a Google Classroom class about it."
 *
 * Its own card in the Access step, because posting to a class is an answer to
 * "who is told", which is the question that step asks. It renders only for a
 * site admin: the Classroom connection is the site's, not the host's.
 *
 * The class list is fetched once per page load and shared between the create
 * and edit screens through the module-level promise, so stepping back and
 * forth in the wizard does not refetch it.
 */

let coursesRequest = null;

function loadCourses() {
	if ( ! coursesRequest ) {
		/* Under GoodMeet Pro, the classes this user may post to; else the site's. */
		const path = isProActive() ? '/goodmeet-pro/v1/classroom/my-courses' : '/goodmeet/v2/classroom/courses';

		coursesRequest = wp.apiFetch( { path } ).catch( ( error ) => {
			coursesRequest = null;
			throw error;
		} );
	}

	return coursesRequest;
}

/*
 * Whether the meeting goes to Classroom. Until the switch is touched it
 * follows the saved meeting, so an already linked meeting opens switched on.
 */
export function isSharing( formData ) {
	if ( 'boolean' === typeof formData.classroom_share ) {
		return formData.classroom_share;
	}

	const ids = Array.isArray( formData.classroom_course_ids ) ? formData.classroom_course_ids : [];

	return !! formData.classroom_course_id || ids.length > 0;
}

/* The Classroom part of the save payload; nothing is linked while switched off. */
export function classroomPayload( formData ) {
	if ( ! isSharing( formData ) ) {
		return { classroom_course_id: '', classroom_course_ids: [], classroom_topics: {}, classroom_roster_only: false };
	}

	return {
		classroom_course_id: formData.classroom_course_id || '',
		classroom_course_ids: formData.classroom_course_ids,
		classroom_topics: formData.classroom_topics,
		classroom_roster_only: formData.classroom_roster_only,
	};
}

const LINK = 'gmt-text-[13px] gmt-font-semibold gmt-text-brand hover:gmt-text-brand-hover gmt-underline-offset-2 hover:gmt-underline';

function PostStatus( { meetingId } ) {
	const [ record, setRecord ] = useState( null );
	const [ busy, setBusy ] = useState( false );

	useEffect( () => {
		wp.apiFetch( { path: `/goodmeet/v2/classroom/meetings/${ meetingId }` } )
			.then( setRecord )
			.catch( () => setRecord( null ) );
	}, [ meetingId ] );

	if ( ! record || ! record.status ) {
		return null;
	}

	const retry = () => {
		setBusy( true );
		wp.apiFetch( { path: `/goodmeet/v2/classroom/meetings/${ meetingId }`, method: 'POST' } )
			.then( setRecord )
			.catch( ( error ) => setRecord( { ...record, status: 'failed', error: error.message } ) )
			.finally( () => setBusy( false ) );
	};

	if ( 'posted' === record.status ) {
		return (
			<p className="gmt-m-0 gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-2 gmt-text-[13px] gmt-text-slate-600">
				<span className="gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-font-semibold gmt-text-emerald-700">
					<span className="gmt-w-1.5 gmt-h-1.5 gmt-rounded-full gmt-bg-emerald-500" aria-hidden="true" />
					{ __( 'Posted to the class', 'goodmeet' ) }
				</span>
				{ record.link && (
					<a className={ LINK } href={ record.link } target="_blank" rel="noopener noreferrer">
						{ __( 'View in Classroom', 'goodmeet' ) }
					</a>
				) }
			</p>
		);
	}

	return (
		<Notice
			tone="warn"
			title={ __( 'The class post did not go through', 'goodmeet' ) }
			body={ __( 'The meeting is saved. Try posting to the class again.', 'goodmeet' ) }
			detail={ record.error }
			action={ { label: busy ? __( 'Posting…', 'goodmeet' ) : __( 'Post again', 'goodmeet' ), onClick: retry, disabled: busy } }
		/>
	);
}

export default function ClassroomCard( { formData, handleChange, meetingId = 0 } ) {
	const pro = isProActive();
	const user = ( pro && window.goodmeetClassroomUser ) || null;
	const data = ( window.goodmeetMeetingsData && window.goodmeetMeetingsData.classroom ) || ( user ? { enabled: user.enabled, granted: user.ready, url: user.url } : {} );
	const canManage = !! ( window.goodmeetMeetingsData && window.goodmeetMeetingsData.can_manage ) || !! ( user && user.can_teach );

	const on = isSharing( formData );

	const [ courses, setCourses ] = useState( [] );
	const [ state, setState ] = useState( data.granted ? 'loading' : 'idle' );
	const [ error, setError ] = useState( '' );

	useEffect( () => {
		if ( ! data.granted || ! on ) {
			return;
		}

		loadCourses()
			.then( ( list ) => {
				setCourses( Array.isArray( list ) ? list : [] );
				setState( 'ready' );
			} )
			.catch( ( err ) => {
				setError( err && err.message ? err.message : '' );
				setState( 'error' );
			} );
	}, [ data.granted, on ] );

	if ( ! canManage || ! data.enabled ) {
		return null;
	}

	const summary = __( 'Post the time and join link to a class.', 'goodmeet' );

	/* Most meetings are not for a class: the card stays one switch until asked. */
	const toggle = (
		<FormRow
			label={ __( 'Post to Google Classroom', 'goodmeet' ) }
			hint={ __( 'For class meetings only.', 'goodmeet' ) }
		>
			{ ( id ) => <Switch id={ id } name="classroom_share" checked={ on } onChange={ handleChange } /> }
		</FormRow>
	);

	if ( ! on ) {
		return (
			<StepCard title={ __( 'Google Classroom', 'goodmeet' ) } summary={ summary }>
				{ toggle }
			</StepCard>
		);
	}

	if ( ! data.granted ) {
		return (
			<StepCard title={ __( 'Google Classroom', 'goodmeet' ) } summary={ summary }>
				{ toggle }
				<div className="gmt-px-[18px] gmt-py-3.5">
					<Notice
						tone="warn"
						title={ __( 'Google Classroom access is not allowed yet', 'goodmeet' ) }
						body={ __( 'Finish the Classroom setup once, then pick a class here.', 'goodmeet' ) }
						action={ { label: __( 'Open Classroom setup', 'goodmeet' ), href: data.url } }
					/>
				</div>
			</StepCard>
		);
	}

	const selected = formData.classroom_course_id || '';
	const options = [
		{ value: '', label: 'loading' === state ? __( 'Loading classes…', 'goodmeet' ) : __( 'Do not post', 'goodmeet' ) },
		...courses.map( ( course ) => ( {
			value: course.id,
			label: course.section ? sprintf( '%1$s · %2$s', course.name, course.section ) : course.name,
		} ) ),
	];

	/* A class that was removed or archived since the meeting was saved still
	   shows by its ID, so opening the meeting never silently unlinks it. */
	if ( selected && 'ready' === state && ! courses.some( ( course ) => course.id === selected ) ) {
		options.push( { value: selected, label: sprintf( /* translators: %s: Classroom course ID. */ __( 'Class %s (not active)', 'goodmeet' ), selected ) } );
	}

	const picked = courses.find( ( course ) => course.id === selected );

	return (
		<StepCard title={ __( 'Google Classroom', 'goodmeet' ) } summary={ summary }>
			{ toggle }
			{ pro ? (
				<ClassroomProFields formData={ formData } handleChange={ handleChange } courses={ courses } loading={ 'loading' === state } />
			) : (
			<FormRow
				label={ __( 'Class', 'goodmeet' ) }
				hint={ picked && picked.code ? sprintf( /* translators: %s: class code. */ __( 'Class code %s', 'goodmeet' ), picked.code ) : __( 'Posted to the class stream.', 'goodmeet' ) }
			>
				{ ( id ) => (
					<Select
						id={ id }
						name="classroom_course_id"
						value={ selected }
						onChange={ handleChange }
						options={ options }
						disabled={ 'loading' === state }
					/>
				) }
			</FormRow>
			) }

			{ 'error' === state && (
				<div className="gmt-px-[18px] gmt-pt-3.5">
					<Notice
						tone="error"
						title={ __( 'Could not load your classes', 'goodmeet' ) }
						detail={ error }
						action={ { label: __( 'Open Classroom setup', 'goodmeet' ), href: data.url } }
					/>
				</div>
			) }

			{ meetingId > 0 && (
				<div className="gmt-px-[18px] gmt-py-3 gmt-shadow-[inset_0_1px_0_#F1F5F9]">
					<PostStatus meetingId={ meetingId } />
				</div>
			) }

			{ ! pro && (
				<FormRow
					group
					label={ __( 'More classes and a topic', 'goodmeet' ) }
					hint={ __( 'Several classes, a topic, students only.', 'goodmeet' ) }
					badge={ <ProLock /> }
				>
					{ () => (
						<span
							className={ `gmt-inline-flex gmt-items-center gmt-min-h-10 gmt-px-3 gmt-w-[340px] gmt-max-w-full gmt-bg-slate-50 gmt-text-[13.5px] gmt-text-slate-500 gmt-shadow-[inset_0_0_0_1px_#E2E8F0] ${ R_CONTROL } ${ RING }` }
							aria-disabled="true"
						>
							{ __( 'Choose classes and a topic', 'goodmeet' ) }
						</span>
					) }
				</FormRow>
			) }
		</StepCard>
	);
}
