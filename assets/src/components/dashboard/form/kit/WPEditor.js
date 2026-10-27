import React, { useEffect, useId, useRef } from 'react';

import './wp-editor.scss';

/*
 * The WordPress classic editor (TinyMCE + Quicktags) as a controlled field.
 *
 * WordPress owns everything inside the mount: `wp.editor.initialize()` builds
 * the toolbar, the Visual / Code tabs and the Add media button around a
 * textarea, and moves nodes as it goes. So React renders one empty div and
 * never reconciles its children; the textarea is created here and the whole
 * thing is torn down with `wp.editor.remove()` when the field unmounts (the
 * create wizard unmounts a step when it is hidden).
 *
 * Storage does not change: the field still hands the form an HTML string,
 * through the same `onChange( { target: { value } } )` shape RichText used.
 */

/**
 * The classic editor API, or null when it is not on the page.
 *
 * WordPress keeps the classic API on `wp.oldEditor` as well, because the block
 * editor package also writes to `wp.editor` and may have replaced it.
 *
 * @return {Object|null} API with initialize/remove/autop.
 */
export function classicEditorApi() {
	const wp = window.wp;

	if ( ! wp || typeof window.tinymce === 'undefined' ) {
		return null;
	}

	if ( wp.oldEditor && typeof wp.oldEditor.initialize === 'function' ) {
		return wp.oldEditor;
	}

	if ( wp.editor && typeof wp.editor.initialize === 'function' ) {
		return wp.editor;
	}

	return null;
}

/* Plain text with line breaks (a WooCommerce booking copies a textarea in)
   becomes paragraphs, so its lines do not run together in the Visual tab. */
function prepare( api, value ) {
	const text = value || '';

	if ( text && ! /<[a-z][\s\S]*>/i.test( text ) && /\n/.test( text ) && typeof api.autop === 'function' ) {
		return api.autop( text );
	}

	return text;
}

const COLORS = [
	'0F172A', 'Ink',
	'475569', 'Slate',
	'085DF2', 'Blue',
	'7C3AED', 'Violet',
	'059669', 'Green',
	'D97706', 'Amber',
	'DC2626', 'Red',
	'DB2777', 'Pink',
];

const CONTENT_STYLE = `
	html { background: #fff; }
	body.gmt-desc-body {
		margin: 0;
		padding: 14px 18px 18px;
		font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
		font-size: 14.5px;
		line-height: 1.7;
		color: #0f172a;
		background: #fff;
		-webkit-font-smoothing: antialiased;
	}
	body.gmt-desc-body p { margin: 0 0 12px; }
	body.gmt-desc-body h2 { font-size: 20px; line-height: 1.35; font-weight: 700; margin: 18px 0 8px; letter-spacing: -0.01em; }
	body.gmt-desc-body h3 { font-size: 17px; line-height: 1.4; font-weight: 650; margin: 16px 0 6px; }
	body.gmt-desc-body h4 { font-size: 15px; line-height: 1.45; font-weight: 650; margin: 14px 0 6px; }
	body.gmt-desc-body > :first-child { margin-top: 0; }
	body.gmt-desc-body ul, body.gmt-desc-body ol { margin: 0 0 12px; padding-left: 22px; }
	body.gmt-desc-body li { margin: 2px 0; }
	body.gmt-desc-body a { color: #188038; text-decoration: underline; text-underline-offset: 2px; }
	body.gmt-desc-body blockquote { margin: 0 0 12px; padding: 4px 0 4px 14px; border-left: 3px solid #cbd5e1; color: #475569; }
	body.gmt-desc-body pre { margin: 0 0 12px; padding: 12px 14px; border-radius: 10px; background: #f1f5f9; font: 13px/1.6 ui-monospace, SFMono-Regular, Consolas, Menlo, monospace; white-space: pre-wrap; }
	body.gmt-desc-body hr { border: 0; border-top: 1px solid #e2e8f0; margin: 16px 0; }
	body.gmt-desc-body img { max-width: 100%; height: auto; border-radius: 10px; }
	body.gmt-desc-body.gmt-empty::before {
		content: attr(data-placeholder);
		position: absolute;
		left: 18px;
		right: 18px;
		color: #94a3b8;
		pointer-events: none;
	}
`;

/**
 * @param {Object}   props
 * @param {string}   props.value          HTML.
 * @param {Function} props.onChange       Receives `{ target: { value } }`.
 * @param {string}   [props.placeholder]
 * @param {boolean}  [props.mediaButtons] Show Add media.
 */
