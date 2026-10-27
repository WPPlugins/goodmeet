import React from 'react';

import { ArrowRight } from './icons';
import { PRO_CTA } from './content';

const { __ } = wp.i18n;

/*
 * The upgrade band, shown at the foot of every free tab.
 *
 * This is DriveHub's UpgradeCard, ported. Structure, proportions, seal, rules
 * and gold are all its values - see drivehub/js-src/admin/src/components/common/
 * UpgradeCard.jsx - because the treatment was already worked out there and
 * redoing it from scratch would only make the two plugins disagree. Only the
 * copy and the ground colour are MeetingHub's.
 *
 * Full width and horizontal by design. As a narrow column it would force
 * whatever sat beside it into two thirds of the page; laid out as a band it
 * ends a page instead of competing with it.
 *
 * It is deliberately not sticky. A pinned upsell inside a tool someone has
 * already installed reads as an advert following them around, and costs more
 * trust than the extra visibility is worth.
 *
 * One action. A second control beside the gold one splits the decision and
 * takes the shine off it; anyone who wants the full comparison already has the
 * Free vs Pro tab in the navigation above.
 *
 * The treatment is a stamped certificate: a double gold rule, a seal, a
 * hairline divider, engraved diagonal texture. Everything is a drawn edge
 * rather than an effect - no corner glow blobs, no drifting sparkles, no
 * sweeping sheen, none of the stack of decorations a generated "premium card"
 * arrives with. Rules, seals and letterspacing are older typographic devices,
 * they carry the same "this is the good edition" meaning, and they are
 * unmistakably drawn by someone.
 *
 * Gold rather than more blue. The whole admin is blue, so an upgrade that is
 * also blue reads as one more panel; gold on a deep ground is the foil-on-board
 * pairing every certificate and ticket has used for a century.
 */

/**
 * The four things the band names.
 *
 * Four, not the full table. This is a glimpse, not a specification: the whole
 * comparison lives one tab away under Free vs Pro, and a band that reproduces
 * it reads as something to work through rather than something to notice in
 * passing.
 *
 * These four because they are what people describe when they explain why they
 * paid: a schedule that repeats itself, money coming in, meetings that appear
 * inside a course, and a record of who turned up. Every one is marked Pro in
 * the upgrade page's own comparison table, and nothing marked "Upcoming" there
 * is named here.
 *
 * Named for what the site owner gets rather than what the integration is
 * called. "WooCommerce Bookings" means something once you own the plugin;
 * "Paid bookings" means something before you do.
 */
const FEATURES = [
	__( 'Recurring meetings', 'goodmeet' ),
	__( 'Paid bookings', 'goodmeet' ),
	__( 'Meetings inside courses', 'goodmeet' ),
	__( 'Co-hosts and registration', 'goodmeet' ),
];

/**
 * The seal: a crown struck on a double-ruled disc.
 *
 * Flat gold, no halo and no gradient. A seal is pressed into a surface, so it
 * reads as authority through its edges and its symmetry, and putting a glow
 * behind it turns it back into a sticker.
 */
function ProSeal() {
	return (
		<svg className="gmt-gs-seal" viewBox="0 0 66 66" aria-hidden="true" focusable="false">
			{ /* Double rule, the outer one hairline, exactly as a struck seal has. */ }
			<circle cx="33" cy="33" r="31" fill="none" stroke="#F0C25A" strokeOpacity="0.3" strokeWidth="1" />
			<circle cx="33" cy="33" r="26.5" fill="none" stroke="#F0C25A" strokeOpacity="0.75" strokeWidth="1.5" />

			{ /*
			  * Milled edge. Sixteen short teeth around the rim, the detail that
			  * separates a struck seal from a circle with something inside it.
			  */ }
			{ Array.from( { length: 16 }, ( unused, index ) => {
				const angle = ( index / 16 ) * Math.PI * 2;
				return (
					<line
						key={ index }
						x1={ 33 + 28 * Math.cos( angle ) }
						y1={ 33 + 28 * Math.sin( angle ) }
						x2={ 33 + 31 * Math.cos( angle ) }
						y2={ 33 + 31 * Math.sin( angle ) }
						stroke="#F0C25A"
						strokeOpacity="0.4"
						strokeWidth="1.2"
						strokeLinecap="round"
					/>
				);
			} ) }

			{ /* Crown: three peaks, the centre one raised, on a banded base. */ }
			<path d="M21 37 L21 25 L27 31.5 L33 21.5 L39 31.5 L45 25 L45 37 Z" fill="#F0C25A" strokeLinejoin="round" />
			<rect x="20.5" y="39" width="25" height="4.5" rx="1.5" fill="#F0C25A" />

			{ /* Jewels, seated on the peaks. */ }
			<circle cx="21" cy="25" r="1.9" fill="#FDECB8" />
			<circle cx="33" cy="21.5" r="2.3" fill="#FDECB8" />
			<circle cx="45" cy="25" r="1.9" fill="#FDECB8" />
		</svg>
	);
}

