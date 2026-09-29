import React from 'react';
import '../../scss/settings/settings-list.scss';

/**
 * A named group of settings rows.
 *
 * Thirteen switches in one column is thirteen decisions to make in order.
 * Three groups of four or five is three decisions, then a glance. Miller, and
 * the reason every settings screen worth copying is built this way.
 *
 * Keep it to three groups per screen. A fourth means the screen is really two
 * screens.
 *
 * The name sits inside the card, on the head row a credential card uses, so
 * the two kinds of card on this screen read as the same kind of object.
 *
 * @param {Object} props
 * @param {string} props.title    Group name. Two words at most.
 * @param {string} [props.summary] One line saying what the group governs.
 * @param {Node}   props.children Rows.
 */
const MhSettingsGroup = ( { title, summary, children } ) => (
	<section className="gmt-sl-group">
		<div className="gmt-sl-group__rows">
			{ title && (
				<div className="gmt-sl-group__head">
					<h2 className="gmt-sl-group__title">{ title }</h2>

					{ /*
					  * What the group governs, beside its name.
					  *
					  * A head reading only "Meeting" leaves the reader to infer what
					  * the five rows under it have in common. The credential cards
					  * carry the same line in the same place, so both kinds of card
					  * on this screen introduce themselves the same way.
					  */ }
					{ summary && <p className="gmt-sl-group__summary">{ summary }</p> }
				</div>
			) }

			<div className="gmt-sl-group__body">{ children }</div>
		</div>
	</section>
);

export default MhSettingsGroup;
