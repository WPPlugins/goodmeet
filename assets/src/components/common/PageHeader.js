import React from 'react';
import PropTypes from 'prop-types';

/*
 * The page header every GoodMeet admin screen opens with.
 *
 * All Meetings arrived at this arrangement first and the rest of the plugin was
 * still using a bare `h1`, so the screens did not look like one product: a
 * different type size, no description, and nothing holding the action corner.
 *
 * The description is not decoration. A title names the screen, which the menu
 * row already did on the way in; the line underneath is the only place that
 * says what the screen is for, and it is what a first-run user reads before
 * deciding whether they are in the right place.
 *
 * `children` fills the action corner - the place every wp-admin screen is read
 * last and clicked first. Screens with nothing to put there simply omit it.
 */
export default function PageHeader( { title, description, children } ) {
	return (
		<div className="gmt-page-header">
			<div className="gmt-page-header__bar">
				<div className="gmt-page-header__text">
					<h1 className="gmt-page-header__title">{ title }</h1>

					{ description && (
						<p className="gmt-page-header__desc">{ description }</p>
					) }
				</div>

				{ children && (
					<div className="gmt-page-header__actions">{ children }</div>
				) }
			</div>
		</div>
	);
}

PageHeader.propTypes = {
	title: PropTypes.node.isRequired,
	description: PropTypes.node,
	children: PropTypes.node,
};
