import React, { useRef, useState } from "react";
import "../../../scss/settings/connect-tab.scss";
import Spinner from "../../common/Spinner";
import MhCredentialGroup from '../../common/MhCredentialGroup';
import { langString, copyToClipboard } from "../../../Helpers";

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
		const input = document.getElementById( 'google-redirect-url' );
		copyToClipboard( input ? input.value : redirectUrl );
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

	const docsUrl = ( typeof goodmeetMeetingsData !== 'undefined' && goodmeetMeetingsData.docs_url ) || 'https://sovlix.com/docs/';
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
								<div className="gmt-cred__copy">
									<input type="text" readOnly value={ redirectUrl } id="google-redirect-url" aria-label={ langString( 'conn_redirect_url' ) } />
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
		</div>
	);
};

export default ConnectTab;
