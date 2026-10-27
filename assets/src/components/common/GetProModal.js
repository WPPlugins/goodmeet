import React from 'react';

import { useGoodmeetAdmin } from '../../App/GoodmeetAdminContext';
import { langString, proCta } from '../../Helpers';
import ProModal from './pro-modal';

/*
 * The upgrade dialog, on MeetingHub's ProModal.
 *
 * Artwork, layout, focus trap, Escape to close, the one brand button and the
 * quieter "explore" link all come from MeetingHub.
 *
 * The button follows goodmeet_pro_cta(). With nothing on the site it sells
 * Pro (Freemius' checkout). With Pro on the site it finishes the job instead:
 * Activate license when Pro runs without one, Activate Pro, Download Pro or
 * Update Pro. Asking somebody to buy what they already have is the one thing
 * this dialog must not do.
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
	const cta = proCta();
	const selling = 'buy' === cta.state;

	return (
		<ProModal
			isOpen={ isModalOpen }
			onClose={ closeProModal }
			artUrl={ assetsPath ? `${ assetsPath }/img/pro-modal-art.png` : '' }
			heading={ selling ? langString( 'pro_modal_heading' ) : cta.heading }
			urgency={ selling ? langString( 'pro_modal_sub' ) : cta.title }
			countdown={ null }
			action={ {
				label: selling ? langString( 'pro_modal_cta' ) : cta.label,
				url: cta.url,
				title: selling ? '' : cta.title,
			} }
			secondary={ selling ? {
				label: langString( 'pro_modal_secondary' ),
				url: config.pricing_url || 'https://sovlix.com/goodmeet-pricing/',
				newTabHint: langString( 'pro_modal_new_tab' ),
			} : null }
			closeLabel={ langString( 'pro_modal_close' ) }
		/>
	);
};

export default GetProModal;
