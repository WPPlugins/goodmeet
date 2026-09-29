import React from 'react';

/*
 * Section navigation for Get Started.
 *
 * It lives in the page flow and sticks rather than being pinned inside the
 * hero, so it behaves the way a site's top navigation does: it sits below the
 * banner at rest, then pins under the WordPress admin bar once you scroll,
 * keeping the tab you are in visible and one click from the others.
 *
 * It sits below the banner rather than straddling its bottom edge. Overlapping
 * would put a white pill within about fifty pixels of the blue one, and two
 * centred pills that close together read as a pair of equals - the call to
 * action stops being the end of the hero and becomes the first of two buttons.
 */

export default function TabNav( { tabs, activeTab, onTabChange } ) {
	return (
		<nav className="gmt-gs-nav" aria-label="Get Started sections">
			{ tabs.map( ( tab ) => {
				const Icon = tab.icon;
				const isActive = activeTab === tab.id;

				return (
					<button
						key={ tab.id }
						type="button"
						onClick={ () => onTabChange( tab.id ) }
						aria-current={ isActive ? 'page' : undefined }
						className={ `gmt-gs-nav__btn${ isActive ? ' gmt-gs-nav__btn--active' : '' }` }
					>
						<Icon size={ 15 } />
						{ tab.label }
					</button>
				);
			} ) }
		</nav>
	);
}