export default function WPEditor( { value, onChange, placeholder, mediaButtons = false } ) {
	const id = 'gmt-desc-' + useId().replace( /[^a-zA-Z0-9]/g, '' );

	const mountRef = useRef( null );
	const editorRef = useRef( null );
	const textareaRef = useRef( null );
	const emittedRef = useRef( value || '' );
	const valueRef = useRef( value );
	const onChangeRef = useRef( onChange );

	valueRef.current = value;
	onChangeRef.current = onChange;

	useEffect( () => {
		const api = classicEditorApi();
		const mount = mountRef.current;

		if ( ! api || ! mount ) {
			return undefined;
		}

		const textarea = document.createElement( 'textarea' );
		textarea.id = id;
		textarea.className = 'wp-editor-area';
		textarea.rows = 10;
		textarea.value = prepare( api, valueRef.current );
		mount.appendChild( textarea );
		textareaRef.current = textarea;

		const emit = ( html ) => {
			if ( html === emittedRef.current ) {
				return;
			}

			emittedRef.current = html;
			onChangeRef.current( { target: { value: html } } );
		};

		const markEmpty = ( editor ) => {
			const body = editor.getBody && editor.getBody();

			if ( ! body ) {
				return;
			}

			const empty = '' === editor.getContent( { format: 'text' } ).trim() && ! body.querySelector( 'img,iframe,video,hr,li' );
			body.classList.toggle( 'gmt-empty', empty );
		};

		/* Typing in the Code tab does not go through TinyMCE. */
		const onCodeInput = () => emit( textarea.value );
		textarea.addEventListener( 'input', onCodeInput );

		api.initialize( id, {
			tinymce: {
				wpautop: false,
				menubar: false,
				branding: false,
				/* The status bar carries only the corner grip; drag it to make the field taller. */
				statusbar: true,
				elementpath: false,
				/*
				 * Both ways: down for length, right for width. It opens narrower
				 * than the card so there is room to widen it, and the card is the
				 * limit (CSS keeps it there if the window shrinks afterwards).
				 */
				resize: 'both',
				height: 240,
				width: Math.min( 560, mount.clientWidth || 560 ),
				min_height: 160,
				max_height: 1000,
				min_width: Math.min( 320, mount.clientWidth || 320 ),
				max_width: mount.clientWidth || 2000,
				relative_urls: false,
				remove_script_host: false,
				convert_urls: false,
				browser_spellcheck: true,
				entity_encoding: 'raw',
				keep_styles: false,
				paste_webkit_styles: 'none',
				paste_as_text: false,
				plugins: 'charmap,colorpicker,hr,lists,media,paste,tabfocus,textcolor,wordpress,wpeditimage,wplink,wpdialogs,wpview',
				/* Two deliberate rows rather than one that wraps mid-group. */
				toolbar1: 'formatselect | bold italic underline strikethrough forecolor | bullist numlist blockquote',
				toolbar2: 'alignleft aligncenter alignright | link unlink hr | removeformat | undo redo',
				wordpress_adv_hidden: false,
				block_formats: 'Paragraph=p;Heading 2=h2;Heading 3=h3;Heading 4=h4;Preformatted=pre',
				textcolor_map: COLORS,
				textcolor_cols: 8,
				textcolor_rows: 1,
				/* Off: auto-grow would undo every manual resize on the next keystroke. */
				wp_autoresize_on: false,
				body_class: 'gmt-desc-body',
				content_css: '',
				content_style: CONTENT_STYLE,
				tabfocus_elements: ':prev,:next',
				setup: ( editor ) => {
					editorRef.current = editor;

					editor.on( 'init', () => {
						editor.getBody().setAttribute( 'data-placeholder', placeholder || '' );
						markEmpty( editor );
					} );

					editor.on( 'change keyup input undo redo ExecCommand', () => {
						markEmpty( editor );
						emit( editor.getContent() );
					} );

					/* Loading content is not an edit; inserting at the caret (Add media, paste) is. */
					editor.on( 'SetContent', ( event ) => {
						markEmpty( editor );

						if ( event.selection ) {
							emit( editor.getContent() );
						}
					} );
				},
			},
			quicktags: { buttons: 'strong,em,link,ul,ol,li,code' },
			mediaButtons: !! mediaButtons,
		} );

		return () => {
			textarea.removeEventListener( 'input', onCodeInput );

			try {
				api.remove( id );
			} catch ( e ) {
				// The editor was never built (TinyMCE failed to load); nothing to remove.
			}

			editorRef.current = null;
			mount.innerHTML = '';
		};
	}, [ id ] );

	/*
	 * A value that arrives after the editor was built: the edit screen fetches
	 * the meeting after the form renders. Skipped for the value this field
	 * emitted itself, so it never fights somebody who is typing.
	 */
	useEffect( () => {
		const api = classicEditorApi();
		const next = value || '';

		if ( ! api || next === emittedRef.current ) {
			return;
		}

		emittedRef.current = next;
		const prepared = prepare( api, next );
		const editor = editorRef.current;

		if ( editor && editor.initialized ) {
			editor.setContent( prepared );
			editor.undoManager.clear();
		}

		if ( textareaRef.current ) {
			textareaRef.current.value = prepared;
		}
	}, [ value ] );

	return <div ref={ mountRef } className="gmt-wpeditor" />;
}
