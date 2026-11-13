import React, { useCallback, useState } from 'react';

import { useGoodmeetAdmin } from '../../App/GoodmeetAdminContext';
import { langString, proCta } from '../../Helpers';
import ProModal from './pro-modal';

/*
 * GoodMeet's adapter for the portable Get Pro popup (ported from MeetingHub).
 *
 * The button follows goodmeet_pro_cta(). With nothing on the site it sells
 * Pro. With Pro on the site it finishes the job instead: Activate license,
 * Activate Pro, Download Pro or Update Pro, with the long heading on two lines
 * and the next step under it. Asking somebody to buy what they already have is
 * the one thing this dialog must not do.
 *
 * The clock shows only for a real sovlix.com campaign (Goodmeet_Campaigns::
 * for_js(), from the calendar bundled in assets/campaigns.json), counts to its
 * real end and is gone when the sale is. The old five-day clock that restarted
 * forever never shipped here and is gone from the shared folder too. The sale
 * button goes straight to the pricing page; nothing is counted.
 */

// Accepts %s, %d and the numbered %1$s a translator may use. The function
// replacement keeps a "$" in the value literal.
const fill = ( text, value ) => String( text || '' ).replace( /%(?:1\$)?[sd]/, () => String( value ) ).replace( '%%', '%' );

const GetProModal = () => {
	const { isModalOpen, closeProModal } = useGoodmeetAdmin();
	const [ expired, setExpired ] = useState( false );
	const onExpire = useCallback( () => setExpired( true ), [] );

	const config = ( 'undefined' !== typeof goodmeetMeetingsData && goodmeetMeetingsData ) || {};
	const assets = config.assets_path || '';
	const cta = proCta();
	const isBuy = 'buy' === cta.state;
	// Pro older than this GoodMeet needs: a short heading, the reason as the line (G5).
	const isUpdate = 'update' === cta.state;
	const live = config.campaign && config.campaign.endsAt && Date.parse( config.campaign.endsAt ) > Date.now();
	const campaign = isBuy && ! expired && live ? config.campaign : null;

	let heading = isBuy ? langString( 'pro_modal_heading' ) : ( isUpdate ? cta.heading : cta.title );
	// Owners (activate, license, install) get their next step instead of a pitch.
	let line = isBuy ? { lead: langString( 'pro_modal_value' ) } : null;
	if ( isUpdate ) {
		line = { lead: cta.title };
	} else if ( ! isBuy && cta.line ) {
		line = { lead: cta.line };
	}
	let action = { label: isBuy ? langString( 'pro_modal_cta' ) : cta.label, url: cta.url, title: isBuy ? '' : cta.title };

	if ( campaign ) {
		heading = fill( langString( 'campaign_heading' ), campaign.name );
		line = {
			icon: campaign.showTimer ? `${ assets }/img/campaign-hourglass.png` : '',
			lead: langString( 'campaign_line' ),
			// The website's words beside its clock; never an end date (owner, 2026-11-10).
			ends: campaign.showTimer ? campaign.countdown || langString( 'campaign_countdown' ) : '',
		};
		action = {
			label: fill( langString( 'campaign_cta' ), campaign.maxPercent ),
			url: campaign.url,
			title: '',
		};
	}

	return (
		<ProModal
			isOpen={ isModalOpen }
			onClose={ closeProModal }
			artUrl={ assets ? `${ assets }/img/pro-modal-art.png` : '' }
			headingIcon={ isBuy && assets ? `${ assets }/img/campaign-fire.png` : '' }
			heading={ heading }
			twoLineHeading={ ! isBuy && ! isUpdate }
			line={ line }
			endsAt={ campaign ? campaign.endsAt : '' }
			showClock={ Boolean( campaign && campaign.showTimer ) }
			cycleHours={ campaign ? campaign.cycleHours : 72 }
			anchor={ campaign ? campaign.anchor : '' }
			tone={ campaign ? campaign.tone : 'ember' }
			onExpire={ onExpire }
			countdownLabels={ {
				days: langString( 'pro_modal_unit_days' ),
				hours: langString( 'pro_modal_unit_hours' ),
				minutes: langString( 'pro_modal_unit_minutes' ),
				seconds: langString( 'pro_modal_unit_seconds' ),
			} }
			action={ action }
			/*
			 * The live demo site: the one link on the card that opens a tab. Only
			 * for people still deciding; an owner has Pro on disk already.
			 */
			secondary={
				isBuy
					? {
							label: langString( 'pro_modal_secondary' ),
							url: config.demo_url || 'https://demo.sovlix.com/',
							newTabHint: langString( 'pro_modal_new_tab' ),
					  }
					: null
			}
			closeLabel={ langString( 'pro_modal_close' ) }
		/>
	);
};

export default GetProModal;
