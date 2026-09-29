import React, { useRef, useState } from 'react';
import {
	BtnBold,
	BtnBulletList,
	BtnClearFormatting,
	BtnItalic,
	BtnLink,
	BtnNumberedList,
	BtnRedo,
	BtnStrikeThrough,
	BtnUnderline,
	BtnUndo,
	Editor,
	EditorProvider,
	HtmlButton,
	Separator,
	Toolbar,
	useEditorState,
} from 'react-simple-wysiwyg';

import Popover from './Popover';
/* MOTION_COLORS and RING live in common/tokens; the kit consumes them without
   re-exporting, so they must be imported from their own home. */
import { MOTION_COLORS, RING } from '../../../common/tokens';
import { POP_ITEM, POP_ITEM_ACTIVE, POP_ITEM_ON } from './tokens';
import { langString } from '../../../../Helpers';

const { __ } = wp.i18n;

/*
 * The description editor, with a toolbar this screen built rather than
 * inherited.
 *
 * `react-simple-wysiwyg` ships a default editor whose one dropdown is a native
 * `<select>`, and it fakes its own preview by writing the option labels in
 * Unicode mathematical alphanumerics: "Header 1" is spelled with bold sans
 * codepoints and "Code" with monospace ones, because a native option cannot
 * carry a font. That is why the open menu rendered in three different
 * typefaces, none of them this plugin's, and why it read as broken rather than
 * as styled. Those codepoints are also announced letter by letter by some
 * screen readers and are not searchable text.
 *
 * So the toolbar is composed here from the library's own buttons - which keep
 * their commands, their active states and their undo stack - and the one
 * control that could not be styled is replaced by the kit's own popover. The
 * labels are plain words now, drawn at the size and weight they produce.
 */

/* The blocks worth offering. `PRE` is the library's own choice for code and is
   what its command writes, so the list stays interchangeable with the default. */
const BLOCKS = [
	{ tag: 'DIV', key: 'rt_normal', text: 'Normal', className: 'gmt-text-[13.5px]' },
	{ tag: 'H1', key: 'rt_heading_one', text: 'Heading 1', className: 'gmt-text-[17px] gmt-font-bold gmt-leading-6' },
	{ tag: 'H2', key: 'rt_heading_two', text: 'Heading 2', className: 'gmt-text-[15px] gmt-font-semibold' },
	{ tag: 'PRE', key: 'rt_code', text: 'Code', className: 'gmt-text-[13px] gmt-font-mono' },
];

const TRIGGER = `gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-h-7 gmt-pl-2.5 gmt-pr-1.5 gmt-ml-0.5 gmt-rounded-md gmt-border-0 gmt-bg-white gmt-text-slate-700 hover:gmt-text-slate-900 gmt-text-[12.5px] gmt-font-medium gmt-leading-none gmt-cursor-pointer gmt-shadow-[inset_0_0_0_1px_#CBD5E1] hover:gmt-bg-slate-50 ${ MOTION_COLORS } ${ RING }`;

function StyleSelect() {
	const { $el, $selection, htmlMode } = useEditorState();

	const anchorRef = useRef( null );
	const rangeRef = useRef( null );
	const [ open, setOpen ] = useState( false );

	if ( htmlMode ) {
		return null;
	}

	const current = BLOCKS.find( ( block ) => block.tag === ( $selection && $selection.nodeName ) ) || BLOCKS[ 0 ];

	/*
	 * The caret, kept.
	 *
	 * Opening the panel moves focus out of the editable, and the library's own
	 * editor clears its stored selection on any click outside itself. Saving
	 * the live range on the way down, before either happens, is what lets the
	 * command still know which paragraph it was asked about.
	 */
	const remember = () => {
		const selection = window.getSelection();

		if ( ! selection || ! selection.rangeCount || ! $el ) {
			return;
		}

		const range = selection.getRangeAt( 0 );

		if ( $el.contains( range.commonAncestorContainer ) ) {
			rangeRef.current = range.cloneRange();
		}
	};

	const apply = ( tag ) => {
		setOpen( false );

		if ( $el ) {
			$el.focus();

			if ( rangeRef.current ) {
				const selection = window.getSelection();
				selection.removeAllRanges();
				selection.addRange( rangeRef.current );
			}
		}

		document.execCommand( 'formatBlock', false, tag );
	};

	return (
		<>
			<button
				type="button"
				ref={ anchorRef }
				title={ langString( 'rt_styles' ) || __( 'Paragraph style', 'goodmeet' ) }
				aria-haspopup="listbox"
				aria-expanded={ open }
				tabIndex={ -1 }
				onMouseDown={ remember }
				onClick={ () => setOpen( ! open ) }
				className={ TRIGGER }
			>
				<span>{ langString( current.key ) || current.text }</span>

				<svg
					width="14"
					height="14"
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					className={ `gmt-flex-none gmt-text-slate-500 gmt-transition-transform gmt-duration-150 motion-reduce:gmt-transition-none ${ open ? 'gmt-rotate-180' : '' }`.trim() }
				>
					<path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			</button>

			<Popover
				anchorRef={ anchorRef }
				open={ open }
				onClose={ () => setOpen( false ) }
				label={ langString( 'rt_styles' ) || __( 'Paragraph style', 'goodmeet' ) }
				width={ 168 }
			>
				<div role="listbox">
					{ BLOCKS.map( ( block ) => {
						const on = block.tag === current.tag;

						return (
							<button
								key={ block.tag }
								type="button"
								role="option"
								aria-selected={ on }
								onMouseDown={ ( event ) => event.preventDefault() }
								onClick={ () => apply( block.tag ) }
								className={ `${ on ? POP_ITEM_ON : POP_ITEM } ${ block.className }` }
							>
								{ langString( block.key ) || block.text }
							</button>
						);
					} ) }
				</div>
			</Popover>
		</>
	);
}

/*
 * @param {Object}   props
 * @param {string}   props.value       HTML, as the form holds it.
 * @param {Function} props.onChange    The library's own event, passed straight
 *                                     through, so this is a drop-in for the
 *                                     default editor it replaces.
 * @param {string}   [props.placeholder]
 */
export default function RichText( { value, onChange, placeholder } ) {
	return (
		<EditorProvider>
			<Editor
				value={ value }
				onChange={ onChange }
				placeholder={ placeholder }
			>
				<Toolbar>
					<BtnUndo />
					<BtnRedo />
					<Separator />
					<BtnBold />
					<BtnItalic />
					<BtnUnderline />
					<BtnStrikeThrough />
					<Separator />
					<BtnNumberedList />
					<BtnBulletList />
					<Separator />
					<BtnLink />
					<BtnClearFormatting />
					<Separator />
					<StyleSelect />

					{ /* Last, and pushed to the end by the toolbar's own rule:
					     it swaps the whole field for its markup, which is a
					     different kind of act from the formatting beside it. */ }
					<HtmlButton />
				</Toolbar>
			</Editor>
		</EditorProvider>
	);
}
