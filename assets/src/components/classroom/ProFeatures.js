import React from 'react';

import MhProBadge from '../common/MhProBadge';
import { useGoodmeetAdmin } from '../../App/GoodmeetAdminContext';
import { BTN, CARD, Icon, SMALL, TEXT, TITLE } from './ui';

const { __ } = wp.i18n;

/*
 * What GoodMeet Pro adds on top of posting to a class.
 *
 * Display only. None of these tiles saves, loads or calls anything; each one
 * opens the upgrade dialog. The features themselves live in GoodMeet Pro.
 */
export default function ProFeatures() {
	const { openProModal } = useGoodmeetAdmin();

	const features = [
		{ icon: 'plus', title: __( 'Create classes', 'goodmeet' ), text: __( 'Make new Google Classroom classes from WordPress.', 'goodmeet' ) },
		{ icon: 'mail', title: __( 'Invite students', 'goodmeet' ), text: __( 'Send Classroom invites by email and see who has joined.', 'goodmeet' ) },
		{ icon: 'cart', title: __( 'Sell seats', 'goodmeet' ), text: __( 'Buyers of a WooCommerce product get the class invite on their own.', 'goodmeet' ) },
		{ icon: 'shield', title: __( 'Class-only access', 'goodmeet' ), text: __( 'Only students on the class list can open the meeting page.', 'goodmeet' ) },
		{ icon: 'key', title: __( 'Sign in with Google', 'goodmeet' ), text: __( 'Students log in with the account they use for Classroom.', 'goodmeet' ) },
		{ icon: 'chart', title: __( 'Attendance reports', 'goodmeet' ), text: __( 'Who joined, when and for how long, per session and per term.', 'goodmeet' ) },
		{ icon: 'layers', title: __( 'Several classes and topics', 'goodmeet' ), text: __( 'Post one meeting to many classes, under a Classroom topic.', 'goodmeet' ) },
		{ icon: 'teacher', title: __( 'Instructor dashboards', 'goodmeet' ), text: __( 'Teachers run their own classes from Tutor LMS, LearnPress, Dokan and more.', 'goodmeet' ) },
	];

	return (
		<section className={ `${ CARD } gmt-flex gmt-flex-col gmt-gap-5` } aria-labelledby="gmt-cr-pro">
			<div className="gmt-flex gmt-flex-wrap gmt-items-end gmt-justify-between gmt-gap-3">
				<div className="gmt-min-w-0 gmt-max-w-[62ch]">
					<h2 id="gmt-cr-pro" className="gmt-m-0 gmt-text-[15px] gmt-font-semibold gmt-leading-6 gmt-tracking-[-0.01em] gmt-text-slate-900">
						{ __( 'Run the whole class with GoodMeet Pro', 'goodmeet' ) }
					</h2>
					<p className={ `${ TEXT } gmt-mt-1` }>
						{ __( 'Students, access, attendance and selling seats, managed from the same place you schedule the meetings.', 'goodmeet' ) }
					</p>
				</div>
				<button type="button" className={ BTN.secondary } onClick={ openProModal }>
					{ __( 'See GoodMeet Pro', 'goodmeet' ) }
				</button>
			</div>

			<ul className="gmt-m-0 gmt-p-0 gmt-list-none gmt-grid gmt-gap-x-8 gmt-gap-y-5 gmt-grid-cols-1 sm:gmt-grid-cols-2 xl:gmt-grid-cols-4">
				{ features.map( ( feature ) => (
					<li key={ feature.title } className="gmt-flex gmt-flex-col gmt-gap-1.5">
						<div className="gmt-flex gmt-items-center gmt-justify-between gmt-gap-2">
							<span className="gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-8 gmt-h-8 gmt-rounded-lg gmt-bg-slate-100 gmt-text-slate-600">
								<Icon name={ feature.icon } />
							</span>
							<MhProBadge onClick={ openProModal } />
						</div>
						<p className={ TITLE }>{ feature.title }</p>
						<p className={ SMALL }>{ feature.text }</p>
					</li>
				) ) }
			</ul>
		</section>
	);
}
