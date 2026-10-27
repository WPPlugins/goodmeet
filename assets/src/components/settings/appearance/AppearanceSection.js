import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import { BTN, Icon, SMALL } from '../../classroom/ui';
import { Group, Row, SectionError, SectionLoading, SectionSaveBar } from '../section-parts';
import ColorPicker from './ColorPicker';
import Segmented from '../../dashboard/form/kit/Segmented';
import Listbox from '../../dashboard/form/kit/Listbox';
import { useGoodmeetAdmin } from '../../../App/GoodmeetAdminContext';
import { proButtonLabel } from '../../../Helpers';

const { __, sprintf } = wp.i18n;

/*
 * Settings → Appearance → Meeting themes.
 *
 * Which design draws the single meeting page, and the style settings every
 * design reads. Both lists come from the server: designs from the
 * `goodmeet_meeting_themes` filter and controls from
 * `goodmeet_meeting_style_controls`, so anything another plugin registers
 * shows up here without changes to this screen.
 */

const PATH = '/goodmeet/v2/settings/appearance';

/* A small drawing of a design, tinted with its brand colour. */
function DesignSketch( { accent, dark } ) {
	const ink = dark ? 'rgba(255,255,255,0.22)' : '#E2E8F0';

	return (
		<div className="gmt-relative gmt-aspect-[16/10] gmt-overflow-hidden gmt-rounded-lg gmt-p-3 gmt-flex gmt-gap-2" style={ { background: dark ? '#0F1222' : `color-mix(in srgb, ${ accent } 8%, #fff)` } } aria-hidden="true">
			<div className="gmt-flex gmt-flex-col gmt-gap-1.5 gmt-w-[38%]">
				<div className="gmt-flex-1 gmt-rounded-md" style={ { background: `color-mix(in srgb, ${ accent } 35%, ${ dark ? '#0F1222' : '#fff' })` } } />
				<div className="gmt-h-1.5 gmt-rounded-full gmt-w-3/4" style={ { background: ink } } />
			</div>
			<div className="gmt-flex gmt-flex-col gmt-gap-1.5 gmt-flex-1">
				<div className="gmt-h-2.5 gmt-rounded-full gmt-w-4/5" style={ { background: dark ? '#fff' : '#0F172A', opacity: 0.85 } } />
				<div className="gmt-h-1.5 gmt-rounded-full gmt-w-1/2" style={ { background: ink } } />
				<div className="gmt-grid gmt-grid-cols-4 gmt-gap-1 gmt-mt-1">
					{ [ 0, 1, 2, 3 ].map( ( i ) => <div key={ i } className="gmt-h-4 gmt-rounded" style={ { background: dark ? 'rgba(255,255,255,0.08)' : '#fff', boxShadow: `inset 0 0 0 1px ${ ink }` } } /> ) }
				</div>
				<div className="gmt-mt-auto gmt-h-3.5 gmt-rounded" style={ { background: accent } } />
			</div>
		</div>
	);
}

function DesignCard( { theme, selected, onSelect } ) {
	const id = `gmt-design-${ theme.slug }`;

	return (
		<label
			htmlFor={ id }
			className={ `gmt-group gmt-relative gmt-flex gmt-flex-col gmt-gap-2.5 gmt-p-2.5 gmt-rounded-xl gmt-bg-white gmt-cursor-pointer gmt-transition-shadow ${ selected ? 'gmt-shadow-[0_0_0_2px_#188038,0_0_0_5px_rgba(24,128,56,0.12)]' : 'gmt-shadow-[inset_0_0_0_1px_#E5E7EB] hover:gmt-shadow-[inset_0_0_0_1px_#9CA3AF]' }` }
		>
			<input id={ id } type="radio" name="gmt-meeting-design" value={ theme.slug } checked={ selected } onChange={ () => onSelect( theme.slug ) } className="gmt-sr-only gmt-peer" />
			{ theme.preview ? (
				<span className="gmt-block gmt-aspect-[16/10] gmt-overflow-hidden gmt-rounded-lg gmt-bg-slate-100 gmt-shadow-[inset_0_0_0_1px_rgba(15,23,42,0.06)]">
					<img src={ theme.preview } alt="" loading="lazy" className="gmt-block gmt-w-full gmt-h-full gmt-object-cover gmt-object-top" />
				</span>
			) : (
				<DesignSketch accent={ theme.accent } dark={ !! ( theme.supports && theme.supports.dark ) } />
			) }
			<span className="gmt-flex gmt-items-start gmt-justify-between gmt-gap-2 gmt-px-0.5">
				<span className="gmt-min-w-0">
					<span className="gmt-block gmt-text-[14px] gmt-font-semibold gmt-text-slate-900">{ theme.label }</span>
					{ theme.description && <span className="gmt-block gmt-mt-0.5 gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-500">{ theme.description }</span> }
				</span>
				<span className={ `gmt-flex-none gmt-mt-0.5 gmt-w-4 gmt-h-4 gmt-rounded-full ${ selected ? 'gmt-border-[5px] gmt-border-solid gmt-border-brand' : 'gmt-border-[1.5px] gmt-border-solid gmt-border-slate-300' }` } aria-hidden="true" />
			</span>
			<span className="gmt-absolute gmt-inset-0 gmt-rounded-xl gmt-pointer-events-none peer-focus-visible:gmt-ring-2 peer-focus-visible:gmt-ring-brand peer-focus-visible:gmt-ring-offset-2" aria-hidden="true" />
		</label>
	);
}