export default function UpgradeBand() {
	return (
		<aside className="gmt-gs-upcard">

			{ /* Inner rule. A second line inset from the first is what makes an
			  * edge read as printed rather than as a container. */ }
			<span aria-hidden="true" className="gmt-gs-upcard__rule" />

			{ /*
			  * Wrapping row rather than a breakpoint switch.
			  *
			  * A width query reads the viewport, not the space this actually has,
			  * so on a wide screen with a narrow column it would keep the
			  * horizontal layout and squeeze the headline onto two lines against
			  * a squashed button. Wrapping on a real minimum instead means the
			  * button drops to its own line exactly when the text would otherwise
			  * be crushed, at any viewport, with no breakpoint to keep in sync.
			  */ }
			<div className="gmt-gs-upcard__row">

				<ProSeal />

				{ /* Hairline divider, fading at both ends so it never looks like a
				  * table border. Dropped on the narrowest widths, where the row
				  * has wrapped and there is nothing beside it to divide. */ }
				<span aria-hidden="true" className="gmt-gs-upcard__divider" />

				{ /* The minimum is what drives the wrap: below it the words would
				  * start breaking, so the button leaves the row instead. */ }
				<div className="gmt-gs-upcard__text">
					<p className="gmt-gs-upcard__eyebrow">GoodMeet Pro</p>

					{ /*
					  * Deliberately plain. Every copywriting shape tried here -
					  * "Selling seats, or teaching a course?", "Stop chasing
					  * attendees over email" - read as an advert before it read as
					  * a sentence.
					  *
					  * This makes no argument at all, which puts the whole weight
					  * of the pitch on the list underneath it. Keep that list
					  * specific and ordered by what people actually want, because
					  * the headline no longer does any of that work.
					  */ }
					<h2 className="gmt-gs-upcard__title">{ PRO_CTA.heading }</h2>

					{ /*
					  * One supporting line, four things, no label.
					  *
					  * Set as one run of text with gold points between the items,
					  * not as pills and not as ticked rows. Both of those are
					  * table shapes; a separated run is how a masthead lists what
					  * is inside, which is the register this wants.
					  */ }
					<p className="gmt-gs-upcard__features">
						{ FEATURES.map( ( feature, index ) => (
							<React.Fragment key={ feature }>
								{ /*
								  * The spaces around the point are load-bearing.
								  * Spans set directly against each other give the
								  * browser no place to break, so the whole run
								  * becomes one unbreakable word and overflows its
								  * column instead of wrapping onto a second line.
								  */ }
								{ 0 !== index && (
									<>
										{ ' ' }
										<span aria-hidden="true" className="gmt-gs-upcard__dot">
											&middot;
										</span>
										{ ' ' }
									</>
								) }
								{ /* Each item holds together: a run like this only reads
								  * as a list while every entry stays whole, and
								  * "Meetings inside / courses" broken over two lines
								  * turns it back into a paragraph. */ }
								<span className="gmt-gs-upcard__feature">{ feature }</span>
							</React.Fragment>
						) ) }
					</p>
				</div>

				{ /*
				  * The one action. Flat gold, not a metallic gradient: a solid
				  * block of the accent is more confident than a polished one, and
				  * it is the same gold as the seal at the other end of the band,
				  * so the two ends of the card belong to each other.
				  *
				  * Where it goes depends on where the site stands with Pro - see
				  * goodmeet_pro_cta(). Buying goes to Freemius' own upgrade URL,
				  * which is the checkout inside wp-admin rather than the
				  * marketing site, so nobody is thrown out of the plugin
				  * mid-decision. The other two states are not selling anything:
				  * Pro is already here, and the button switches it on or points
				  * at the licence screen.
				  *
				  * The heading above changes with it, and the feature run
				  * between them does not. In those two states that run stops
				  * being a pitch and becomes what finishing the job gives back.
				  */ }
				<div className="gmt-gs-upcard__action">
					<a
						className="gmt-gs-upcard__btn"
						href={ PRO_CTA.url }
						title={ PRO_CTA.title || undefined }
					>
						{ 'buy' === PRO_CTA.state ? __( 'Upgrade to Pro', 'goodmeet' ) : PRO_CTA.label }
						<ArrowRight className="gmt-gs-upcard__arrow" size={ 16 } strokeWidth={ 2.5 } />
					</a>
				</div>
			</div>
		</aside>
	);
}
