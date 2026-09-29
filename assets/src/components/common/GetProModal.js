import React from 'react';

import { useGoodmeetAdmin } from '../../App/GoodmeetAdminContext';
import { langString } from '../../Helpers';
import ProModal from './pro-modal';

/*
 * The upgrade dialog, on MeetingHub's ProModal.
 *
 * Artwork, layout, focus trap, Escape to close, the one brand button and the
 * quieter "explore" link all come from MeetingHub. The button goes where the
 * old GoodMeet dialog sent it: Freemius' checkout, localized as checkout_url.
 *
 * What is deliberately not ported is MeetingHub's countdown and its "Hurry!
 * Claim before prices rise" line. That clock counts down a five-day cycle that
 * restarts forever from a fixed date; there is no deadline behind it and no
 * price rise at the end of it. Showing it would be a claim this plugin cannot
 * back. ProModal renders no clock when `countdown` is null.
 */
const GetProModal = () => {
	const { isModalOpen, closeProModal } = useGoodmeetAdmin();

	const config = ( 'undefined' !== typeof goodmeetMeetingsData && goodmeetMeetingsData ) || {};
	const assetsPath = config.assets_path || '';

	return (
		<ProModal
			isOpen={ isModalOpen }
			onClose={ closeProModal }
			artUrl={ assetsPath ? `${ assetsPath }/img/pro-modal-art.png` : '' }
			heading={ langString( 'pro_modal_heading' ) }
			urgency={ langString( 'pro_modal_sub' ) }
			countdown={ null }
			action={ {
				label: langString( 'pro_modal_cta' ),
				url: config.checkout_url || 'https://sovlix.com/goodmeet-pricing/',
				title: '',
			} }
			secondary={ {
				label: langString( 'pro_modal_secondary' ),
				url: config.pricing_url || 'https://sovlix.com/goodmeet-pricing/',
				newTabHint: langString( 'pro_modal_new_tab' ),
			} }
			closeLabel={ langString( 'pro_modal_close' ) }
		/>
	);
};

export default GetProModal;
