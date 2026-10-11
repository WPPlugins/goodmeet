import React, { useRef, useState } from "react";
import "../../../scss/settings/connect-tab.scss";
import Spinner from "../../common/Spinner";
import MhCredentialGroup from '../../common/MhCredentialGroup';
import { langString, copyToClipboard } from "../../../Helpers";
import { Icon } from '../../classroom/ui';

const { __ } = wp.i18n;

/*
 * Google's credentials file, on the card the other platforms use.
 *
 * What this replaces: a 30px heading reading "Setup your Google Meet
 * Integration" - bigger than the platform's own name at the top of the screen -
 * followed by a three-line paragraph with two links buried mid-sentence, one
 * called "Link" and one called "tutorial", then the redirect URL in a row of
 * its own, then a second card holding the drop zone. Two cards and 43 words to
 * say what the other four platforms say with a title, one line, and a button.
 *
 * The sequence behind those two buried links is now the same numbered
 * disclosure Zoom, Webex and Teams use, and the redirect URL sits inside the
 * step that tells you to paste it.
 *
 * THREE STATES, ONE CARD. Google's connection is not a pair of keys but a file
 * followed by a consent screen, so the card's body changes with where you are:
 * drop the file, then grant access, then you are connected. Each state names
 * its own next move in the footer, and the card is the same object throughout -
 * which is the point, because it used to be a different-looking screen at every
 * step.
 */
