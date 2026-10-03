import React, { useState } from 'react';
import { toast } from 'react-toastify';

import { isProActive } from '../../../Helpers';
import { BTN, FIELD, Icon, SMALL } from '../../classroom/ui';
import { Copy, Group, ProTeaser, Row, SectionError, SectionLoading, SectionSaveBar, Toggle, useProSettings } from '../section-parts';

const { __ } = wp.i18n;

/*
 * Settings → Frontend → Page setup.
 *
 * The frontend pages instructors and students work from, who may sign up, and
 * who counts as an instructor. None of it needs Google Classroom: Classroom
 * adds classes to these dashboards when it is on, and nothing when it is off.
 *
 * All of it is GoodMeet Pro's and saves through Pro's own routes. Without Pro
 * this section is a description of what Pro adds and nothing else.
 */

/* The keys this section edits. Classroom's own rules are saved elsewhere. */
const KEYS = [ 'register', 'teach_apply', 'teach_auto', 'instructor_roles' ];

/*
 * One frontend dashboard: which page shows it. Picking or creating a page
 * saves at once, through its own route, so it never waits on the save bar.
 */
function DashboardRow( { role, label, hint, info, pages, onSaved } ) {
	const [ busy, setBusy ] = useState( false );
	const id = `gmt-cr-page-${ role }`;

	const send = ( body ) => {
		setBusy( true );
		wp.apiFetch( { path: '/goodmeet-pro/v1/classroom/dashboard-page', method: 'POST', data: { role, ...body } } )
			.then( ( res ) => {
				onSaved( res );
				toast.success( body.create ? __( 'Page created.', 'goodmeet' ) : __( 'Page saved.', 'goodmeet' ) );
			} )
			.catch( ( err ) => toast.error( err && err.message ? err.message : __( 'Could not save.', 'goodmeet' ) ) )
			.finally( () => setBusy( false ) );
	};

	return (
		<Row id={ id } label={ label } hint={ hint }>
			<div className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-2">
				<select id={ id } className={ `${ FIELD } gmt-flex-1 gmt-min-w-[200px] gmt-pr-8` } value={ info.id || 0 } disabled={ busy } onChange={ ( e ) => send( { page_id: Number( e.target.value ) } ) }>
					<option value={ 0 }>{ __( 'No page yet', 'goodmeet' ) }</option>
					{ pages.map( ( p ) => <option key={ p.id } value={ p.id }>{ p.title }</option> ) }
				</select>
				{ ! info.id && (
					<button type="button" className={ BTN.primary } disabled={ busy } onClick={ () => send( { create: true } ) }>
						<Icon name="plus" size={ 14 } />
						{ busy ? __( 'Creating…', 'goodmeet' ) : __( 'Create page', 'goodmeet' ) }
					</button>
				) }
				{ info.url && (
					<a className={ BTN.secondary } href={ info.url } target="_blank" rel="noopener noreferrer">
						{ __( 'View', 'goodmeet' ) }
						<Icon name="external" size={ 13 } />
					</a>
				) }
				{ info.edit && <a className={ BTN.secondary } href={ info.edit } target="_blank" rel="noopener noreferrer">{ __( 'Edit', 'goodmeet' ) }</a> }
			</div>
			{ info.shortcode && (
				<p className="gmt-m-0 gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-2 gmt-text-[12.5px] gmt-text-slate-500">
					{ __( 'Shortcode', 'goodmeet' ) } <Copy value={ info.shortcode } />
				</p>
			) }
		</Row>
	);
}

