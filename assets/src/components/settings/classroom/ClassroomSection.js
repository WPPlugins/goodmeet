import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

import { isProActive } from '../../../Helpers';
import { BTN, FIELD, SMALL, SURFACE, Status, TEXT, TITLE } from '../../classroom/ui';
import { Copy, Group, ProTeaser, SectionError, SectionLoading, SectionSaveBar, Toggle, useProSettings } from '../section-parts';

const { __, sprintf } = wp.i18n;

/*
 * Settings → Google Classroom.
 *
 * Only listed while Classroom is on. What it holds is what only makes sense
 * with Classroom: how students sign in with Google, how attendance is read
 * from Meet, and whose Google account instructors' classes live under. The
 * dashboards and sign-up rules that work without Classroom are under
 * Frontend → Page setup.
 */

/* The keys this section edits. The dashboard keys are saved elsewhere. */
const KEYS = [ 'signin', 'autocreate', 'late_minutes', 'absent_percent', 'retention_months', 'instructor_mode', 'coteacher', 'stream', 'stream_files', 'tutor_tab', 'tutor_sessions', 'tutor_start', 'tutor_announce', 'tutor_unenroll', 'coursework' ];

/* The Classroom rules, mounted only while GoodMeet Pro is active. */
function ProClassroom() {
	const { data, form, setField, dirty, saving, error, save, discard } = useProSettings( KEYS );

	if ( error ) {
		return <SectionError message={ error } />;
	}

	if ( ! form ) {
		return <SectionLoading />;
	}

	/* Active LMS plugins (Tutor LMS, LearnPress, Academy LMS); an older Pro only reports the Tutor flag. */
	const lms = Array.isArray( data.lms ) && data.lms.length ? data.lms : ( data.tutor ? [ { key: 'tutor', label: 'Tutor LMS' } ] : [] );
	const tutor = lms.some( ( l ) => 'tutor' === l.key ) || !! data.tutor;

	const modes = [
		{ id: 'school', title: __( 'School account', 'goodmeet' ), text: __( 'Classes are created under the site’s Google account. Instructors never connect Google, and the school owns every class.', 'goodmeet' ) },
		{ id: 'own', title: __( 'Instructor’s own account', 'goodmeet' ), text: __( 'Each instructor connects their own Google account. Their classes belong to them in Classroom.', 'goodmeet' ) },
		{ id: 'choose', title: __( 'Let instructors choose', 'goodmeet' ), text: __( 'Instructors may connect their own account; if they don’t, the school account is used.', 'goodmeet' ) },
	];

	return (
		<div className="gmt-flex gmt-flex-col">
			<Group title={ __( 'Students', 'goodmeet' ) } summary={ __( 'How students log in and find their classes.', 'goodmeet' ) }>
				<Toggle id="gmt-cr-signin" checked={ form.signin } onChange={ setField( 'signin' ) } label={ __( 'Show “Sign in with Google”', 'goodmeet' ) } hint={ __( 'On the login shortcode and on meeting pages that need a login. Staff accounts can never use it.', 'goodmeet' ) } />
				<Toggle id="gmt-cr-autocreate" checked={ form.autocreate } onChange={ setField( 'autocreate' ) } label={ __( 'Create WordPress accounts for Classroom students', 'goodmeet' ) } hint={ __( 'Only when their Google email is on one of your class lists.', 'goodmeet' ) } />
				<div className="gmt-grid gmt-gap-2 gmt-py-3.5 gmt-shadow-[inset_0_1px_0_#EEF0F3]">
					<p className={ SMALL }>{ __( 'Put these on any page:', 'goodmeet' ) }</p>
					<div className="gmt-flex gmt-flex-wrap gmt-gap-x-6 gmt-gap-y-2">
						<span className="gmt-text-[13px] gmt-text-slate-700">{ __( 'Login', 'goodmeet' ) } <Copy value="[goodmeet_login]" /></span>
					</div>
					<div className="gmt-mt-1 gmt-p-3 gmt-rounded-lg gmt-bg-slate-50 gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-600">
						{ __( 'For the Google button, add this site under “Authorized JavaScript origins” of your OAuth client in Google Cloud:', 'goodmeet' ) }{ ' ' }
						<Copy value={ data.origin } />
					</div>
				</div>
			</Group>

			<Group title={ __( 'Class page', 'goodmeet' ) } summary={ __( 'What students see about each class on your site.', 'goodmeet' ) }>
				<Toggle id="gmt-cr-stream" checked={ form.stream } onChange={ setField( 'stream' ) } label={ __( 'Show the class stream', 'goodmeet' ) } hint={ __( 'Announcements and materials from Google Classroom, on the student dashboard class page.', 'goodmeet' ) } />
				{ form.stream && (
					<Toggle id="gmt-cr-stream-files" checked={ form.stream_files } onChange={ setField( 'stream_files' ) } label={ __( 'Show files and links', 'goodmeet' ) } hint={ __( 'Drive files, videos, forms and links attached to posts, plus a “Class files” list.', 'goodmeet' ) } />
				) }
				<Toggle id="gmt-cr-coursework" checked={ form.coursework } onChange={ setField( 'coursework' ) } label={ __( 'Show assignments and grades', 'goodmeet' ) } hint={ __( 'Each student sees their own Classroom assignments: to do, missing, turned in and graded, with due dates. Read-only.', 'goodmeet' ) } />
				{ form.coursework && data.settings.coursework && data.coursework && ! data.coursework.granted && (
					<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-justify-between gmt-gap-3 gmt-mb-3.5 gmt-p-3 gmt-rounded-lg gmt-bg-amber-50 gmt-shadow-[inset_0_0_0_1px_#FDE68A]" role="status">
						<p className="gmt-m-0 gmt-flex-1 gmt-min-w-[240px] gmt-text-[12.5px] gmt-leading-[18px] gmt-text-amber-900">
							{ __( 'Google needs one more permission to read assignments and grades (read-only). Until you allow it, students see no assignments.', 'goodmeet' ) }
						</p>
						<a className={ BTN.secondary } href={ data.coursework.consent }>{ __( 'Allow access', 'goodmeet' ) }</a>
					</div>
				) }
				{ form.coursework && ! data.settings.coursework && (
					<p className={ `${ SMALL } gmt-mb-3.5` }>{ __( 'Save, then allow Google access to assignments and grades.', 'goodmeet' ) }</p>
				) }
			</Group>

			{ lms.length > 0 && (
				<Group
					title={ __( 'LMS course pages', 'goodmeet' ) }
					summary={ sprintf(
						/* translators: %s: active LMS names, like "Tutor LMS, LearnPress". */
						__( 'For %s courses linked to a class in its Courses tab.', 'goodmeet' ),
						lms.map( ( l ) => l.label ).join( ', ' )
					) }
				>
					<Toggle id="gmt-cr-tutor-sessions" checked={ form.tutor_sessions } onChange={ setField( 'tutor_sessions' ) } label={ __( 'Show live sessions on the course page', 'goodmeet' ) } hint={ __( 'Above the curriculum. Everyone sees the schedule; enrolled students get the Join button.', 'goodmeet' ) } />
					<Toggle id="gmt-cr-tutor-start" checked={ form.tutor_start } onChange={ setField( 'tutor_start' ) } label={ __( 'Add a “Go to class” button', 'goodmeet' ) } hint={ __( 'Next to the course’s start or continue button, for enrolled students. It becomes “Join live class” while a session is on.', 'goodmeet' ) } />
					<Toggle id="gmt-cr-tutor-tab" checked={ form.tutor_tab } onChange={ setField( 'tutor_tab' ) } label={ __( 'Add a “Live class” tab', 'goodmeet' ) } hint={ __( 'On the course page: the next session, the class stream and class files, for enrolled students.', 'goodmeet' ) } />
					{ tutor && (
						<Toggle id="gmt-cr-tutor-announce" checked={ form.tutor_announce } onChange={ setField( 'tutor_announce' ) } label={ __( 'Post Tutor LMS announcements to Classroom', 'goodmeet' ) } hint={ __( 'Tutor LMS only. A course announcement is posted to the class stream too, updated when edited and removed when deleted.', 'goodmeet' ) } />
					) }
					<Toggle id="gmt-cr-tutor-unenroll" checked={ form.tutor_unenroll } onChange={ setField( 'tutor_unenroll' ) } label={ __( 'Remove students from the class when their enrollment ends', 'goodmeet' ) } hint={ __( 'When a course enrollment is cancelled or deleted. Students who still have another course with the same class stay in it.', 'goodmeet' ) } />
				</Group>
			) }

			<Group title={ __( 'Attendance', 'goodmeet' ) } summary={ __( 'Read from Google Meet about 15 minutes after each class meeting ends.', 'goodmeet' ) }>
				<div className="gmt-grid gmt-gap-4 sm:gmt-grid-cols-3 gmt-py-4">
					<label className="gmt-flex gmt-flex-col gmt-gap-1.5 gmt-text-[13px] gmt-font-medium gmt-text-slate-700">
						{ __( 'Late if joined after', 'goodmeet' ) }
						<select className={ `${ FIELD } gmt-pr-8` } value={ form.late_minutes } onChange={ ( e ) => setField( 'late_minutes' )( Number( e.target.value ) ) }>
							{ [ 5, 10, 15, 20, 30 ].map( ( v ) => <option key={ v } value={ v }>{ sprintf( /* translators: %d: minutes. */ __( '%d minutes', 'goodmeet' ), v ) }</option> ) }
						</select>
					</label>
					<label className="gmt-flex gmt-flex-col gmt-gap-1.5 gmt-text-[13px] gmt-font-medium gmt-text-slate-700">
						{ __( 'Absent if attended less than', 'goodmeet' ) }
						<select className={ `${ FIELD } gmt-pr-8` } value={ form.absent_percent } onChange={ ( e ) => setField( 'absent_percent' )( Number( e.target.value ) ) }>
							{ [ 25, 50, 75 ].map( ( v ) => <option key={ v } value={ v }>{ sprintf( /* translators: %d: percent. */ __( '%d%% of the class', 'goodmeet' ), v ) }</option> ) }
						</select>
					</label>
					<label className="gmt-flex gmt-flex-col gmt-gap-1.5 gmt-text-[13px] gmt-font-medium gmt-text-slate-700">
						{ __( 'Keep attendance for', 'goodmeet' ) }
						<select className={ `${ FIELD } gmt-pr-8` } value={ form.retention_months } onChange={ ( e ) => setField( 'retention_months' )( Number( e.target.value ) ) }>
							{ [ 6, 12, 24, 36 ].map( ( v ) => <option key={ v } value={ v }>{ sprintf( /* translators: %d: months. */ __( '%d months', 'goodmeet' ), v ) }</option> ) }
						</select>
					</label>
				</div>
			</Group>

			<Group title={ __( 'Instructors', 'goodmeet' ) } summary={ __( 'Which Google account instructors’ classes use.', 'goodmeet' ) }>
				<div className="gmt-grid gmt-gap-2.5 min-[1280px]:gmt-grid-cols-3 gmt-py-4" role="radiogroup" aria-label={ __( 'Google account for instructors', 'goodmeet' ) }>
					{ modes.map( ( m ) => (
						<label key={ m.id } className={ `gmt-flex gmt-flex-col gmt-gap-1 gmt-p-3.5 gmt-rounded-lg gmt-cursor-pointer ${ form.instructor_mode === m.id ? 'gmt-bg-white gmt-shadow-[inset_0_0_0_1.5px_#085DF2]' : 'gmt-bg-white gmt-shadow-[inset_0_0_0_1px_#E5E7EB] hover:gmt-shadow-[inset_0_0_0_1px_#CBD5E1]' }` }>
							<span className="gmt-flex gmt-items-center gmt-gap-2 gmt-text-[13.5px] gmt-font-medium gmt-text-slate-900">
								<input type="radio" name="gmt-cr-mode" value={ m.id } checked={ form.instructor_mode === m.id } onChange={ () => setField( 'instructor_mode' )( m.id ) } />
								{ m.title }
							</span>
							<span className="gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-600">{ m.text }</span>
						</label>
					) ) }
				</div>

				{ 'school' === form.instructor_mode ? (
					<Toggle id="gmt-cr-coteacher" checked={ form.coteacher } onChange={ setField( 'coteacher' ) } label={ __( 'Add the instructor as co-teacher in Classroom', 'goodmeet' ) } hint={ __( 'When a class is created for them, so it also shows in their own Classroom.', 'goodmeet' ) } />
				) : (
					<div className="gmt-mb-3 gmt-p-3 gmt-rounded-lg gmt-bg-amber-50 gmt-text-[12.5px] gmt-leading-[18px] gmt-text-amber-900">
						{ __( 'Add this redirect URI to your OAuth client in Google Cloud, so instructors can connect:', 'goodmeet' ) }{ ' ' }
						<Copy value={ data.redirect } />
						<span className="gmt-block gmt-mt-1">{ __( 'Until your Google app is verified, up to 100 people can connect to it. Each instructor who connects counts.', 'goodmeet' ) }</span>
					</div>
				) }

				<p className={ `${ SMALL } gmt-py-3.5 gmt-shadow-[inset_0_1px_0_#EEF0F3]` }>
					{ __( 'Who counts as an instructor is set under Page setup.', 'goodmeet' ) }{ ' ' }
					<Link className={ BTN.link } to="/dashboards">{ __( 'Open Page setup', 'goodmeet' ) }</Link>
				</p>
			</Group>

			<SectionSaveBar dirty={ dirty } saving={ saving } onSave={ save } onDiscard={ discard } />
		</div>
	);
}

/**
 * @param {Object}   props
 * @param {Object}   props.status   GET /goodmeet/v2/classroom/status.
 * @param {Function} props.onStatus Called with the new status after a change.
 */
export default function ClassroomSection( { status, onStatus } ) {
	const [ busy, setBusy ] = useState( false );
	const pro = isProActive();

	/* Free route: switching Classroom off never needs Pro. */
	const turnOff = () => {
		setBusy( true );
		wp.apiFetch( { path: '/goodmeet/v2/classroom/settings', method: 'POST', data: { enabled: false } } )
			.then( ( next ) => {
				toast.success( __( 'Google Classroom is off. Existing class posts stay in Classroom.', 'goodmeet' ) );
				onStatus( next );
			} )
			.catch( ( err ) => toast.error( err && err.message ? err.message : __( 'Could not save.', 'goodmeet' ) ) )
			.finally( () => setBusy( false ) );
	};

	return (
		<div className="gmt-flex gmt-flex-col gmt-gap-6">
			<div className={ `${ SURFACE } gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-x-4 gmt-gap-y-2 gmt-px-5 gmt-py-4` }>
				<div className="gmt-min-w-0 gmt-flex-1">
					<p className={ `${ TITLE } gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-2` }>
						{ __( 'Google Classroom is on', 'goodmeet' ) }
						{ status && status.granted
							? <Status tone="good">{ __( 'Access allowed', 'goodmeet' ) }</Status>
							: <Status tone="warn">{ __( 'Needs one more permission', 'goodmeet' ) }</Status> }
					</p>
					<p className={ `${ SMALL } gmt-mt-1` }>
						{ status && status.granted
							? __( 'Pick a class in the meeting form to post the meeting to its stream. Classes and attendance are under GoodMeet → Classroom.', 'goodmeet' )
							: (
								<>
									{ __( 'Google has to allow Classroom access once before meetings can be posted to classes.', 'goodmeet' ) }{ ' ' }
									<Link className={ BTN.link } to="/connect">{ __( 'Allow it in Connect', 'goodmeet' ) }</Link>
								</>
							) }
					</p>
				</div>
				<button type="button" className={ `${ BTN.ghost } gmt-h-8 gmt-text-[12.5px]` } onClick={ turnOff } disabled={ busy }>
					{ busy ? __( 'Turning off…', 'goodmeet' ) : __( 'Turn Classroom off', 'goodmeet' ) }
				</button>
			</div>

			{ pro ? (
				<ProClassroom />
			) : (
				<>
					<p className={ TEXT }>
						{ __( 'With GoodMeet free, pick a class when you create a meeting and GoodMeet posts it to the class stream with the time and join link, and keeps the post up to date.', 'goodmeet' ) }
					</p>
					<ProTeaser
						id="gmt-classroom-pro"
						title={ __( 'Classroom rules with GoodMeet Pro', 'goodmeet' ) }
						text={ __( 'Decide how students sign in, how attendance is counted and whose Google account classes live under.', 'goodmeet' ) }
						bullets={ [
							__( 'Students sign in with Google', 'goodmeet' ),
							__( 'Late and absent rules for attendance', 'goodmeet' ),
							__( 'Instructors use the school or their own Google account', 'goodmeet' ),
						] }
					/>
				</>
			) }
		</div>
	);
}