/*
 * The GoodMeet Pro themes, shown locked so people can see what Pro adds.
 * Only a name, a line and a preview image: no theme code ships here. A card
 * shows only while its theme is not registered, so once Pro registers the
 * real theme it appears above as a normal, selectable card.
 */
const PRO_THEMES = [
	[ 'cover', __( 'Cover', 'goodmeet' ), __( 'Event page with a navy hero, the thumbnail beside the title, and a sticky join card.', 'goodmeet' ) ],
	[ 'studio', __( 'Studio', 'goodmeet' ), __( 'Dark stage with a large countdown and an on-air light when the meeting is live.', 'goodmeet' ) ],
	[ 'cadence', __( 'Cadence', 'goodmeet' ), __( 'Built for recurring meetings: the next session first, with its repeat rule.', 'goodmeet' ) ],
	[ 'guestlist', __( 'Guestlist', 'goodmeet' ), __( 'Built for registration: a big headline, agenda and host beside the sign-up card.', 'goodmeet' ) ],
	[ 'admit', __( 'Admit', 'goodmeet' ), __( 'Built for paid meetings: an admission ticket with the price and a buy bar.', 'goodmeet' ) ],
	[ 'lobby', __( 'Lobby', 'goodmeet' ), __( 'A waiting room: one big countdown that turns into a Join button the moment the meeting starts.', 'goodmeet' ) ],
	[ 'lesson', __( 'Lesson', 'goodmeet' ), __( 'For classes and courses: instructor, lesson plan and what to prepare, then join.', 'goodmeet' ) ],
	[ 'keynote', __( 'Keynote', 'goodmeet' ), __( 'Speaker-led sessions: a large speaker portrait and bio beside the talk and its takeaways.', 'goodmeet' ) ],
	[ 'consult', __( 'Consult', 'goodmeet' ), __( 'One-to-one calls: a single calm card with the host, the time and the join button.', 'goodmeet' ) ],
	[ 'aurora', __( 'Aurora', 'goodmeet' ), __( 'Soft gradient light and frosted cards, for meetings that should feel like an event.', 'goodmeet' ) ],
	[ 'journal', __( 'Journal', 'goodmeet' ), __( 'Editorial layout with a serif headline and room for a long description.', 'goodmeet' ) ],
	[ 'encore', __( 'Encore', 'goodmeet' ), __( 'Keeps working after the meeting ends: the recording, and the next session for recurring meetings.', 'goodmeet' ) ],
];

const LOCK_ICON = (
	<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
		<rect x="4" y="11" width="16" height="10" rx="2" />
		<path d="M8 11V7a4 4 0 0 1 8 0v4" />
	</svg>
);

