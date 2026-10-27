import React from 'react';

import Listbox, { LONG_LIST } from './Listbox';
import { langString } from '../../../../Helpers';

/*
 * The kit's stylesheet, imported by the kit.
 *
 * In MeetingHub only the wizard imports create-meeting.css, and the settings
 * screens get its segmented-control reset by accident: webpack puts every
 * imported stylesheet in the one main.build.css, so a rule imported by any
 * screen reaches all of them. Here the settings screens shipped before the
 * wizard did, and the accident did not happen - the radios inside every
 * segmented control rendered as bare circles. The controls that need the
 * reset now bring it with them.
 */
import '../../create-meeting.css';
/*
 * MOTION_COLORS is a house value that lives in common/tokens; the kit consumes
 * it, it does not re-export it. Importing it from './tokens' resolves to
 * undefined and the transition silently stops being applied.
 */
import { MOTION_COLORS } from '../../../common/tokens';
import { DISABLED, INPUT, SELECT, TEXTAREA } from './tokens';

/*
 * The controls, as plain functions over the kit's token strings.
 *
 * One file rather than six, because each of these is a single element and a
 * class string; split across six files the imports would outweigh the code.
 *
 * None of them own state. The form holds the value and the handler, which is
 * what lets the same component serve the create form and the edit form without
 * knowing which one it is in.
 *
 * These deliberately do not reuse `common/fields/MhInput` and its siblings.
 * Those render through `gmt-form-group`, which every Platform Settings tab
 * also renders through, so restyling them to fix this screen would silently
 * restyle Settings.
 */

/* --------------------------------------------------------------- the lock -- */

/*
 * There is no Pro badge in this file. `common/MhProBadge` is the Pro badge.
 *
 * There was one here: a violet pill, #7C3AED on #F3EEFE, invented for this
 * screen. It measured fine and it was still wrong, because the plugin already
 * had a badge for exactly this - the dark #0A1B33 chip with gold type and a
 * closed padlock - and MhInput, MhSelect, MhCreatableSelect, MhSwitcher and the
 * Zoom Reports gate all render it. A seventh variant meant the same lock looked
 * like two different products depending on which screen you were standing on,
 * and the wizard's violet was the odd one out on a Zoom form whose old shell,
 * one platform away, showed the dark one.
 *
 * That shared component is also the one that already solved the parts this copy
 * had not: the padlock that says *why* the row will not move, and the
 * `<span>`-or-`<button>` split that stops a decorative badge taking focus.
 *
 * The switch used to render it here, beside itself. It does not any more, and
 * neither does anything else in this file: `kit/ProLock` renders it and the row
 * helpers hand it to `FormRow` as a badge, next to the label. Doing it per
 * control was why a locked select and a locked number field had no badge at all
 * - they were disabled and left to explain themselves, which a greyed box with
 * a barred cursor cannot do.
 */

/*
 * The "New" badge.
 *
 * Measured: #146C30 on #F0FAF3 is 6.11:1. The brand ramp rather than a second
 * accent, because "new" is the plugin talking about itself and the plugin's
 * colour is blue.
 *
 * A `<span>`, not a button. The Pro tag opens a dialog and so has to be
 * operable; this one states a fact and has nothing to do when pressed.
 */
export function NewTag() {
	return (
		<span className="gmt-inline-flex gmt-items-center gmt-flex-none gmt-px-2 gmt-py-0.5 gmt-rounded-md gmt-bg-[#F0FAF3] gmt-text-[#146C30] gmt-text-[11px] gmt-font-semibold gmt-uppercase gmt-tracking-[0.04em]">
			{ langString( 'new' ) }
		</span>
	);
}

/* ------------------------------------------------------------------ text -- */

export function TextInput( { id, name, value, onChange, type = 'text', placeholder, required, maxLength, disabled, invalid = false } ) {
	return (
		<input
			id={ id }
			name={ name }
			type={ type }
			value={ value ?? '' }
			placeholder={ placeholder }
			required={ required }
			maxLength={ maxLength }
			disabled={ disabled }
			onChange={ ( event ) => onChange( name, event.target.value ) }
			aria-invalid={ invalid || undefined }
			/*
			 * The red edge is not a class here. `INPUT` already carries a
			 * `shadow-[...]`, and a second shadow utility on the same element is
			 * emitted in Tailwind's order rather than the string's, so which one
			 * won would not be this file's decision. `create-meeting.css` styles
			 * `input[aria-invalid]` instead, which wins on specificity.
			 */
			className={ `${ INPUT } ${ DISABLED } gmt-w-full` }
		/>
	);
}

export function TextArea( { id, name, value, onChange, placeholder, disabled } ) {
	return (
		<textarea
			id={ id }
			name={ name }
			value={ value ?? '' }
			placeholder={ placeholder }
			disabled={ disabled }
			onChange={ ( event ) => onChange( name, event.target.value ) }
			className={ `${ TEXTAREA } ${ DISABLED } gmt-w-full` }
		/>
	);
}

/*
 * Native under eight options, the kit's own listbox over it.
 *
 * The threshold is not a taste call. A native select is genuinely the better
 * control for a short list: one tab stop, the platform's own gesture to open
 * it, and the system wheel on a phone. What it cannot do is the timezone row -
 * a hundred and forty options behind a menu that cannot be searched, cannot be
 * styled, and opens as a bare column of text next to a form that looks nothing
 * like it.
 *
 * Deciding here rather than at the call site is the same rule `fitsSegmented`
 * follows for the segmented control: one place answers it, so all five
 * platforms answer it identically and no row is judged by eye.
 */
