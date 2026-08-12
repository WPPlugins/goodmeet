import React, { useState } from "react";
import axios from "axios";
import "../../../scss/settings/connect-tab.scss";
import Spinner from "../../common/Spinner";
import { toast } from 'react-toastify';
const { __ } = wp.i18n;

// ─── Vendor Connect UI ────────────────────────────────────────────────────────

const VendorConnectTab = () => {
	const ajaxUrl       = goodmeetMeetingsData.ajax_url        || '';
	const redirectUrl   = goodmeetMeetingsData.vendor_redirect_url || '';
	const uploadNonce   = goodmeetMeetingsData.vendor_upload_nonce  || '';
	const resetNonce    = goodmeetMeetingsData.vendor_reset_nonce   || '';
	const proNonce      = goodmeetMeetingsData.vendor_pro_nonce     || '';

	const [isCredentialLoaded, setIsCredentialLoaded] = useState( !! goodmeetMeetingsData.vendor_credential_loaded );
	const [isPermitted, setIsPermitted]               = useState( !! goodmeetMeetingsData.vendor_permitted );
	const [vendorEmail, setVendorEmail]               = useState( goodmeetMeetingsData.vendor_email || '' );
	const [link, setLink]                             = useState( goodmeetMeetingsData.vendor_connect_url || '' );
	const [fileName, setFileName]                     = useState( '' );
	const [isUploading, setIsUploading]               = useState( false );
	const [isResetting, setIsResetting]               = useState( false );
	const [buttonText, setButtonText]                 = useState( __( 'Copy', 'goodmeet' ) );

	const handleCopy = () => {
		if ( navigator.clipboard ) {
			navigator.clipboard.writeText( redirectUrl ).then( () => {
				setButtonText( __( 'Copied', 'goodmeet' ) );
				setTimeout( () => setButtonText( __( 'Copy', 'goodmeet' ) ), 2000 );
			} ).catch( ( err ) => console.error( 'Failed to copy:', err ) );
		} else {
			const ta = document.createElement( 'textarea' );
			ta.value = redirectUrl;
			document.body.appendChild( ta );
			ta.select();
			try {
				document.execCommand( 'copy' );
				setButtonText( __( 'Copied', 'goodmeet' ) );
				setTimeout( () => setButtonText( __( 'Copy', 'goodmeet' ) ), 2000 );
			} catch ( err ) {
				console.error( 'Fallback copy failed:', err );
			}
			document.body.removeChild( ta );
		}
	};

	const handleFileUpload = async ( file ) => {
		if ( ! file || file.type !== 'application/json' ) {
			toast.error( __( 'Please upload a valid JSON file.', 'goodmeet' ) );
			return;
		}
		setFileName( file.name );
		setIsUploading( true );
		const fd = new FormData();
		fd.append( 'action', 'goodmeet_vendor_upload_credential' );
		fd.append( '_ajax_nonce', uploadNonce );
		fd.append( 'credential', file );
		try {
			const res = await axios.post( ajaxUrl, fd );
			if ( res.data.success ) {
				setIsCredentialLoaded( true );
				toast.success( __( 'Credential uploaded successfully.', 'goodmeet' ) );
				// Fetch the consent screen link now that credential is stored.
				const fd2 = new FormData();
				fd2.append( 'action', 'goodmeet_vendor_get_auth_link' );
				fd2.append( 'nonce', proNonce );
				const linkRes = await axios.post( ajaxUrl, fd2 );
				setLink( linkRes.data.data?.link || '' );
			} else {
				toast.error( res.data.data || __( 'Upload failed.', 'goodmeet' ) );
			}
		} catch ( e ) {
			toast.error( __( 'Upload error. Please try again.', 'goodmeet' ) );
			console.error( 'Vendor credential upload error:', e );
		} finally {
			setIsUploading( false );
		}
	};

	const handleReset = async () => {
		setIsResetting( true );
		const fd = new FormData();
		fd.append( 'action', 'goodmeet_vendor_reset_credential' );
		fd.append( 'nonce', resetNonce );
		try {
			const res = await axios.post( ajaxUrl, fd );
			if ( res.data.success ) {
				setIsCredentialLoaded( false );
				setIsPermitted( false );
				setVendorEmail( '' );
				setLink( '' );
				setFileName( '' );
				toast.success( __( 'Credential reset successfully.', 'goodmeet' ) );
			} else {
				toast.error( __( 'Reset failed. Please try again.', 'goodmeet' ) );
			}
		} catch ( e ) {
			toast.error( __( 'Reset error. Please try again.', 'goodmeet' ) );
			console.error( 'Vendor credential reset error:', e );
		} finally {
			setIsResetting( false );
		}
	};

	const handleDrop        = ( e ) => { e.preventDefault(); handleFileUpload( e.dataTransfer.files[0] ); };
	const handleDragOver    = ( e ) => e.preventDefault();
	const handleInputChange = ( e ) => handleFileUpload( e.target.files[0] );

	if ( isResetting ) {
		return <Spinner />;
	}

	return (
		<div className="goodmeet-google-meet-connect-tab">

			{ /* Redirect URI — copy and paste into Google Cloud Console */ }
			{ ( ! isPermitted || ( isCredentialLoaded && isPermitted ) ) && (
				<div className="goodmeet-section-pannel additional-info-section">
					<div className="google-meet-integration">
						<div className="integration-content">
							<h2 className="title">
								{ __( 'Setup your', 'goodmeet' ) } <span>{ __( 'Google Meet', 'goodmeet' ) }</span> { __( 'Integration', 'goodmeet' ) }
							</h2>
							<p>
								{ __( 'To integrate with Google Meet, go to', 'goodmeet' ) }{ ' ' }
								<a href="https://console.cloud.google.com/apis/dashboard" target="_blank" rel="noopener noreferrer">
									{ __( 'Google Cloud Console', 'goodmeet' ) }
								</a>{ ' ' }
								{ __( 'to create your OAuth Access Credentials. During this process, copy the link below and paste it as your Redirect URI.', 'goodmeet' ) }
							</p>
							<div className="url-copy">
								<input type="text" value={ redirectUrl } readOnly />
								<button onClick={ handleCopy }>{ buttonText }</button>
							</div>
						</div>
					</div>
				</div>
			) }

			<div>
				{ ! isPermitted && (
					isCredentialLoaded ? (
						<div className="goodmeet-section-pannel google-meet-credentainal-pannel">
							<div className="credential-status">
								<div className="top-content">
									<h3>{ __( 'The app is not permitted yet!', 'goodmeet' ) }</h3>
									<p>{ __( 'Press the button to grant access to your Google Calendar. Please allow all required permissions to make this app work properly.', 'goodmeet' ) }</p>
								</div>
								<div className="middle-content">
									<div className="img-wrapper">
										<img src={ `${ goodmeetMeetingsData.assets_path }/img/google-calender-icon.svg` } alt="Google Calendar" />
									</div>
									<h3>{ __( 'Google Calendar', 'goodmeet' ) }</h3>
								</div>
								<div className="bottom-content">
									{ link && (
										<a className="goodmeet-consent-screen-btn" href={ link } role="button" tabIndex="0">
											{ __( "Go To Google's Consent Screen", 'goodmeet' ) }
										</a>
									) }
									<a
										className="goodmeet-reset-credential-btn"
										onClick={ handleReset }
										role="button"
										style={ { cursor: 'pointer' } }
										tabIndex="0"
										onKeyPress={ ( e ) => e.key === 'Enter' && handleReset() }
									>
										{ __( 'Reset Credential', 'goodmeet' ) }
									</a>
								</div>
							</div>
						</div>
					) : (
						<div className="goodmeet-section-pannel">
							<div className="upload-section">
								<div
									className="drop-zone"
									onDrop={ handleDrop }
									onDragOver={ handleDragOver }
									aria-label={ __( 'Drag & Drop your JSON File here, or click to select.', 'goodmeet' ) }
								>
									<div className="goodmeet-round-box">
										<svg xmlns="http://www.w3.org/2000/svg" width="50px" version="1.2" viewBox="0 0 512 512" id="json-file">
											<path fill="#FFF" d="M422.3 477.9c0 7.6-6.2 13.8-13.8 13.8h-305c-7.6 0-13.8-6.2-13.8-13.8V34.1c0-7.6 6.2-13.8 13.8-13.8h230.1V109h88.7v368.9z"></path>
											<path fill="#2B669F" d="M333.6 6H103.5C88 6 75.4 18.6 75.4 34.1v443.8c0 15.5 12.6 28.1 28.1 28.1h305c15.5 0 28.1-12.6 28.1-28.1V109.1L333.6 6zm88.7 471.9c0 7.6-6.2 13.8-13.8 13.8h-305c-7.6 0-13.8-6.2-13.8-13.8V34.1c0-7.6 6.2-13.8 13.8-13.8h230.1V109h88.7v368.9z"></path>
											<path fill="#084272" d="M333.6 6v103.1h103zM465.9 450.8H46.1V308c0-9.8 7.9-17.7 17.7-17.7h384.3c9.8 0 17.7 7.9 17.7 17.7v142.8z"></path>
											<path fill="#1A252D" d="M436.6 450.8v19.5l29.3-19.5zM75.4 450.8v19.5l-29.3-19.5z"></path>
											<path fill="#2B669F" d="M64.1 308.4h383.7v124.5H64.1z"></path>
										</svg>
									</div>
									<div className="upload-instruction">
										{ __( 'Drag & Drop your JSON File here, or ', 'goodmeet' ) }
									</div>
									<label className="file-upload-label">
										<input type="file" accept=".json" onChange={ handleInputChange } style={ { display: 'none' } } />
										<span className="button-style">{ __( 'Choose a file', 'goodmeet' ) }</span>
									</label>
									{ fileName && <div className="file-info">{ __( 'File attached - ', 'goodmeet' ) }{ fileName }</div> }
									{ isUploading && <Spinner /> }
								</div>
							</div>
						</div>
					)
				) }
			</div>

			{ isPermitted && (
				<div className="goodmeet-section-pannel">
					<div className="goodmeet-meet-connected-wrapper">
						<div className="connected-left">
							<h3>{ __( 'Google Meet Account Activated', 'goodmeet' ) }</h3>
							{ vendorEmail && <p>{ vendorEmail }</p> }
						</div>
						<div className="connected-right">
							<a
								className="goodmeet-reset-credential-btn"
								onClick={ handleReset }
								role="button"
								style={ { cursor: 'pointer' } }
								tabIndex="0"
								onKeyPress={ ( e ) => e.key === 'Enter' && handleReset() }
							>
								{ __( 'Reset Credential', 'goodmeet' ) }
							</a>
							{ link && (
								<a className="goodmeet-change-account-btn" href={ link } role="button" tabIndex="0">
									{ __( 'Change Account', 'goodmeet' ) }
								</a>
							) }
						</div>
					</div>
				</div>
			) }

		</div>
	);
};