/* The real section, mounted only while GoodMeet Pro is active. */
function ProDashboards() {
	const { data, setData, form, setField, setForm, dirty, saving, error, save, discard } = useProSettings( KEYS );

	if ( error ) {
		return <SectionError message={ error } />;
	}

	if ( ! form ) {
		return <SectionLoading />;
	}

	const roles = Array.isArray( form.instructor_roles ) ? form.instructor_roles : [];
	const pending = ( data.applications || [] ).filter( ( a ) => 'pending' === a.status ).length;

	const toggleRole = ( slug ) => {
		setForm( {
			...form,
			instructor_roles: roles.includes( slug ) ? roles.filter( ( r ) => r !== slug ) : [ ...roles, slug ],
		} );
	};

	/* Page picks answer with the dashboards only; keep everything else. */
	const onPageSaved = ( res ) => setData( { ...data, dashboards: res.dashboards, instructor: res.instructor, portal: res.portal } );

	return (
		<div className="gmt-flex gmt-flex-col">
			{ data.dashboards && (
				<Group title={ __( 'Dashboard pages', 'goodmeet' ) } summary={ __( 'The frontend pages where instructors run their meetings and students find theirs.', 'goodmeet' ) }>
					<DashboardRow
						role="instructor"
						label={ __( 'Instructor dashboard', 'goodmeet' ) }
						hint={ __( 'Meetings, students, attendance and their own settings.', 'goodmeet' ) }
						info={ data.dashboards.instructor || {} }
						pages={ data.dashboards.pages || [] }
						onSaved={ onPageSaved }
					/>
					<DashboardRow
						role="student"
						label={ __( 'Student dashboard', 'goodmeet' ) }
						hint={ __( 'Live now, upcoming meetings, attendance and account.', 'goodmeet' ) }
						info={ data.dashboards.student || {} }
						pages={ data.dashboards.pages || [] }
						onSaved={ onPageSaved }
					/>
				</Group>
			) }

			<Group
				title={ __( 'Sign-up', 'goodmeet' ) }
				summary={ __( 'Let people create an account from the login box, and apply to teach.', 'goodmeet' ) }
				action={ ( form.teach_apply || pending > 0 ) && (
					<a className={ BTN.secondary } href="admin.php?page=goodmeet-instructors">
						{ __( 'Review applications', 'goodmeet' ) }
						{ pending > 0 && <span className="gmt-inline-flex gmt-items-center gmt-justify-center gmt-min-w-5 gmt-h-5 gmt-px-1.5 gmt-rounded-full gmt-bg-brand gmt-text-white gmt-text-[11px] gmt-font-semibold">{ pending }</span> }
					</a>
				) }
			>
				<Toggle id="gmt-cr-register" checked={ form.register } onChange={ setField( 'register' ) } label={ __( 'Allow sign-up', 'goodmeet' ) } hint={ __( 'Adds a “Create account” tab to the login box. New accounts are students.', 'goodmeet' ) } />
				{ /*
				   * Applying to teach does not depend on sign-up: people who already
				   * have an account apply from the student dashboard, and the server
				   * honours teach_apply on its own. So the switch is always shown;
				   * hiding it while it stays on would leave a live setting nobody can
				   * see. Sign-up only adds a second place to apply.
				   */ }
				<Toggle id="gmt-cr-teach" checked={ form.teach_apply } onChange={ setField( 'teach_apply' ) } label={ __( 'Let people apply to teach', 'goodmeet' ) } hint={ form.register ? __( 'Sign-up and the student dashboard offer “Teach”. Applicants become instructors once approved.', 'goodmeet' ) : __( 'The student dashboard offers “Teach” to people with an account. Applicants become instructors once approved.', 'goodmeet' ) } />
				{ form.teach_apply && (
					<Toggle id="gmt-cr-auto" checked={ form.teach_auto } onChange={ setField( 'teach_auto' ) } label={ __( 'Approve instructors automatically', 'goodmeet' ) } hint={ __( 'Off: you approve each application under GoodMeet → Instructors. On: applicants can teach right away, and you get an email.', 'goodmeet' ) } />
				) }
			</Group>

			{ Array.isArray( data.roles ) && (
				<Group title={ __( 'Instructors', 'goodmeet' ) } summary={ __( 'Which WordPress roles get the instructor dashboard.', 'goodmeet' ) }>
					<div className="gmt-py-4">
						<p id="gmt-cr-roles" className="gmt-m-0 gmt-mb-2.5 gmt-text-[13px] gmt-font-medium gmt-text-slate-700">{ __( 'Roles that count as instructors', 'goodmeet' ) }</p>
						<div className="gmt-flex gmt-flex-wrap gmt-gap-2" role="group" aria-labelledby="gmt-cr-roles">
							{ data.roles.map( ( r ) => {
								const on = roles.includes( r.slug );

								return (
									<label key={ r.slug } className={ `gmt-inline-flex gmt-items-center gmt-gap-2 gmt-h-8 gmt-px-2.5 gmt-rounded-md gmt-cursor-pointer gmt-text-[13px] ${ on ? 'gmt-bg-slate-50 gmt-shadow-[inset_0_0_0_1px_#CBD5E1] gmt-text-slate-900' : 'gmt-bg-white gmt-shadow-[inset_0_0_0_1px_#E5E7EB] gmt-text-slate-600' }` }>
										<input type="checkbox" checked={ on } onChange={ () => toggleRole( r.slug ) } />
										{ r.name }
										{ r.source && <span className="gmt-text-[11px] gmt-font-medium gmt-text-slate-400">{ r.source }</span> }
									</label>
								);
							} ) }
						</div>
						<p className={ `${ SMALL } gmt-mt-3` }>
							{ __( 'Instructors see only their own meetings, students and reports, on the instructor dashboard page set above.', 'goodmeet' ) }
						</p>
					</div>
				</Group>
			) }

			<SectionSaveBar dirty={ dirty } saving={ saving } onSave={ save } onDiscard={ discard } />
		</div>
	);
}

export default function DashboardsSection() {
	/*
	 * WordPress.org's trialware rule: the free plugin carries no locked copy of
	 * a paid feature. Without Pro, nothing below the teaser exists - no fetch,
	 * no form, no route called.
	 */
	if ( ! isProActive() ) {
		return (
			<ProTeaser
				id="gmt-dashboards-pro"
				title={ __( 'Frontend dashboards for instructors and students', 'goodmeet' ) }
				text={ __( 'Give instructors and students their own pages on your site, outside wp-admin.', 'goodmeet' ) }
				bullets={ [
					__( 'Instructor and student dashboards with a sidebar', 'goodmeet' ),
					__( 'Sign-up with instructor approval', 'goodmeet' ),
					__( 'Pick the dashboard pages', 'goodmeet' ),
				] }
			/>
		);
	}

	return <ProDashboards />;
}
