import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const { __ } = wp.i18n;

/*
 * The plugin's dropdown.
 *
 * This is PlatformFilter's listbox, lifted out of that file so the three places
 * that need a styled dropdown share one. The reasoning that produced it has not
 * changed: a native `<select>` hands its open list to the operating system,
 * which draws it outside the page's style tree - system font, square corners, a
 * full-bleed highlight - and no CSS reaches any of it. The only stylable part of
 * a select is the closed trigger, so the popup has to be replaced rather than
 * restyled.
 *
 * The price of replacing it is everything below the render: opening on four
 * different keys, arrow movement that wraps, Home and End, first-letter
 * typeahead, Escape without committing, closing on outside click and on Tab,
 * focus returning to the trigger, and the ARIA that makes a screen reader call
 * this a listbox rather than a pile of divs. That price is paid once here
 * instead of once per screen.
 *
 * Two things were added while extracting it, both for the host pickers that
 * now use it:
 *
 * `filter` - a list of two platforms is scanned; a list of forty Zoom hosts is
 * searched. Above `FILTER_FROM` options the panel grows a filter field and
 * typeahead stands down, because typing then belongs to the field.
 *
 * `placeholder` - PlatformFilter always has a selection ("All platforms"), and
 * a host picker starts with none. An empty trigger says what is missing rather
 * than showing the first host as though it had been chosen.
 *
 * @param {Object}   props
 * @param {string}   props.id           Trigger id. A `<label htmlFor>` may point at it: a button is labelable.
 * @param {string}   props.label        Accessible name for the control.
 * @param {Array}    props.options      `[{ value, label, hint, divider }]`. `hint` is a second line, `divider` draws a hairline under the row.
 * @param {string}   props.value        The selected option's value.
 * @param {Function} props.onChange     Called with the chosen value.
 * @param {string}   [props.placeholder] Trigger text when nothing is selected.
 * @param {Function} [props.renderMark] Given an option, returns a leading glyph.
 * @param {boolean}  [props.disabled]
 * @param {boolean}  [props.loading]    Shows a waiting label and refuses to open.
 * @param {boolean}  [props.multiple]   Take several. `value` is then an array and `onChange` is handed the next array.
 * @param {string}   [props.size]       `md` is the 44px filter-row control, `sm` the 40px toolbar one.
 * @param {string}   [props.className]  Width, usually.
 */

/* Above this many options, scanning becomes searching. */
const FILTER_FROM = 8;

