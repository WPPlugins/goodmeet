import React from 'react';
import '../../scss/common/_spinner.scss';

const { __ } = wp.i18n;

/*
 * The wait, said as well as drawn.
 *
 * The mark itself was fine: 38px, #555 on the admin ground, measured 6.96:1.
 * What it had was no name. Every screen that loads through this component
 * replaces its whole table or form with it, so a screen reader was handed a
 * region that had just emptied and nothing at all to explain why - silence, and
 * then content appearing some seconds later with no announcement either.
 *
 * `role="status"` is the polite one on purpose. It waits for a gap rather than
 * interrupting, which is right for "this is coming" and wrong for an error.
 *
 * The svg is marked decorative because the label now carries the meaning; left
 * exposed it would be a second, wordless thing in the same region.
 *
 * The outer `stroke="#fff"` below does nothing and is left alone: the strokes
 * that draw are on the inner group at #555, which overrides it. Removing it is
 * a change to every screen in the plugin for no visible gain.
 */
const Spinner = () => {
	return (
		<div className="goodmeet-spinner" role="status" aria-label={ __( 'Loading', 'goodmeet' ) }>
			<svg width="38" height="38" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg" stroke="#fff" aria-hidden="true" focusable="false">
				<g fill="none" fillRule="evenodd">
					<g stroke="#555" transform="translate(1 1)" strokeWidth="2">
						<circle strokeOpacity=".5" cx="18" cy="18" r="18" />
						<path d="M36 18c0-9.94-8.06-18-18-18">
							<animateTransform
								attributeName="transform"
								type="rotate"
								from="0 18 18"
								to="360 18 18"
								dur="1s"
								repeatCount="indefinite"
							/>
						</path>
					</g>
				</g>
			</svg>
		</div>
	);
};

export default Spinner;