// ─── Admin Connect UI (unchanged) ─────────────────────────────────────────────

const AdminConnectTab = ( { fileName, isUploading, isCredentialLoaded, isPermitted, error, link, redirectUrl, onFileUpload, onResetCredential, isGoogleLoading } ) => {
	const [buttonText, setButtonText] = useState( 'Copy' );

	const handleCopy = () => {
		if ( navigator.clipboard ) {
			navigator.clipboard.writeText( redirectUrl ).then( () => {
				setButtonText( 'Copied' );
				setTimeout( () => setButtonText( 'Copy' ), 2000 );
			} ).catch( ( err ) => console.error( 'Failed to copy: ', err ) );
		} else {
			const textArea = document.createElement( 'textarea' );
			textArea.value = redirectUrl;
			document.body.appendChild( textArea );
			textArea.select();
			try {
				document.execCommand( 'copy' );
				setButtonText( 'Copied' );
				setTimeout( () => setButtonText( 'Copy' ), 2000 );
			} catch ( err ) {
				console.error( 'Fallback: Failed to copy text: ', err );
			}
			document.body.removeChild( textArea );
		}
	};

	const handleDrop = ( e ) => {
		e.preventDefault();
		onFileUpload( e.dataTransfer.files[0] );
	};

	const handleFileInputChange = ( e ) => onFileUpload( e.target.files[0] );

	if ( isGoogleLoading ) {
		return <Spinner />;
	}

	return (
		<div className="goodmeet-google-meet-connect-tab">
			{ ( ( ! isCredentialLoaded && ! isPermitted ) || ( isCredentialLoaded && isPermitted ) ) && (
				<div className="goodmeet-section-pannel additional-info-section">
					<div className="google-meet-integration">
						<div className="integration-content">
							<h2 className="title">Setup your <span>Google Meet</span> Integration</h2>
							<p>
								To integrate with Google Meet, go to this
								<a href="https://console.cloud.google.com/apis/dashboard" target="_blank" rel="noopener noreferrer"> link </a>
								to create your OAuth Access Credentials. During this process, copy the link below and paste it as your Redirect URI.
								For a more detailed guide, please refer to our
								<a href="https://youtu.be/LY73Y70-4LU" target="_blank" rel="noopener noreferrer"> tutorial</a>.
							</p>
							<div className="url-copy">
								<input type="text" value={ redirectUrl } readOnly />
								<button onClick={ handleCopy }>{ buttonText }</button>
							</div>
						</div>
					</div>
				</div>
			) }

			<div>
				{ ! isPermitted && (
					isCredentialLoaded ? (
						<div className="goodmeet-section-pannel google-meet-credentainal-pannel">
							<div className="credential-status">
								<div className="top-content">
									<h3>{ __( 'The app is not permitted yet!', 'goodmeet' ) }</h3>
									<p>{ __( 'Press the button to grant access to your google classroom. Please allow all required permission to make this app working perfectly.', 'goodmeet' ) }</p>
								</div>
								<div className="middle-content">
									<div className="img-wrapper">
										<img src={ `${ goodmeetMeetingsData.assets_path }/img/google-calender-icon.svg` } />
									</div>
									<h3>Google Calender</h3>
								</div>
								<div className="bottom-content">
									<a className="goodmeet-consent-screen-btn" role="button" tabIndex="0" href={ link }>
										{ __( 'Go To Google\'s Consent Screen', 'goodmeet' ) }
									</a>
									<a className="goodmeet-reset-credential-btn" onClick={ onResetCredential } role="button" style={ { cursor: 'pointer' } } tabIndex="0" onKeyPress={ ( e ) => e.key === 'Enter' && onResetCredential() }>
										{ __( 'Reset Credential', 'goodmeet' ) }
									</a>
								</div>
							</div>
						</div>
					) : (
						<div className="goodmeet-section-pannel">
							<div className="upload-section">
								<div className="drop-zone" onDrop={ handleDrop } onDragOver={ ( e ) => e.preventDefault() } aria-label={ __( 'Drag & Drop your JSON File here, or click to select.', 'goodmeet' ) }>
									<div className="goodmeet-round-box">
										<svg xmlns="http://www.w3.org/2000/svg" width="50px" version="1.2" viewBox="0 0 512 512" id="json-file">
											<path fill="#FFF" d="M422.3 477.9c0 7.6-6.2 13.8-13.8 13.8h-305c-7.6 0-13.8-6.2-13.8-13.8V34.1c0-7.6 6.2-13.8 13.8-13.8h230.1V109h88.7v368.9z"></path>
											<path fill="#2B669F" d="M333.6 6H103.5C88 6 75.4 18.6 75.4 34.1v443.8c0 15.5 12.6 28.1 28.1 28.1h305c15.5 0 28.1-12.6 28.1-28.1V109.1L333.6 6zm88.7 471.9c0 7.6-6.2 13.8-13.8 13.8h-305c-7.6 0-13.8-6.2-13.8-13.8V34.1c0-7.6 6.2-13.8 13.8-13.8h230.1V109h88.7v368.9z"></path>
											<path fill="#084272" d="M333.6 6v103.1h103zM465.9 450.8H46.1V308c0-9.8 7.9-17.7 17.7-17.7h384.3c9.8 0 17.7 7.9 17.7 17.7v142.8z"></path>
											<path fill="#1A252D" d="M436.6 450.8v19.5l29.3-19.5zM75.4 450.8v19.5l-29.3-19.5z"></path>
											<path fill="#2B669F" d="M64.1 308.4h383.7v124.5H64.1z"></path>
										</svg>
									</div>
									<div className="upload-instruction">
										{ __( 'Drag & Drop your JSON File here, or ', 'goodmeet' ) }
									</div>
									<label className="file-upload-label">
										<input type="file" accept=".json" onChange={ handleFileInputChange } style={ { display: 'none' } } />
										<span className="button-style">{ __( 'Choose a file', 'goodmeet' ) }</span>
									</label>
									{ fileName && <div className="file-info">{ __( 'File attached - ', 'goodmeet' ) } { fileName }</div> }
									{ isUploading && <Spinner /> }
									{ error && <div className="error-message">{ error }</div> }
								</div>
							</div>
						</div>
					)
				) }
			</div>

			{ isPermitted && (
				<div className="goodmeet-section-pannel">
					<div className="goodmeet-meet-connected-wrapper">
						<div className="connected-left">
							<h3>Google Meet Account Activated</h3>
							<p>You are currently connected to Meet</p>
						</div>
						<div className="connected-right">
							<a className="goodmeet-reset-credential-btn" onClick={ onResetCredential } role="button" style={ { cursor: 'pointer' } } tabIndex="0" onKeyPress={ ( e ) => e.key === 'Enter' && onResetCredential() }>
								{ __( 'Reset Credential', 'goodmeet' ) }
							</a>
							<a className="goodmeet-change-account-btn" role="button" tabIndex="0" href={ link }>
								{ __( 'Change Account', 'goodmeet' ) }
							</a>
						</div>
					</div>
				</div>
			) }
		</div>
	);
};

// ─── Entry point — routes admin vs vendor ─────────────────────────────────────

const ConnectTab = ( props ) => {
	const isVendor = !! ( goodmeetMeetingsData && goodmeetMeetingsData.is_vendor );
	if ( isVendor ) {
		return <VendorConnectTab />;
	}
	return <AdminConnectTab { ...props } />;
};

export default ConnectTab;