export default function MhListbox( {
	id,
	label,
	options,
	value,
	onChange,
	placeholder = '',
	renderMark,
	multiple = false,
	disabled = false,
	loading = false,
	size = 'md',
	className = '',
} ) {
	const [ open, setOpen ] = useState( false );

	/*
	 * Where the list opens, and how tall it is allowed to be.
	 *
	 * It always opened downward at a fixed height, which is fine in a long
	 * settings column and wrong inside a dialog: the trigger sits near the top
	 * of a centred panel, so the list ran off the bottom of the window and the
	 * options past the fold could not be reached at all.
	 *
	 * Measured on open rather than guessed from a breakpoint, because the space
	 * depends on where this particular control happens to be sitting.
	 */
	const [ placement, setPlacement ] = useState( { side: 'bottom', maxHeight: 288 } );
	const [ cursor, setCursor ] = useState( 0 );
	const [ query, setQuery ] = useState( '' );

	const wrap = useRef( null );
	const trigger = useRef( null );
	const list = useRef( null );
	const field = useRef( null );
	const typed = useRef( { text: '', at: 0 } );
	const wantsFocus = useRef( false );

	const filterable = options.length > FILTER_FROM;

	const shown = useMemo( () => {
		const needle = query.trim().toLowerCase();

		if ( ! needle ) {
			return options;
		}

		return options.filter( ( option ) =>
			`${ option.label } ${ option.hint || '' }`.toLowerCase().includes( needle )
		);
	}, [ options, query ] );

	/*
	 * `value` is one value normally and an array when `multiple` is set. The two
	 * shapes are reconciled here and nowhere else: everything below asks
	 * `isChosen()` rather than comparing against `value` directly.
	 */
	const chosen = multiple ? ( Array.isArray( value ) ? value : [] ) : [ value ];
	const isChosen = ( option ) => chosen.indexOf( option.value ) > -1;

	const selectedIndex = shown.findIndex( isChosen );
	const selected = multiple ? null : options.find( ( option ) => option.value === value ) || null;

	/* The trigger's summary, in the list's own order rather than the order the
	   rows were clicked, so the closed control reads like the open one. */
	const summary = options.filter( isChosen ).map( ( option ) => option.label ).join( ', ' );

	const close = useCallback( ( restoreFocus ) => {
		setOpen( false );
		setQuery( '' );

		/*
		 * Focus is asked for here and given after the panel has actually gone.
		 *
		 * The element focus is in - the filter field, or the list - is about to
		 * be unmounted by the state change above, and focusing the trigger before
		 * that happens is undone by the unmount: the browser drops focus to
		 * `<body>`. Measured after a keyboard commit, `document.activeElement` was
		 * the body and the next Tab started from the top of the page. A frame
		 * callback was not enough either, because React commits before it runs.
		 * The effect below is, because an effect runs after the commit that
		 * removed the panel.
		 */
		if ( restoreFocus ) {
			wantsFocus.current = true;
		}
	}, [] );

	/*
	 * 8px of breathing room at the window edge, and never shorter than two rows:
	 * a list clamped to 40px is worse than one that has to be scrolled to.
	 */
	const measurePlacement = () => {
		const node = trigger.current;

		if ( ! node || 'undefined' === typeof window ) {
			return { side: 'bottom', maxHeight: 288 };
		}

		const rect = node.getBoundingClientRect();

		/* 6px offset plus the popup's own ring, 8px clear of the window edge,
		   and the search field's own height when there is one, because the cap
		   below applies to the list and the field sits above it. */
		const gap = 14;
		const edge = 8;
		const search = filterable ? 52 : 0;

		const below = window.innerHeight - rect.bottom - gap - edge - search;
		const above = rect.top - gap - edge - search;
		const side = below < 176 && above > below ? 'top' : 'bottom';

		return {
			side,
			maxHeight: Math.max( 96, Math.min( 288, 'top' === side ? above : below ) ),
		};
	};

	const openAt = ( index ) => {
		if ( disabled || loading ) {
			return;
		}

		setCursor( Math.max( 0, index ) );
		setPlacement( measurePlacement() );
		setOpen( true );
	};

	const choose = ( index ) => {
		const option = shown[ index ];

		if ( ! option ) {
			return;
		}

		/*
		 * A multi-select stays open when a row is taken.
		 *
		 * Closing on the first tick turns the second tick into a second journey:
		 * reopen, find your place again, tick, watch it shut. Escape, Tab and a
		 * click outside are what close this one, which is what every list people
		 * already use does.
		 */
		if ( multiple ) {
			onChange(
				isChosen( option )
					? chosen.filter( ( item ) => item !== option.value )
					: chosen.concat( option.value )
			);

			return;
		}

		onChange( option.value );
		close( true );
	};

	/*
	 * Focus moves into the panel when it opens - to the filter field where there
	 * is one, otherwise to the list itself - so the arrow keys belong to the
	 * panel rather than to the page behind it. The highlighted row is tracked
	 * with `aria-activedescendant` rather than by moving focus row to row.
	 */
	useEffect( () => {
		if ( ! open ) {
			return;
		}

		if ( filterable && field.current ) {
			field.current.focus();
		} else if ( list.current ) {
			list.current.focus();
		}
	}, [ open, filterable ] );

	/* The other half of `close( true )`: the panel is unmounted by now, so the
	   trigger keeps the focus it is given. */
	useEffect( () => {
		if ( ! open && wantsFocus.current ) {
			wantsFocus.current = false;

			if ( trigger.current ) {
				trigger.current.focus();
			}
		}
	}, [ open ] );

	/* Keeps the highlighted row in view when the arrow keys run past the edge. */
	useEffect( () => {
		if ( ! open || ! list.current ) {
			return;
		}

		const row = list.current.children[ cursor ];

		if ( row && row.scrollIntoView ) {
			row.scrollIntoView( { block: 'nearest' } );
		}
	}, [ open, cursor ] );

	/* A filtered list is a different list, so the cursor cannot stay where it
	   was: it would sit past the end, or on a row the reader can no longer see. */
	useEffect( () => {
		setCursor( 0 );
	}, [ query ] );

	/*
	 * A click anywhere else closes it, and deliberately does not pull focus back
	 * to the trigger: the pointer has already gone somewhere, and yanking focus
	 * away from wherever it landed is the thing custom dropdowns get wrong.
	 */
	useEffect( () => {
		if ( ! open ) {
			return undefined;
		}

		const outside = ( event ) => {
			if ( wrap.current && ! wrap.current.contains( event.target ) ) {
				setOpen( false );
				setQuery( '' );
			}
		};

		document.addEventListener( 'mousedown', outside );

		return () => document.removeEventListener( 'mousedown', outside );
	}, [ open ] );

	/**
	 * First-letter typeahead, the one affordance of a native select that people
	 * use without knowing they use it. Repeating the same letter cycles through
	 * the options starting with it; typing different letters within a second
	 * matches the run.
	 *
	 * @param {string} key The character typed.
	 */
	const typeahead = ( key ) => {
		const now = Date.now();
		const fresh = now - typed.current.at > 900;
		const text = ( fresh ? key : typed.current.text + key ).toLowerCase();

		typed.current = { text, at: now };

		const repeated = text.length > 1 && text.split( '' ).every( ( c ) => c === text[ 0 ] );
		const needle = repeated ? text[ 0 ] : text;
		const from = repeated || ! fresh ? cursor + 1 : cursor;

		for ( let step = 0; step < shown.length; step++ ) {
			const index = ( from + step ) % shown.length;

			if ( shown[ index ].label.toLowerCase().startsWith( needle ) ) {
				setCursor( index );
				return;
			}
		}
	};

	const onTriggerKey = ( event ) => {
		/*
		 * Enter and Space are not handled here. A `<button>` already turns both
		 * into a click, and the click handler opens the list; catching them here
		 * as well would open and close it in the same keystroke.
		 */
		if ( 'ArrowDown' === event.key || 'ArrowUp' === event.key ) {
			event.preventDefault();
			openAt( selectedIndex );
		} else if ( 'Home' === event.key ) {
			event.preventDefault();
			openAt( 0 );
		} else if ( 'End' === event.key ) {
			event.preventDefault();
			openAt( options.length - 1 );
		}
	};

	const onPanelKey = ( event ) => {
		const { key } = event;

		if ( 'ArrowDown' === key ) {
			event.preventDefault();
			setCursor( ( at ) => ( shown.length ? ( at + 1 ) % shown.length : 0 ) );
		} else if ( 'ArrowUp' === key ) {
			event.preventDefault();
			setCursor( ( at ) => ( shown.length ? ( at - 1 + shown.length ) % shown.length : 0 ) );
		} else if ( 'Home' === key ) {
			event.preventDefault();
			setCursor( 0 );
		} else if ( 'End' === key ) {
			event.preventDefault();
			setCursor( Math.max( 0, shown.length - 1 ) );
		} else if ( 'Enter' === key ) {
			event.preventDefault();
			choose( cursor );
		} else if ( 'Escape' === key ) {
			event.preventDefault();
			close( true );
		} else if ( 'Tab' === key ) {
			/* Not prevented: Tab should close this and carry on out of it. */
			setOpen( false );
			setQuery( '' );
		} else if ( ! filterable && ( ' ' === key || 'Spacebar' === key ) ) {
			event.preventDefault();
			choose( cursor );
		} else if ( ! filterable && 1 === key.length && /\S/.test( key ) ) {
			event.preventDefault();
			typeahead( key );
		}
	};

	const listId = `${ id }-list`;
	const labelId = `${ id }-label`;

	/* 44px in a filter row, 40px in a toolbar: the same two heights every other
	   control in this plugin comes in. */
	const height = 'sm' === size ? 'gmt-h-10' : 'gmt-min-h-[44px]';

	const triggerText = loading
		? __( 'Loading…', 'goodmeet' )
		: ( ( multiple ? summary : selected && selected.label ) || placeholder );

	/* Whether the trigger is showing a value or its placeholder, which is what
	   decides its colour. A multi-select has no single `selected` to ask. */
	const hasValue = multiple ? '' !== summary : !! selected;

	return (
		<div className="gmt-tw">
			<div className={ `gmt-relative gmt-w-full gmt-max-w-full ${ className }`.trim() } ref={ wrap }>
				<span id={ labelId } className="gmt-sr-only">
					{ label }
				</span>

				<button
					type="button"
					id={ id }
					ref={ trigger }
					disabled={ disabled || loading }
					className={
						/* 10px is `R_CONTROL` in components/common/tokens.js, the radius
						   every control in this plugin is drawn at. */
						`gmt-flex ${ height } gmt-w-full gmt-items-center gmt-gap-2 gmt-rounded-[10px]`
						+ ' gmt-border gmt-border-solid gmt-bg-white gmt-px-3.5 gmt-text-left'
						+ ' gmt-transition-colors gmt-duration-150 motion-reduce:gmt-transition-none'
						+ ' focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand'
						/*
						 * Disabled is exempt from 1.4.11, so the edge may go quiet here -
						 * but it still has to be readable, which is why the value dims to
						 * slate-600 rather than disappearing.
						 */
						+ ' disabled:gmt-cursor-not-allowed disabled:gmt-bg-slate-50 disabled:gmt-border-slate-300'
						+ ' disabled:hover:gmt-border-slate-300 disabled:hover:gmt-bg-slate-50'
						+ ( disabled || loading ? '' : ' gmt-cursor-pointer' )
						/*
						 * The resting edge is `edge`, not slate-300.
						 *
						 * slate-300 measures 1.48:1 against a white card, and WCAG 1.4.11
						 * asks 3:1 of the boundary that tells somebody where a control
						 * begins - so this control had no visible edge at rest and only
						 * grew one on hover, which is backwards: hover is the state you
						 * reach after you have already found the thing.
						 *
						 * The `edge` token exists for exactly this and says so in
						 * tailwind.config.js, where the comment records that slate-300 at
						 * 1.48:1 and slate-400 at 2.56:1 both fail. This component was
						 * using the failing one at rest and the passing one on hover.
						 *
						 * Rest 3.16:1, hover 4.76:1 with a slate-50 fill so hover is a
						 * step rather than an arrival, open 5.02:1 in brand.
						 */
						+ ( open
							? ' gmt-border-brand'
							: ' gmt-border-edge hover:gmt-border-slate-500 hover:gmt-bg-slate-50' )
					}
					/* The trigger truncates by design, so the whole value has to be
					   readable somewhere without opening the list. */
					title={ loading ? undefined : triggerText }
					aria-haspopup="listbox"
					aria-expanded={ open }
					aria-controls={ open ? listId : undefined }
					aria-labelledby={ `${ labelId } ${ id }-value` }
					onKeyDown={ onTriggerKey }
					onClick={ () => ( open ? close( false ) : openAt( selectedIndex ) ) }
				>
					{ renderMark && selected && (
						<span className="gmt-flex gmt-h-[18px] gmt-w-[18px] gmt-flex-none gmt-items-center gmt-justify-center [&_svg]:gmt-h-full [&_svg]:gmt-w-full">
							{ renderMark( selected ) }
						</span>
					) }

					{ /* slate-500 is 4.76:1, the lightest grey that clears AA: a
					     placeholder is text somebody has to read to know what the
					     control wants. */ }
					<span
						id={ `${ id }-value` }
						className={
							'gmt-min-w-0 gmt-flex-1 gmt-truncate gmt-text-[13.5px]'
							/* Disabled has to read as unavailable without becoming
							   unreadable: slate-600 is 7.20:1 on the slate-50 fill. */
							+ ( disabled || loading
								? ' gmt-font-medium gmt-text-slate-600'
								: ( hasValue ? ' gmt-font-medium gmt-text-slate-900' : ' gmt-text-slate-500' ) )
						}
					>
						{ triggerText }
					</span>

					<svg
						className={
							'gmt-h-4 gmt-w-4 gmt-flex-none gmt-text-slate-500 gmt-transition-transform gmt-duration-150 motion-reduce:gmt-transition-none'
							+ ( open ? ' gmt-rotate-180' : '' )
						}
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						focusable="false"
						aria-hidden="true"
					>
						<path d="m6 9 6 6 6-6" />
					</svg>
				</button>

				{ open && (
					/*
					 * 6px of padding, so the highlighted row is an inset pill rather
					 * than a band running to the panel's edge. The full-bleed band is
					 * the OS menu idiom, and it is most of what makes a native list
					 * look like it came from somewhere else.
					 *
					 * `animate-rise` is 240ms, inside Doherty's 260ms: long enough to
					 * read as the panel arriving, short enough not to be waited on.
					 */
					<div
						className={
							'gmt-absolute gmt-left-0 gmt-z-30 gmt-w-full gmt-overflow-hidden gmt-rounded-xl gmt-bg-white gmt-shadow-float gmt-ring-1 gmt-ring-slate-200 gmt-animate-rise'
							+ ( 'top' === placement.side
								? ' gmt-bottom-[calc(100%+6px)]'
								: ' gmt-top-[calc(100%+6px)]' )
						}
					>
						{ filterable && (
							<div className="gmt-border-0 gmt-border-b gmt-border-solid gmt-border-slate-100 gmt-p-1.5">
								<input
									ref={ field }
									type="text"
									role="combobox"
									value={ query }
									onChange={ ( event ) => setQuery( event.target.value ) }
									onKeyDown={ onPanelKey }
									placeholder={ __( 'Search…', 'goodmeet' ) }
									aria-label={ label }
									aria-controls={ listId }
									aria-expanded="true"
									aria-activedescendant={ shown.length ? `${ listId }-${ cursor }` : undefined }
									className="gmt-m-0 gmt-h-9 gmt-w-full gmt-rounded-lg gmt-border-0 gmt-bg-slate-50 gmt-px-3 gmt-text-[13.5px] gmt-text-slate-900 gmt-shadow-none placeholder:gmt-text-slate-500 focus:gmt-bg-white focus:gmt-outline focus:gmt-outline-2 focus:-gmt-outline-offset-2 focus:gmt-outline-brand"
								/>
							</div>
						) }

						<ul
							id={ listId }
							ref={ list }
							role="listbox"
							aria-multiselectable={ multiple || undefined }
							tabIndex={ -1 }
							aria-labelledby={ labelId }
							aria-activedescendant={ shown.length ? `${ listId }-${ cursor }` : undefined }
							style={ { maxHeight: placement.maxHeight } }
							className="gmt-m-0 gmt-list-none gmt-overflow-y-auto gmt-p-1.5 focus:gmt-outline-none"
							onKeyDown={ filterable ? undefined : onPanelKey }
						>
							{ shown.map( ( option, index ) => {
								const isSelected = isChosen( option );
								const isCursor = index === cursor;

								return (
									<li
										key={ option.value }
										id={ `${ listId }-${ index }` }
										role="option"
										aria-selected={ isSelected }
										className={
											'gmt-m-0 gmt-flex gmt-min-h-[36px] gmt-items-center gmt-gap-2.5 gmt-rounded-lg gmt-px-2.5 gmt-py-1.5 gmt-text-[13.5px] gmt-transition-colors gmt-duration-150 motion-reduce:gmt-transition-none'
											+ ' gmt-cursor-pointer'
											+ ( option.divider
												? " gmt-relative gmt-mb-[9px] after:gmt-absolute after:gmt-inset-x-1 after:-gmt-bottom-[5px] after:gmt-h-px after:gmt-bg-slate-200 after:gmt-content-['']"
												: '' )
											+ ( isSelected
												? ' gmt-bg-brand-50 gmt-font-semibold gmt-text-brand'
												: ' gmt-font-medium gmt-text-slate-900' + ( isCursor ? ' gmt-bg-slate-50' : '' ) )
										}
										onMouseEnter={ () => setCursor( index ) }
										onClick={ () => choose( index ) }
									>
										{ renderMark && (
											<span className="gmt-flex gmt-h-5 gmt-w-5 gmt-flex-none gmt-items-center gmt-justify-center [&_svg]:gmt-h-full [&_svg]:gmt-w-full">
												{ renderMark( option ) }
											</span>
										) }

										{ /*
										  * Two lines where an option carries a hint, because a
										  * host is a person and an address: one name and one
										  * mailbox on a single line is what made the old panel
										  * wrap `Tomasz Wisniewski-Kowalczyk
										  * (tomasz@a-very-long-company-name.example)` across
										  * three of them.
										  */ }
										<span className="gmt-min-w-0 gmt-flex-1">
											<span className="gmt-block gmt-truncate">{ option.label }</span>

											{ option.hint && (
												<span
													className={
														'gmt-block gmt-truncate gmt-text-[12px] gmt-font-normal'
														+ ( isSelected ? ' gmt-text-brand-700' : ' gmt-text-slate-500' )
													}
												>
													{ option.hint }
												</span>
											) }
										</span>

										{ /* The same trailing tick whether one row may be taken or
										     several. A multi-select drawn with its own leading
										     checkbox was a second selection idiom in a plugin that
										     already had one; the panel staying open on a pick is
										     what says more than one may be taken. */ }
										{ isSelected && (
											<svg
												className="gmt-h-4 gmt-w-4 gmt-flex-none"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2.5"
												strokeLinecap="round"
												strokeLinejoin="round"
												focusable="false"
												aria-hidden="true"
											>
												<path d="m5 13 4 4L19 7" />
											</svg>
										) }
									</li>
								);
							} ) }

							{ 0 === shown.length && (
								<li
									role="option"
									aria-selected="false"
									aria-disabled="true"
									className="gmt-m-0 gmt-px-2.5 gmt-py-3 gmt-text-[13.5px] gmt-text-slate-600"
								>
									{ __( 'No matches', 'goodmeet' ) }
								</li>
							) }
						</ul>
					</div>
				) }
			</div>
		</div>
	);
}