export function Select( { id, name, value, onChange, options = [], disabled, ariaLabel, width = 0 } ) {
	if ( options.length > LONG_LIST ) {
		return (
			<Listbox
				id={ id }
				name={ name }
				value={ value }
				onChange={ onChange }
				options={ options }
				disabled={ disabled }
				ariaLabel={ ariaLabel }
				width={ width }
			/>
		);
	}

	return (
		<select
			id={ id }
			name={ name }
			value={ value ?? '' }
			disabled={ disabled }
			onChange={ ( event ) => onChange( name, event.target.value ) }
			className={ `${ SELECT } ${ DISABLED } gmt-w-full` }
		>
			{ options.map( ( option ) => (
				<option key={ option.value } value={ option.value }>
					{ option.label }
				</option>
			) ) }
		</select>
	);
}

/* ---------------------------------------------------------------- switch -- */

/*
 * A real checkbox, restyled, rather than a div with `role="switch"`.
 *
 * Keeping the native input keeps the label association, the focus ring, the
 * space-bar toggle and the high-contrast-mode rendering, none of which a
 * hand-built switch gets without work.
 *
 * 44x24 drawn with a 44x44 hit area, which is Platform Settings' switch to the
 * pixel - see `.gmt-sl-group .gmt-form-group .input-wrapper
 * .gmt-switch-field` in settings-list.scss. It was 40x22 here for one pass,
 * which is a difference nobody can name and everybody can feel when the two
 * screens are opened in turn. The drawn control is 24px tall, which clears
 * WCAG 2.5.8 at AA on its own; the invisible 44px input on top of it is what
 * makes the target comfortable.
 */
/*
 * The thumb is driven from `checked` directly rather than from a
 * `peer-checked:` variant. The thumb is the input's grandchild, not its
 * sibling, and Tailwind's peer variants only reach siblings - written that way
 * the track would colour and the thumb would never move. The focus ring still
 * comes from `peer-focus-visible:`, which does sit on a sibling.
 */
export function Switch( { id, name, checked, onChange, disabled } ) {

	/*
	 * One complete ground per state, never a base plus an override.
	 *
	 * This was written additively - the checked/unchecked pair, then a
	 * `disabled ? 'gmt-opacity-50 peer-hover:gmt-bg-slate-300' : ''` appended
	 * after it - and the override lost, because Tailwind emits utilities in its
	 * own order rather than the class string's. `peer-hover:bg-slate-400` is
	 * emitted after `peer-hover:bg-slate-300`, so a *disabled* switch still
	 * darkened under the pointer, and a disabled switch that was *on* flipped
	 * from brand green to grey on hover, because the arbitrary `#146C30` is
	 * emitted before the named slate.
	 *
	 * Both are the same failure: a control that cannot act was answering the
	 * pointer as though it could. The disabled branches carry no hover at all
	 * now, which is the whole point of being disabled.
	 */
	const track = disabled
		? `${ checked ? 'gmt-bg-brand' : 'gmt-bg-slate-300' } gmt-opacity-50`
		: ( checked
			? 'gmt-bg-brand peer-hover:gmt-bg-[#146C30]'
			: 'gmt-bg-slate-300 peer-hover:gmt-bg-slate-400' );

	return (
		<span className="gmt-inline-flex gmt-items-center gmt-gap-2.5">
			<span className="gmt-inline-flex gmt-items-center gmt-relative gmt-flex-none">
				<input
					id={ id }
					name={ name }
					type="checkbox"
					role="switch"
					checked={ !! checked }
					disabled={ disabled }
					onChange={ () => onChange( name, ! checked ) }
					/*
					 * `gmt-sw-input` is not decoration. `gmt-opacity-0` is
					 * `.gmt-tw .gmt-opacity-0` at (0,2,0), and wp-admin's
					 * `input[type="checkbox"]:disabled` at (0,2,1) beats it - so
					 * every disabled switch had WordPress's own checkbox, sized
					 * to 44x44 by the utilities here, painted over the pill.
					 * create-meeting.css hangs the real reset off this class.
					 */
					className={ `gmt-sw-input gmt-peer gmt-absolute gmt-top-1/2 gmt-left-0 gmt--translate-y-1/2 gmt-z-10 gmt-w-11 gmt-h-11 gmt-m-0 gmt-opacity-0 ${ disabled ? 'gmt-cursor-not-allowed' : 'gmt-cursor-pointer' }` }
				/>

				{ /*
				  * The track's hover comes from `peer-hover:`, driven by the
				  * real input sitting invisibly on top of it. Without it the
				  * switch was the one control on the screen that looked the
				  * same under the pointer as at rest.
				  */ }
				<span
					aria-hidden="true"
					className={ `gmt-block gmt-w-11 gmt-h-6 gmt-rounded-full ${ track } peer-focus-visible:gmt-outline peer-focus-visible:gmt-outline-2 peer-focus-visible:gmt-outline-offset-2 peer-focus-visible:gmt-outline-brand ${ MOTION_COLORS }` }
				>
					<span
						className={ `gmt-block gmt-w-[18px] gmt-h-[18px] gmt-mt-[3px] gmt-rounded-full gmt-bg-white gmt-shadow-sm ${ MOTION_COLORS } gmt-transition-transform ${ checked ? 'gmt-ml-[23px]' : 'gmt-ml-[3px]' }` }
					/>
				</span>
			</span>

		</span>
	);
}
