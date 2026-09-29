import React from 'react';

import { langString } from '../../../../Helpers';
/* MOTION_COLORS lives in common/tokens; the kit consumes it without
   re-exporting. R_CONTROL is re-exported by the kit, so it stays. */
import { MOTION_COLORS } from '../../../common/tokens';
import { R_CONTROL } from './tokens';
import { RING } from '../../../common/tokens';

/*
 * The meeting thumbnail.
 *
 * The media-library behaviour is `common/ImageUploader.js` unchanged - the same
 * `wp.media` frame, the same single selection, the same two pieces of state
 * handed back. Only the markup differs: that component opens with
 * `gmt-form-group`, which is the 30/70 row every Platform Settings screen also
 * renders through, so it cannot be restyled for this screen without changing
 * those.
 *
 * Two real fixes came with the move, both of them bugs rather than styling.
 *
 * The buttons had no `type`, and a `<button>` inside a `<form>` defaults to
 * `type="submit"` - so "Upload thumbnail" submitted the meeting. The original
 * masked it by calling `preventDefault` on the upload handler, but "Reset" had
 * no such guard and would have created the meeting.
 *
 * The preview `<img>` carried the field's own label as its alt text, which
 * describes the control rather than the picture. It is decorative here - the
 * label beside it already names the thing - so it takes an empty alt and
 * leaves the accessible name to the label.
 */
export default function ThumbnailPicker( { imageUrl, setImageUrl, setImageID } ) {
	const openMediaUploader = ( event ) => {
		event.preventDefault();

		const customUploader = window.wp.media( {
			title: langString( 'choose_thumbnail' ),
			button: { text: langString( 'upload_thumbnail' ) },
			multiple: false,
		} );

		customUploader.on( 'select', () => {
			const attachment = customUploader.state().get( 'selection' ).first().toJSON();
			setImageUrl( attachment.url );
			setImageID( attachment.id );
		} );

		customUploader.open();
	};

	const resetImage = () => {
		setImageUrl( '' );
		setImageID( '' );
	};

	/*
	 * A ring, not a border, and 8px like every other control on the card.
	 *
	 * This read `gmt-border gmt-border-solid gmt-border-slate-300` with
	 * `${ R_CONTROL }` for the radius, and R_CONTROL resolved to `undefined` -
	 * the kit's tokens file imported it without re-exporting it - so the class
	 * string carried the literal word "undefined" and the button rendered with
	 * square corners. Measured at 0px beside a card of 8px controls.
	 *
	 * With that fixed the border was still the odd one out: every control in
	 * this kit draws its edge with an inset shadow, because Preflight is off and
	 * a border also adds a pixel to the box. Same recipe as INPUT, so the button
	 * and the field above it are the same object at rest, on hover and on focus.
	 */
	const button = `gmt-inline-flex gmt-items-center gmt-gap-2 gmt-min-h-10 gmt-px-3.5 gmt-rounded-lg gmt-border-0 gmt-bg-white gmt-text-[13.5px] gmt-font-medium gmt-text-slate-700 hover:gmt-text-slate-900 focus:gmt-text-slate-900 gmt-cursor-pointer gmt-shadow-[0_0_0_1px_#8492A6,0_1px_2px_0_rgba(15,23,42,0.04)] hover:gmt-shadow-[0_0_0_1px_#64748B,0_1px_2px_0_rgba(15,23,42,0.04)] hover:gmt-bg-slate-50 active:gmt-bg-slate-100 ${ MOTION_COLORS } ${ RING }`;

	if ( ! imageUrl ) {
		return (
			<button type="button" onClick={ openMediaUploader } className={ button }>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
					<path d="M12 16V4m0 0L8 8m4-4 4 4" />
					<path d="M20 16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2" />
				</svg>
				{ langString( 'upload_thumbnail' ) }
			</button>
		);
	}

	/*
	 * Once there is a picture, the picture is the control.
	 *
	 * Clicking it reopens the media library, which is what anybody tries first,
	 * and the label under the pointer says so rather than leaving it a guess.
	 * The written button beside it is the one thing the image cannot offer -
	 * taking it off again.
	 *
	 * "Remove", not "Reset". Reset is what a form does to itself; this deletes
	 * one picture, and the word should say which.
	 */
	return (
		<div className="gmt-flex gmt-items-center gmt-gap-3">
			<button
				type="button"
				onClick={ openMediaUploader }
				className={ `gmt-group gmt-relative gmt-block gmt-w-[84px] gmt-h-[56px] gmt-p-0 gmt-rounded-lg gmt-border-0 gmt-overflow-hidden gmt-bg-slate-100 gmt-cursor-pointer gmt-shadow-[inset_0_0_0_1px_#8492A6] ${ MOTION_COLORS } ${ RING }` }
			>
				{ /* Decorative: the row's label already names the field, and the
				     button's own text names the action. */ }
				<img src={ imageUrl } alt="" className="gmt-block gmt-w-full gmt-h-full gmt-object-cover" />

				<span className={ `gmt-absolute gmt-inset-0 gmt-grid gmt-place-items-center gmt-bg-slate-900/0 group-hover:gmt-bg-slate-900/55 gmt-text-[11.5px] gmt-font-semibold gmt-text-white/0 group-hover:gmt-text-white ${ MOTION_COLORS }` }>
					{ langString( 'replace' ) }
				</span>
			</button>

			<button type="button" onClick={ resetImage } className={ button }>
				{ langString( 'remove' ) }
			</button>
		</div>
	);
}
