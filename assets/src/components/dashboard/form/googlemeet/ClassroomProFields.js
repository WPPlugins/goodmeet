import React, { useEffect, useState } from 'react';
import ReactSelect from 'react-select';

import FormRow from '../kit/FormRow';
import selectStyles from '../kit/selectStyles';
import { Select, Switch } from '../kit/controls';

const { __, sprintf } = wp.i18n;

/*
 * The Classroom rows GoodMeet Pro answers.
 *
 * Rendered only while GoodMeet Pro is active; every request here goes to Pro's
 * own routes. The first class picked is stored where the single-class picker
 * stores it, so a meeting keeps its main class if Pro is ever turned off.
 */

const topicCache = {};

function loadTopics( courseId ) {
	if ( ! topicCache[ courseId ] ) {
		topicCache[ courseId ] = wp.apiFetch( { path: `/goodmeet-pro/v1/classroom/courses/${ courseId }/topics` } ).catch( () => {
			delete topicCache[ courseId ];
			return [];
		} );
	}

	return topicCache[ courseId ];
}

function TopicRow( { course, value, onChange } ) {
	const [ topics, setTopics ] = useState( null );

	useEffect( () => {
		let live = true;

		loadTopics( course.id ).then( ( list ) => live && setTopics( Array.isArray( list ) ? list : [] ) );

		return () => {
			live = false;
		};
	}, [ course.id ] );

	const options = [
		{ value: '', label: __( 'Class stream (no topic)', 'goodmeet' ) },
		...( topics || [] ).map( ( topic ) => ( { value: topic.id, label: topic.name } ) ),
	];

	return (
		<FormRow
			label={ sprintf( /* translators: %s: class name. */ __( 'Topic in %s', 'goodmeet' ), course.label ) }
			hint={ __( 'Posts to Classwork under this topic.', 'goodmeet' ) }
		>
			{ ( id ) => (
				<Select
					id={ id }
					name={ course.id }
					value={ value || '' }
					onChange={ ( name, next ) => onChange( name, next ) }
					options={ null === topics ? [ { value: '', label: __( 'Loading topics…', 'goodmeet' ) } ] : options }
					disabled={ null === topics }
				/>
			) }
		</FormRow>
	);
}

export default function ClassroomProFields( { formData, handleChange, courses, loading } ) {
	const options = courses.map( ( course ) => ( {
		value: course.id,
		label: course.section ? sprintf( '%1$s · %2$s', course.name, course.section ) : course.name,
	} ) );

	/* `classroom_course_ids` holds every class, main one first, once Pro has
	   touched the meeting; before that only the single-class field is set. */
	const chosen = ( Array.isArray( formData.classroom_course_ids ) ? formData.classroom_course_ids : [ formData.classroom_course_id ] )
		.map( String )
		.filter( ( id, index, all ) => id && 'undefined' !== id && all.indexOf( id ) === index );

	/* Classes saved on the meeting but no longer active stay listed by ID. */
	const value = chosen.map( ( id ) => options.find( ( o ) => o.value === id ) || { value: id, label: sprintf( /* translators: %s: Classroom course ID. */ __( 'Class %s (not active)', 'goodmeet' ), id ) } );

	const topics = formData.classroom_topics && 'object' === typeof formData.classroom_topics ? formData.classroom_topics : {};

	/* One field, one update: the form's handler spreads the state it closed
	   over, so two calls in a row would lose the first. Pro reads the main
	   class from the head of this list. */
	const pick = ( picked ) => handleChange( 'classroom_course_ids', ( picked || [] ).map( ( o ) => String( o.value ) ) );

	const setTopic = ( courseId, topicId ) => {
		const next = { ...topics };

		if ( topicId ) {
			next[ courseId ] = topicId;
		} else {
			delete next[ courseId ];
		}

		handleChange( 'classroom_topics', next );
	};

	return (
		<>
			<FormRow
				label={ __( 'Classes', 'goodmeet' ) }
				hint={ __( 'Post this meeting to one class or several.', 'goodmeet' ) }
			>
				{ ( id ) => (
					<ReactSelect
						inputId={ id }
						isMulti
						isLoading={ loading }
						isDisabled={ loading }
						options={ options }
						value={ value }
						onChange={ pick }
						className="gmt-w-full"
						classNamePrefix="gmt-rs"
						menuPortalTarget={ document.body }
						placeholder={ loading ? __( 'Loading classes…', 'goodmeet' ) : __( 'Choose classes', 'goodmeet' ) }
						noOptionsMessage={ () => __( 'No active classes', 'goodmeet' ) }
						styles={ selectStyles() }
					/>
				) }
			</FormRow>

			{ value.map( ( course ) => (
				<TopicRow
					key={ course.value }
					course={ { id: course.value, label: course.label } }
					value={ topics[ course.value ] }
					onChange={ setTopic }
				/>
			) ) }

			{ value.length > 0 && (
				<FormRow
					label={ __( 'Only class students can open the page', 'goodmeet' ) }
					hint={ __( 'Signed-in students on these class lists. Hosts and admins always can.', 'goodmeet' ) }
				>
					{ ( id ) => (
						<Switch
							id={ id }
							name="classroom_roster_only"
							checked={ !! formData.classroom_roster_only }
							onChange={ handleChange }
						/>
					) }
				</FormRow>
			) }
		</>
	);
}
