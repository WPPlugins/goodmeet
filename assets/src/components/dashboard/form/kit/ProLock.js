import React from 'react';

import MhProBadge from '../../../common/MhProBadge';
import { useGoodmeetAdmin } from '../../../../App/GoodmeetAdminContext';

/*
 * The padlock on a row this licence cannot use.
 *
 * A row was being disabled and left to explain itself, which it cannot: a
 * greyed field with a barred cursor says only that something is wrong, and the
 * likeliest reading is that the plugin is broken. Four rows on the Jitsi card
 * and five on the Google Meet one were doing exactly that. The switches beside
 * them had always shown the badge; the selects and the number fields never
 * did.
 *
 * Beside the label rather than beside the control. A badge sitting at the right
 * of a row qualifies whatever happens to be nearest, which on a switch row is
 * the switch, and a padlock on a switch reads as "this switch is locked" rather
 * than "this feature is Pro". Next to the name it qualifies the feature, which
 * is the thing actually being sold. It also has somewhere to go: the control
 * column is capped at 340px and a full-width input fills it exactly, so there
 * is no room out there for anything else.
 *
 * The badge opens the upgrade dialog, so this is the one part of a locked row
 * that can still be used. That is the point of it.
 */
export default function ProLock() {
	const { openProModal } = useGoodmeetAdmin();

	return <MhProBadge onClick={ openProModal } />;
}