/* A Pro theme the site does not have yet: looks like a design card, opens the upgrade dialog. */
function LockedDesignCard( { label, description, preview, onUnlock } ) {
	return (
		<button
			type="button"
			onClick={ onUnlock }
			/* translators: %s: theme name. */
			aria-label={ sprintf( __( '%s theme, part of GoodMeet Pro. Upgrade to unlock.', 'goodmeet' ), label ) }
			className="gmt-group gmt-relative gmt-flex gmt-flex-col gmt-gap-2.5 gmt-p-2.5 gmt-m-0 gmt-border-0 gmt-rounded-xl gmt-bg-white gmt-text-left gmt-cursor-pointer gmt-transition-shadow gmt-shadow-[inset_0_0_0_1px_#E5E7EB] hover:gmt-shadow-[inset_0_0_0_1px_#9CA3AF] focus-visible:gmt-outline-none focus-visible:gmt-ring-2 focus-visible:gmt-ring-brand focus-visible:gmt-ring-offset-2"
		>
			<span className="gmt-relative gmt-block gmt-aspect-[16/10] gmt-overflow-hidden gmt-rounded-lg gmt-bg-slate-100 gmt-shadow-[inset_0_0_0_1px_rgba(15,23,42,0.06)]">
				{ preview && <img src={ preview } alt="" loading="lazy" className="gmt-block gmt-w-full gmt-h-full gmt-object-cover gmt-object-top gmt-opacity-80 group-hover:gmt-opacity-100 gmt-transition-opacity" /> }
				<span className="gmt-absolute gmt-top-2 gmt-right-2 gmt-inline-flex gmt-items-center gmt-gap-1 gmt-h-6 gmt-px-2 gmt-rounded-full gmt-bg-slate-900/85 gmt-text-white gmt-text-[11.5px] gmt-font-semibold">
					{ LOCK_ICON }
					{ __( 'Pro', 'goodmeet' ) }
				</span>
			</span>
			<span className="gmt-block gmt-px-0.5">
				<span className="gmt-block gmt-text-[14px] gmt-font-semibold gmt-text-slate-900">{ label }</span>
				<span className="gmt-block gmt-mt-0.5 gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-500">{ description }</span>
			</span>
		</button>
	);
}

/*
 * Style options GoodMeet Pro adds. Shown here as locked rows so people can
 * see what Pro adds; the controls and the CSS they write live in Pro. A row
 * drops out as soon as Pro registers the real control.
 */
const PRO_STYLES = [
	[ 'background', __( 'Page background', 'goodmeet' ), __( 'Soft tint, plain, or a colour of your own.', 'goodmeet' ), [ __( 'Design default', 'goodmeet' ), __( 'Soft tint', 'goodmeet' ), __( 'Plain', 'goodmeet' ), __( 'Custom', 'goodmeet' ) ] ],
	[ 'font_heading', __( 'Heading font', 'goodmeet' ), __( 'The meeting title and section headings.', 'goodmeet' ), [ __( 'Design default', 'goodmeet' ), __( 'System', 'goodmeet' ), __( 'Rounded', 'goodmeet' ), __( 'Serif', 'goodmeet' ) ] ],
	[ 'font_body', __( 'Body font', 'goodmeet' ), __( 'Everything else on the page.', 'goodmeet' ), [ __( 'Design default', 'goodmeet' ), __( 'System', 'goodmeet' ), __( 'Rounded', 'goodmeet' ), __( 'Serif', 'goodmeet' ) ] ],
	[ 'custom_css', __( 'Custom CSS', 'goodmeet' ), __( 'Your own CSS on meeting pages only.', 'goodmeet' ), null ],
];

/* A Pro style row: the real labels, a dead control, and the upgrade dialog on click. */
function LockedStyleRow( { label, help, choices, onUnlock } ) {
	return (
		<Row
			align="center"
			label={
				<span className="gmt-inline-flex gmt-items-center gmt-gap-2">
					{ label }
					<span className="gmt-inline-flex gmt-items-center gmt-gap-1 gmt-h-5 gmt-px-1.5 gmt-rounded-full gmt-bg-slate-900 gmt-text-white gmt-text-[10.5px] gmt-font-bold gmt-uppercase gmt-tracking-wide">
						{ LOCK_ICON }
						{ __( 'Pro', 'goodmeet' ) }
					</span>
				</span>
			}
			hint={ help }
		>
			<button
				type="button"
				onClick={ onUnlock }
				/* translators: %s: style option name. */
				aria-label={ sprintf( __( '%s is part of GoodMeet Pro. Upgrade to unlock.', 'goodmeet' ), label ) }
				className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-x-3 gmt-gap-y-1.5 gmt-p-0 gmt-m-0 gmt-border-0 gmt-bg-transparent gmt-cursor-pointer gmt-text-left focus-visible:gmt-outline-none focus-visible:gmt-ring-2 focus-visible:gmt-ring-brand focus-visible:gmt-ring-offset-2 gmt-rounded-[12px]"
			>
				<span className="gmt-opacity-55" aria-hidden="true">
					{ choices ? (
						<span className="gmt-inline-flex gmt-items-center gmt-gap-0.5 gmt-p-1 gmt-rounded-[12px] gmt-bg-slate-100">
							{ choices.map( ( choice, i ) => (
								<span key={ choice } className={ `gmt-inline-flex gmt-items-center gmt-h-8 gmt-px-3 gmt-rounded-[9px] gmt-text-[13px] ${ 0 === i ? 'gmt-bg-white gmt-font-semibold gmt-text-slate-900 gmt-shadow-[0_1px_2px_rgba(15,23,42,0.08)]' : 'gmt-text-slate-600' }` }>
									{ choice }
								</span>
							) ) }
						</span>
					) : (
						<span className="gmt-inline-flex gmt-items-center gmt-w-[220px] gmt-h-9 gmt-px-3 gmt-rounded-[10px] gmt-bg-slate-50 gmt-text-[12.5px] gmt-font-mono gmt-text-slate-400 gmt-shadow-[inset_0_0_0_1px_#E5E7EB]">
							{ '.gm .gm-title { … }' }
						</span>
					) }
				</span>
				<span className="gmt-text-[13px] gmt-font-semibold gmt-text-brand gmt-whitespace-nowrap">{ proButtonLabel( __( 'Upgrade', 'goodmeet' ) ) }</span>
			</button>
		</Row>
	);
}

