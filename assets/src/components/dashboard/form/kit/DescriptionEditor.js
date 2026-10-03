import React from 'react';

import RichText from './RichText';
import WPEditor, { classicEditorApi } from './WPEditor';

/*
 * The meeting Description field.
 *
 * The WordPress editor where WordPress loaded it (GoodMeet admin screens and
 * the frontend dashboards that announce themselves), the built-in RichText
 * anywhere else. Both take and hand back the same HTML string.
 */
export default function DescriptionEditor( { value, onChange, placeholder } ) {
	if ( ! classicEditorApi() ) {
		return <RichText value={ value } onChange={ onChange } placeholder={ placeholder } />;
	}

	const data = window.goodmeetMeetingsData || {};
	const canUpload = !! data.can_upload_files && !! ( window.wp && window.wp.media );

	return <WPEditor value={ value } onChange={ onChange } placeholder={ placeholder } mediaButtons={ canUpload } />;
}