const ConnectTab = ( {
	fileName,
	isUploading,
	isCredentialLoaded,
	isPermitted,
	error,
	link,
	redirectUrl,
	onFileUpload,
	onResetCredential,
	isGoogleLoading,
	classroom,
} ) => {
	const [ copied, setCopied ] = useState( false );

	/*
	 * Whether a file is currently over the zone.
	 *
	 * The zone had no drag state at all: `onDragOver` called preventDefault and
	 * nothing else, so dragging a file across it produced exactly the same
	 * picture as not dragging one. A drop target that does not react is a drop
	 * target people do not trust, and they go and hunt for the button instead.
	 */
	const [ dragging, setDragging ] = useState( false );

	/* Something the browser will not tell you: dragenter and dragleave both
	   fire for every child element the pointer crosses, so a plain boolean
	   flickers off the moment the cursor passes over the icon. Counting the
	   enters and leaves is the standard way out. */
	const dragDepth = useRef( 0 );

	const [ typeError, setTypeError ] = useState( '' );

	const handleCopy = () => {
		copyToClipboard( redirectUrl );
		setCopied( true );
		setTimeout( () => setCopied( false ), 1800 );
	};

	/*
	 * One place decides whether a file is worth handing on.
	 *
	 * `accept=".json"` filters the file picker and does nothing at all for a
	 * drop, so before this a dragged .png went to the server to be rejected
	 * there - a round trip, and an error written in the language of the API
	 * rather than of the person who just dropped it.
	 */
	const accept = ( file ) => {
		if ( ! file ) {
			return;
		}

		const isJson = 'application/json' === file.type
			|| String( file.name || '' ).toLowerCase().endsWith( '.json' );

		if ( ! isJson ) {
			setTypeError( langString( 'gm_drop_wrong_type' ) );

			return;
		}

		setTypeError( '' );
		onFileUpload( file );
	};

	const handleDrop = ( e ) => {
		e.preventDefault();
		dragDepth.current = 0;
		setDragging( false );
		accept( e.dataTransfer.files[ 0 ] );
	};

	const handleDragEnter = ( e ) => {
		e.preventDefault();
		dragDepth.current += 1;
		setDragging( true );
	};

	const handleDragLeave = ( e ) => {
		e.preventDefault();
		dragDepth.current -= 1;

		if ( 0 >= dragDepth.current ) {
			dragDepth.current = 0;
			setDragging( false );
		}
	};

	const handleFileInputChange = ( e ) => accept( e.target.files[ 0 ] );

	if ( isGoogleLoading ) {
		return <Spinner />;
	}

	/* The written walkthrough for this screen. Both links on the tab point at it. */
	const setupGuideUrl = ( typeof goodmeetMeetingsData !== 'undefined' && goodmeetMeetingsData.setup_guide_url )
		|| 'https://sovlix.com/docs/how-to-connect-google-meet-to-wordpress-with-goodmeet/';
	const docsUrl = setupGuideUrl;
	const consoleUrl = 'https://console.cloud.google.com/apis/credentials';

	/*
	 * The footer follows the state.
	 *
	 * Nothing while the file is still wanted: the drop zone is the act, and a
	 * button beside it would be a second one that does the same job worse.
	 */
	const commit = ! isCredentialLoaded ? null : {
		label: isPermitted ? langString( 'change_account' ) : langString( 'go_to_consent_screen' ),
		onClick: () => {
			window.location.href = link;
		},
	};

	/*
	 * One Google connection for everything GoodMeet does, shown as the
	 * services it covers. With Classroom on, the same account also needs
	 * Classroom's permissions; Google asks for them once, on top of what it
	 * already allowed, so that is one row here rather than a second connect
	 * flow somewhere else.
	 */
	const serviceRow = ( { name, text, tone, status, logo, action } ) => (
		<li className="gmt-flex gmt-flex-wrap gmt-items-center gmt-gap-x-4 gmt-gap-y-2 gmt-m-0 gmt-px-[18px] gmt-py-3.5 gmt-shadow-[inset_0_1px_0_#F1F5F9] first:gmt-shadow-none">
			<span className="gmt-grid gmt-place-items-center gmt-flex-none gmt-w-9 gmt-h-9 gmt-rounded-[10px] gmt-bg-slate-50 gmt-shadow-[inset_0_0_0_1px_#E5E7EB]" aria-hidden="true">{ logo }</span>
			<div className="gmt-min-w-0 gmt-flex-1">
				<p className="gmt-m-0 gmt-text-[14px] gmt-font-semibold gmt-text-slate-900">{ name }</p>
				<p className="gmt-m-0 gmt-mt-0.5 gmt-text-[13px] gmt-leading-5 gmt-text-slate-600">{ text }</p>
			</div>
			<span className={ `gmt-inline-flex gmt-items-center gmt-gap-1.5 gmt-h-6 gmt-px-2.5 gmt-rounded-full gmt-text-[12px] gmt-font-medium ${ { good: 'gmt-bg-emerald-50 gmt-text-[#067647]', warn: 'gmt-bg-amber-50 gmt-text-amber-800', off: 'gmt-bg-slate-100 gmt-text-slate-600' }[ tone ] }` }>
				<span className={ `gmt-w-1.5 gmt-h-1.5 gmt-rounded-full ${ { good: 'gmt-bg-emerald-500', warn: 'gmt-bg-amber-500', off: 'gmt-bg-slate-400' }[ tone ] }` } aria-hidden="true" />
				{ status }
			</span>
			{ action }
		</li>
	);

	const LINK_BTN = 'gmt-inline-flex gmt-items-center gmt-justify-center gmt-shrink-0 gmt-min-h-8 gmt-px-3 gmt-rounded-lg gmt-no-underline gmt-text-[12.5px] gmt-font-semibold focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand';

	const servicesCard = ( state ) => {
		const on = !! ( state && state.enabled );
		const granted = !! ( state && state.granted );

		return (
			<div className="gmt-mt-4 gmt-rounded-[14px] gmt-bg-white gmt-overflow-hidden gmt-shadow-[0_1px_2px_rgba(15,23,42,0.04),inset_0_0_0_1px_#E5E7EB]">
				<div className="gmt-px-[18px] gmt-pt-4 gmt-pb-3">
					<p className="gmt-m-0 gmt-text-[15px] gmt-font-semibold gmt-text-slate-900">{ __( 'Google services', 'goodmeet' ) }</p>
					<p className="gmt-m-0 gmt-mt-0.5 gmt-text-[13px] gmt-text-slate-600">{ __( 'What this one connection is used for.', 'goodmeet' ) }</p>
				</div>
				<ul className="gmt-m-0 gmt-p-0 gmt-list-none gmt-shadow-[inset_0_1px_0_#F1F5F9]">
					{ serviceRow( {
						name: 'Google Meet',
						text: __( 'Creates a Meet link for every meeting.', 'goodmeet' ),
						tone: 'good',
						status: __( 'Connected', 'goodmeet' ),
						logo: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0F9D58" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2" /><path d="m15.5 10 6-3.5v11l-6-3.5" /></svg>,
					} ) }
					{ serviceRow( {
						name: 'Google Calendar',
						text: __( 'Adds each meeting to the calendar and sends invites.', 'goodmeet' ),
						tone: 'good',
						status: __( 'Connected', 'goodmeet' ),
						logo: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1A73E8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2" /><path d="M3 9.5h18M8 2.5v4M16 2.5v4" /></svg>,
					} ) }
					{ serviceRow( {
						name: 'Google Classroom',
						text: on
							? ( granted ? __( 'Posts meetings to your classes and reads class lists.', 'goodmeet' ) : __( 'Needs one more permission on this same account. Google asks once; Meet and Calendar stay as they are.', 'goodmeet' ) )
							: __( 'Off. Turn it on to post meetings to your classes.', 'goodmeet' ),
						tone: on ? ( granted ? 'good' : 'warn' ) : 'off',
						status: on ? ( granted ? __( 'Allowed', 'goodmeet' ) : __( 'Needs permission', 'goodmeet' ) ) : __( 'Off', 'goodmeet' ),
						logo: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F9AB00" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /></svg>,
						action: on
							? ( ! granted && state.consent_url && (
								<a href={ state.consent_url } className={ `${ LINK_BTN } gmt-bg-brand gmt-text-white hover:gmt-bg-brand-hover hover:gmt-text-white focus:gmt-text-white` }>{ __( 'Allow access', 'goodmeet' ) }</a>
							) )
							: <a href="admin.php?page=goodmeet-integrations" className={ `${ LINK_BTN } gmt-bg-white gmt-text-slate-800 gmt-shadow-[inset_0_0_0_1px_#D1D5DB] hover:gmt-bg-slate-50 hover:gmt-text-slate-900` }>{ __( 'Turn on', 'goodmeet' ) }</a>,
					} ) }
				</ul>
			</div>
		);
	};

	const body = ( () => {
		/*
		 * After the file: a two-step checklist instead of a sentence.
		 *
		 * Connecting Google is two acts - upload the JSON, then approve on Google -
		 * and the old copy for the second half opened with "The app is not
		 * permitted yet!", told the reader to grant access to their "google
		 * classroom" (copied from another product), and never said the upload had
		 * already worked. The list says what is done, what is left, and the
		 * button in the footer does the part that is left.
		 */
		const Tick = () => (
			<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
				<path d="M20 6 9 17l-5-5" />
			</svg>
		);

		const step = ( done, n, title, note ) => (
			<li className="gmt-flex gmt-items-start gmt-gap-3 gmt-m-0">
				<span
					className={ `gmt-grid gmt-place-items-center gmt-flex-none gmt-w-6 gmt-h-6 gmt-mt-px gmt-rounded-full gmt-text-[12px] gmt-font-bold ${ done ? 'gmt-bg-[#ECFDF3] gmt-text-[#067647] gmt-shadow-[inset_0_0_0_1px_#ABEFC6]' : 'gmt-bg-[#EEF4FE] gmt-text-[#0A52D0] gmt-shadow-[inset_0_0_0_1px_#C7DCFD]' }` }
				>
					{ done ? <Tick /> : n }
				</span>
				<div className="gmt-min-w-0">
					<p className={ `gmt-m-0 gmt-text-[14px] gmt-font-semibold ${ done ? 'gmt-text-slate-600' : 'gmt-text-slate-900' }` }>
						{ title }
						{ done && <span className="screen-reader-text"> { langString( 'conn_step_done' ) }</span> }
					</p>
					<p className="gmt-m-0 gmt-mt-0.5 gmt-text-[13px] gmt-leading-5 gmt-text-slate-600">{ note }</p>
				</div>
			</li>
		);


		if ( isPermitted ) {
			return (
				<div className="gmt-tw">
					<div role="status" className="gmt-flex gmt-items-start gmt-gap-3 gmt-mx-[18px] gmt-my-4 gmt-p-4 gmt-rounded-[10px] gmt-bg-[#ECFDF3] gmt-shadow-[inset_0_0_0_1px_#ABEFC6]">
						<span className="gmt-grid gmt-place-items-center gmt-flex-none gmt-w-8 gmt-h-8 gmt-rounded-full gmt-bg-[#067647] gmt-text-white"><Tick /></span>
						<div className="gmt-min-w-0">
							<p className="gmt-m-0 gmt-text-[14px] gmt-font-semibold gmt-text-[#054F31]">{ langString( 'meet_account_activated' ) }</p>
							<p className="gmt-m-0 gmt-mt-0.5 gmt-text-[13px] gmt-leading-5 gmt-text-[#085D3A]">{ langString( 'meet_connected' ) }</p>
						</div>
					</div>

				</div>
			);
		}

		if ( isCredentialLoaded ) {
			return (
				<div className="gmt-tw">
					<ol className="gmt-list-none gmt-flex gmt-flex-col gmt-gap-4 gmt-mx-[18px] gmt-my-4 gmt-p-0">
						{ step( true, 1, langString( 'cred_uploaded' ), fileName || langString( 'cred_uploaded_note' ) ) }
						{ step( false, 2, langString( 'app_not_permitted' ), langString( 'grant_access_instruction' ) ) }
					</ol>
				</div>
			);
		}

		return (
			<div className="gmt-tw">
				{ /*
				  * The drop zone, with the three things it was missing: a state
				  * while a file is over it, a name for the file it wants, and a
				  * refusal it can give without a round trip to the server.
				  *
				  * It is a label, so the whole 420px box is the file picker -
				  * clicking anywhere in it opens the dialog. That is what the
				  * dashed rectangle has promised on every site for a decade, and
				  * before this only the small blue button delivered it.
				  */ }
				<label
					htmlFor="gmt-google-json"
					onDrop={ handleDrop }
					onDragOver={ ( e ) => e.preventDefault() }
					onDragEnter={ handleDragEnter }
					onDragLeave={ handleDragLeave }
					className={
						'gmt-flex gmt-cursor-pointer gmt-flex-col gmt-items-center gmt-gap-1 ' +
						'gmt-rounded-xl gmt-border-2 gmt-px-5 gmt-py-8 gmt-text-center ' +
						'gmt-transition-colors gmt-duration-200 motion-reduce:gmt-transition-none ' +
						/*
						 * Dashed at rest, solid once a file is over it.
						 *
						 * The dashes are the thing every drop target on the web has
						 * used for a decade, and this box had a plain solid hairline
						 * - which reads as a container rather than as somewhere to
						 * drop something. Going solid on drag is the same border
						 * saying it has hold of you now.
						 */
						( dragging
							? 'gmt-border-solid gmt-border-brand gmt-bg-brand-50'
							: 'gmt-border-dashed gmt-border-slate-300 gmt-bg-slate-50 hover:gmt-border-slate-400 hover:gmt-bg-slate-100' )
					}
				>
					<input
						id="gmt-google-json"
						type="file"
						accept="application/json,.json"
						onChange={ handleFileInputChange }
						className="gmt-sr-only gmt-peer"
					/>

					{ /* An arrow into a tray: the act, not the file. A picture of a
					     JSON document is a picture of the thing already in your
					     hand. */ }
					<span
						aria-hidden="true"
						className={
							'gmt-mb-1 gmt-inline-flex gmt-h-11 gmt-w-11 gmt-items-center ' +
							'gmt-justify-center gmt-rounded-full gmt-transition-colors gmt-duration-200 ' +
							'motion-reduce:gmt-transition-none ' +
							( dragging ? 'gmt-bg-brand gmt-text-white' : 'gmt-bg-white gmt-text-brand gmt-shadow-[inset_0_0_0_1px_#E2E8F0]' )
						}
					>
						<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
							<path d="M10 13V3.5M10 3.5 6.4 7.1M10 3.5l3.6 3.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
							<path d="M3.5 12.5v2.2a1.8 1.8 0 0 0 1.8 1.8h9.4a1.8 1.8 0 0 0 1.8-1.8v-2.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
						</svg>
					</span>

					<span className="gmt-font-sans gmt-text-sm gmt-font-semibold gmt-leading-5 gmt-text-slate-900">
						{ dragging ? langString( 'gm_drop_release' ) : langString( 'gm_drop_t' ) }
					</span>

					{ ! dragging && (
						<span className="gmt-font-sans gmt-text-[13px] gmt-leading-5 gmt-text-slate-500">
							{ langString( 'gm_drop_or' ) }{ ' ' }
							{ /* Not a nested button - that cannot live inside a label.
							     It reads as the link it behaves like, and the whole
							     box is the target anyway. */ }
							<span className="gmt-font-medium gmt-text-brand gmt-underline gmt-underline-offset-[3px] peer-focus-visible:gmt-outline peer-focus-visible:gmt-outline-2 peer-focus-visible:gmt-outline-offset-2 peer-focus-visible:gmt-outline-brand">
								{ langString( 'choose_file' ) }
							</span>
						</span>
					) }

					{ /* The filename Google actually gives it. Recognition beats
					     recall, and this is the line that stops somebody uploading
					     their service-account key by mistake. */ }
					{ ! dragging && (
						<span className="gmt-mt-2 gmt-font-mono gmt-text-[12px] gmt-leading-4 gmt-text-slate-500">
							{ langString( 'gm_drop_hint' ) }
						</span>
					) }
				</label>

				{ isUploading && (
					<p className="gmt-mt-3 gmt-mb-0 gmt-flex gmt-items-center gmt-gap-2 gmt-font-sans gmt-text-[13px] gmt-text-slate-600" role="status">
						<Spinner />
						{ langString( 'gm_drop_checking' ) }
					</p>
				) }

				{ ! isUploading && fileName && (
					<p className="gmt-mt-3 gmt-mb-0 gmt-font-sans gmt-text-[13px] gmt-leading-5 gmt-text-slate-600" role="status">
						{ langString( 'file_attached' ) } { fileName }
					</p>
				) }

				{ ( typeError || error ) && (
					<p className="gmt-mt-3 gmt-mb-0 gmt-font-sans gmt-text-[13px] gmt-font-medium gmt-leading-5 gmt-text-[#B42318]" role="alert">
						{ typeError || error }
					</p>
				) }
			</div>
		);
	} )();

	return (
		<div className="goodmeet-connect-tab-content">
			{ /*
			   The written guide, in view whether or not the card's own steps are
			   folded open, and after connecting too: the usual reason to come
			   back to this screen is to redo part of the Google Cloud setup.
			 */ }
			<div className="gmt-tw">
				<a
					href={ setupGuideUrl }
					target="_blank"
					rel="noopener noreferrer"
					className="gmt-flex gmt-items-center gmt-gap-3 gmt-mb-2 gmt-p-3.5 gmt-rounded-[12px] gmt-bg-[#EEF4FE] gmt-text-slate-900 hover:gmt-text-slate-900 gmt-no-underline gmt-shadow-[inset_0_0_0_1px_#C7DCFD] hover:gmt-shadow-[inset_0_0_0_1px_#9CC2FB] gmt-transition-shadow focus-visible:gmt-outline-none focus-visible:gmt-ring-2 focus-visible:gmt-ring-brand focus-visible:gmt-ring-offset-2"
				>
					<span className="gmt-grid gmt-place-items-center gmt-flex-none gmt-w-9 gmt-h-9 gmt-rounded-[10px] gmt-bg-white gmt-text-[#0A52D0] gmt-shadow-[inset_0_0_0_1px_#C7DCFD]">
						<Icon name="book" size={ 17 } />
					</span>
					<span className="gmt-min-w-0 gmt-flex-1">
						<span className="gmt-block gmt-text-[13.5px] gmt-font-semibold">{ __( 'Setup guide: connect Google Meet to WordPress', 'goodmeet' ) }</span>
						<span className="gmt-block gmt-mt-0.5 gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-600">{ __( 'Every step with screenshots, from the Google Cloud project to your first meeting.', 'goodmeet' ) }</span>
					</span>
					<Icon name="external" size={ 15 } />
				</a>
				<a
					href="https://youtu.be/Qh0IuYmoj1U?si=EcPdqy35WfwoCHW0"
					target="_blank"
					rel="noopener noreferrer"
					className="gmt-flex gmt-items-center gmt-gap-3 gmt-mb-4 gmt-p-3.5 gmt-rounded-[12px] gmt-bg-slate-50 gmt-text-slate-900 hover:gmt-text-slate-900 gmt-no-underline gmt-shadow-[inset_0_0_0_1px_#E5E7EB] hover:gmt-shadow-[inset_0_0_0_1px_#D1D5DB] gmt-transition-shadow focus-visible:gmt-outline-none focus-visible:gmt-ring-2 focus-visible:gmt-ring-brand focus-visible:gmt-ring-offset-2"
				>
					<span className="gmt-grid gmt-place-items-center gmt-flex-none gmt-w-9 gmt-h-9 gmt-rounded-[10px] gmt-bg-white gmt-text-[#FF0000] gmt-shadow-[inset_0_0_0_1px_#E5E7EB]">
						<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1C4.5 20.4 12 20.4 12 20.4s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8zM9.7 15.5V8.5l6.3 3.5-6.3 3.5z"/></svg>
					</span>
					<span className="gmt-min-w-0 gmt-flex-1">
						<span className="gmt-block gmt-text-[13.5px] gmt-font-semibold">{ __( 'Watch the setup video', 'goodmeet' ) }</span>
						<span className="gmt-block gmt-mt-0.5 gmt-text-[12.5px] gmt-leading-[18px] gmt-text-slate-600">{ __( 'Step-by-step video walkthrough of the full setup process.', 'goodmeet' ) }</span>
					</span>
					<Icon name="external" size={ 15 } />
				</a>
			</div>

			<MhCredentialGroup
				title={ langString( 'google_credentials' ) }
				storageKey="gmt-google-oauth"
				requirement="required"
				summary={ langString( 'sum_google' ) }
				/* The console button is the next step only while the file is wanted.
				   After the upload it sat beside Continue to Google as a second dark
				   primary; the guide above still links there for a redo. */
				action={ isCredentialLoaded ? undefined : { label: langString( 'out_google' ), href: consoleUrl } }
				connected={ !! isPermitted }
				commit={ commit }
				secondary={ isCredentialLoaded && (
					<button
						type="button"
						className="gmt-cred__minor"
						onClick={ onResetCredential }
					>
						{ langString( 'reset_credential' ) }
					</button>
				) }
				guide={ {
					label: langString( 'guide_google' ),
					steps: [
						{ title: langString( 'gg1_t' ), detail: langString( 'gg1_d' ), href: consoleUrl },
						{ title: langString( 'gg2_t' ), detail: langString( 'gg2_d' ) },
						{
							title: langString( 'gg3_t' ),
							detail: langString( 'gg3_d' ),
							slot: (
								/* The whole URL, wrapped, rather than a one-line field that
								   cut it off at "admin.php?page=": Google needs an exact
								   match, so the reader has to be able to see all of it. */
								<div className="gmt-cred__copy is-stacked">
									<code className="gmt-cred__url" id="google-redirect-url" aria-label={ langString( 'conn_redirect_url' ) }>
										{ /* Breaks only before ? and &, never at a hyphen inside a
										     parameter, so no line looks like the end of the URL. */ }
										{ String( redirectUrl || '' ).split( /(?=[?&])/ ).map( ( part, i ) => (
											<React.Fragment key={ i }>{ i > 0 && <wbr /> }<span className={ i > 0 ? 'gmt-cred__url-part' : undefined }>{ part }</span></React.Fragment>
										) ) }
									</code>
									<button type="button" onClick={ handleCopy }>
										{ copied ? langString( 'sc_copied' ) : langString( 'sc_copy' ) }
									</button>
								</div>
							),
						},
						{ title: langString( 'gg4_t' ), detail: langString( 'gg4_d' ), watchOut: langString( 'gg4_w' ) },
					],
					links: [ { label: langString( 'guide_with_screenshots' ), href: docsUrl } ],
				} }
			>
				{ body }
			</MhCredentialGroup>

			{ /* Always in view, not inside the folded card: it is the one thing
			     still to do once Classroom is switched on. */ }
			{ isPermitted && (
				<div className="gmt-tw">{ servicesCard( classroom ) }</div>
			) }
		</div>
	);
};

export default ConnectTab;