/*
 * The same segmented control the other settings use (Calendar → Send
 * updates, Show as, Visibility), so every choice on the page looks alike.
 */
function ChoiceControl( { id, value, choices, disabled, onChange, asList } ) {
	const options = Object.keys( choices ).map( ( key ) => ( { value: key, label: choices[ key ] } ) );

	/*
	 * A track stops reading as one object past four options, and a long list
	 * would overflow the control column, so those become a dropdown.
	 */
	if ( asList || options.length > 4 ) {
		return (
			<Listbox
				id={ id }
				name={ id }
				ariaLabel={ `${ id }-label` }
				value={ value }
				options={ options }
				disabled={ disabled }
				width={ 260 }
				onChange={ ( next ) => onChange( String( next ) ) }
			/>
		);
	}

	return (
		<Segmented
			name={ id }
			labelledBy={ `${ id }-label` }
			value={ value }
			options={ options }
			disabled={ disabled }
			onChange={ ( next ) => onChange( String( next ) ) }
		/>
	);
}

export default function AppearanceSection() {
	const { openProModal } = useGoodmeetAdmin();
	const [ data, setData ] = useState( null );
	const [ form, setForm ] = useState( null );
	const [ error, setError ] = useState( '' );
	const [ saving, setSaving ] = useState( false );

	useEffect( () => {
		wp.apiFetch( { path: PATH } )
			.then( ( res ) => {
				setData( res );
				setForm( res.settings );
			} )
			.catch( ( err ) => setError( err && err.message ? err.message : __( 'Could not load the appearance settings.', 'goodmeet' ) ) );
	}, [] );

	const dirty = useMemo( () => !! data && JSON.stringify( form ) !== JSON.stringify( data.settings ), [ data, form ] );

	if ( error ) {
		return <SectionError message={ error } />;
	}

	if ( ! data || ! form ) {
		return <SectionLoading />;
	}

	const active = data.themes.find( ( t ) => t.slug === form.meeting_theme ) || data.themes[ 0 ];
	const supports = ( active && active.supports ) || {};
	const set = ( key, value ) => {
		const next = { ...form, [ key ]: value };

		/* A control that this change reveals starts from its default, not empty. */
		Object.keys( data.controls ).forEach( ( other ) => {
			const dep = data.controls[ other ].depends;
			if ( dep && key in dep && dep[ key ] === value && ! next[ other ] ) {
				next[ other ] = data.controls[ other ].default || '';
			}
		} );

		setForm( next );
	};

	const save = () => {
		setSaving( true );
		wp.apiFetch( { path: PATH, method: 'POST', data: { settings: form } } )
			.then( ( res ) => {
				setData( res );
				setForm( res.settings );
				toast.success( __( 'Appearance saved.', 'goodmeet' ) );
			} )
			.catch( ( err ) => toast.error( err && err.message ? err.message : __( 'Could not save.', 'goodmeet' ) ) )
			.finally( () => setSaving( false ) );
	};

	const lockedStyles = PRO_STYLES.filter( ( [ key ] ) => ! ( key in data.controls ) );
	const registered = data.themes.map( ( t ) => t.slug );
	const lockedThemes = PRO_THEMES.filter( ( [ slug ] ) => ! registered.includes( slug ) );
	/* Pro previews sit next to the free ones in assets/img/themes. */
	const freePreview = ( data.themes.find( ( t ) => t.preview ) || {} ).preview || '';
	const previewBase = freePreview ? freePreview.replace( /[^/]+$/, '' ) : '';

	const previewUrl = data.preview_url ? `${ data.preview_url }${ data.preview_url.includes( '?' ) ? '&' : '?' }goodmeet_preview_theme=${ encodeURIComponent( form.meeting_theme ) }` : '';

	return (
		<div className="gmt-flex gmt-flex-col">
			<Group
				title={ __( 'Theme', 'goodmeet' ) }
				summary={ __( 'The default for every meeting page. Each meeting can pick its own.', 'goodmeet' ) }
				action={ previewUrl ? (
					<a className={ BTN.secondary } href={ previewUrl } target="_blank" rel="noopener noreferrer">
						{ __( 'Preview on latest meeting', 'goodmeet' ) }
						<Icon name="external" size={ 13 } />
					</a>
				) : null }
			>
				<div className="gmt-grid gmt-gap-3 gmt-py-4 gmt-grid-cols-[repeat(auto-fill,minmax(200px,1fr))]" role="radiogroup" aria-label={ __( 'Meeting page design', 'goodmeet' ) }>
					{ data.themes.map( ( theme ) => (
						<DesignCard key={ theme.slug } theme={ theme } selected={ theme.slug === form.meeting_theme } onSelect={ ( slug ) => set( 'meeting_theme', slug ) } />
					) ) }
					{ lockedThemes.map( ( [ slug, label, description ] ) => (
						<LockedDesignCard key={ slug } label={ label } description={ description } preview={ previewBase ? `${ previewBase }${ slug }.jpg` : '' } onUnlock={ openProModal } />
					) ) }
				</div>
				{ previewUrl && dirty && (
					<p className={ `${ SMALL } gmt-pb-4` }>{ __( 'Preview shows the selected design before you save. Brand colour and other style changes apply after saving.', 'goodmeet' ) }</p>
				) }
			</Group>

			<Group title={ __( 'Style', 'goodmeet' ) } summary={ __( 'Applies to every theme.', 'goodmeet' ) }>
				{ Object.keys( data.controls ).map( ( key ) => {
					const control = data.controls[ key ];
					const id = `gmt-style-${ key }`;
					const unsupported = control.supports && ! supports[ control.supports ];
					const value = undefined === form[ key ] ? control.default : form[ key ];

					if ( control.depends && Object.keys( control.depends ).some( ( dep ) => form[ dep ] !== control.depends[ dep ] ) ) {
						return null;
					}

					return (
						<Row key={ key } align={ 'code' === control.type ? 'start' : 'center' } label={ <span id={ `${ id }-label` }>{ control.label }</span> } hint={ unsupported
							/* translators: %s: theme name. Still editable: meetings with their own theme may use it. */
							? sprintf( __( 'Not used by the %s theme.', 'goodmeet' ), active ? active.label : '' )
							: control.help }>
							<div className="gmt-flex">
							{ 'code' === control.type ? (
								<textarea
									id={ id }
									aria-labelledby={ `${ id }-label` }
									value={ value || '' }
									rows={ 6 }
									spellCheck="false"
									placeholder={ control.placeholder || '' }
									onChange={ ( e ) => set( key, e.target.value ) }
									className="gmt-block gmt-w-full gmt-max-w-full gmt-box-border gmt-p-3 gmt-rounded-[10px] gmt-border-0 gmt-bg-slate-50 gmt-text-[12.5px] gmt-leading-5 gmt-font-mono gmt-text-slate-900 gmt-shadow-[inset_0_0_0_1px_#E5E7EB] focus:gmt-outline-none focus:gmt-shadow-[inset_0_0_0_2px_#188038] gmt-resize-y"
								/>
							) : 'color' === control.type ? (
								<ColorPicker id={ id } labelledBy={ `${ id }-label` } value={ value || '' } fallback={ 'accent' === key ? ( ( active && active.accent ) || '#188038' ) : '#FFFFFF' } presets={ control.presets } resetLabel={ control.reset } onChange={ ( v ) => set( key, v ) } />
							) : (
								<ChoiceControl id={ id } value={ value } choices={ control.choices || {} } asList={ !! control.as_list } onChange={ ( v ) => set( key, v ) } />
							) }
							</div>
						</Row>
					);
				} ) }

				{ lockedStyles.map( ( [ key, label, help, choices ] ) => (
					<LockedStyleRow key={ key } label={ label } help={ help } choices={ choices } onUnlock={ openProModal } />
				) ) }
			</Group>

			<SectionSaveBar dirty={ dirty } saving={ saving } onSave={ save } onDiscard={ () => setForm( data.settings ) } />
		</div>
	);
}
