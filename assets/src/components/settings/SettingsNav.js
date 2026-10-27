import React from 'react';
import { Link } from 'react-router-dom';

import { MOTION_COLORS, RING } from '../common/tokens';

const { __ } = wp.i18n;

/*
 * Outline icons for the settings sections (Lucide shapes, 24px grid).
 */
const PATHS = {
	plug: <><path d="M9 2v6M15 2v6" /><path d="M6 8h12v3a6 6 0 0 1-12 0Z" /><path d="M12 17v5" /></>,
	video: <><rect x="2.5" y="6" width="13" height="12" rx="2" /><path d="m15.5 10 6-3.5v11l-6-3.5" /></>,
	shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
	code: <><path d="m16 18 6-6-6-6" /><path d="m8 6-6 6 6 6" /></>,
	layout: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M9 9h12" /></>,
	form: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
	cap: <><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /></>,
	palette: <><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.9 1.4-1.8l-.4-1.1a1.6 1.6 0 0 1 1.5-2.1H17a4 4 0 0 0 4-4c0-5-4-9-9-9Z" /><circle cx="7.5" cy="11.5" r="1" /><circle cx="10" cy="7.5" r="1" /><circle cx="14.5" cy="7.5" r="1" /></>,
};

export function SettingsIcon( { name, size = 18 } ) {
	return (
		<svg width={ size } height={ size } viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
			{ PATHS[ name ] || null }
		</svg>
	);
}

/*
 * The Settings page's section list.
 *
 * A nav of links, not a tablist. Every section has its own address
 * (`#/meetings`, `#/dashboards`), so an item is a place you go and can
 * bookmark, and `aria-current` is what marks the one you are on.
 *
 * Wide screens get a sticky panel with group headings and an icon per
 * section. Under 900px the same list lays itself out as one scrolling row of
 * pills above the content: the groups flatten, because a heading in a
 * horizontal strip is just another pill that does nothing.
 *
 * @param {Object}   props
 * @param {Array}    props.groups  [ { id, label, sections: [ { id, label, icon, keywords } ] } ].
 * @param {string}   props.active  Open section id.
 */
export default function SettingsNav( { groups, active } ) {
	const shown = groups.filter( ( group ) => group.sections.length > 0 );

	return (
		<div className="gmt-flex gmt-flex-col gmt-gap-3 min-[900px]:gmt-p-2 min-[900px]:gmt-rounded-2xl min-[900px]:gmt-bg-white min-[900px]:gmt-shadow-[0_1px_2px_rgba(15,23,42,0.05),inset_0_0_0_1px_#E5E7EB]">
			<nav aria-label={ __( 'Settings sections', 'goodmeet' ) }>
				<div className="gmt-flex gmt-gap-1.5 gmt-overflow-x-auto gmt-pb-1 min-[900px]:gmt-flex-col min-[900px]:gmt-gap-4 min-[900px]:gmt-overflow-visible min-[900px]:gmt-pb-1">
					{ shown.map( ( group, index ) => (
						<div key={ group.id } className="gmt-contents min-[900px]:gmt-block">
							{ /* The first group needs no heading: it is where the list starts. */ }
							{ index > 0 && <p className="gmt-hidden min-[900px]:gmt-block gmt-m-0 gmt-mb-1 gmt-px-2.5 gmt-text-[11px] gmt-font-semibold gmt-uppercase gmt-tracking-[0.08em] gmt-text-slate-400">
								{ group.label }
							</p> }
							<ul className="gmt-contents min-[900px]:gmt-flex min-[900px]:gmt-flex-col min-[900px]:gmt-gap-0.5 gmt-m-0 gmt-p-0 gmt-list-none" aria-label={ group.label }>
								{ group.sections.map( ( section ) => {
									const on = section.id === active;

									return (
										<li key={ section.id } className="gmt-flex-none gmt-m-0">
											<Link
												to={ `/${ section.id }` }
												aria-current={ on ? 'page' : undefined }
												className={
													'gmt-group gmt-flex gmt-items-center gmt-gap-2.5 gmt-h-10 gmt-px-2.5 gmt-whitespace-nowrap gmt-no-underline gmt-rounded-[10px] ' +
													`gmt-text-[13.5px] ${ MOTION_COLORS } ${ RING } ` +
													( on
														? 'gmt-bg-brand gmt-text-white gmt-font-semibold gmt-shadow-[0_6px_14px_-8px_rgba(24,128,56,0.9)] hover:gmt-text-white focus:gmt-text-white'
														: 'gmt-bg-white min-[900px]:gmt-bg-transparent gmt-text-slate-700 gmt-font-medium gmt-shadow-[inset_0_0_0_1px_#E5E7EB] min-[900px]:gmt-shadow-none hover:gmt-bg-slate-100 hover:gmt-text-slate-900 focus:gmt-text-slate-900' )
												}
											>
												<span className={ `gmt-hidden min-[900px]:gmt-inline-flex gmt-items-center gmt-justify-center gmt-w-7 gmt-h-7 gmt-rounded-lg ${ on ? 'gmt-bg-white/20 gmt-text-white' : 'gmt-bg-slate-100 gmt-text-slate-500 group-hover:gmt-text-slate-700' }` }>
													<SettingsIcon name={ section.icon } size={ 16 } />
												</span>
												{ section.label }
												{ section.badge }
											</Link>
										</li>
									);
								} ) }
							</ul>
						</div>
					) ) }
				</div>
			</nav>
		</div>
	);
}
