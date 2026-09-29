import React from 'react';
import { ToastContainer, Slide } from 'react-toastify';

import 'react-toastify/dist/ReactToastify.css';
import './toast.css';

/*
 * Our own marks, not toastify library ones.
 *
 * Its defaults are a solid disc with the glyph knocked out of it, which paints
 * over the chip behind it and lands a circle in a plugin whose every other
 * status mark is a rounded square. These are stroked at 2.4, the weight the
 * wizard rail and the platform chips already draw at.
 */
const mark = ( body ) => (
	<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">
		{ body }
	</svg>
);

const TONE = {
	/*
	 * The tick is the only mark that draws itself, because it is the only one
	 * that reports something going right. A failure should be read, not
	 * performed.
	 */
	success: mark( <path className="gmt-toast-draw" d="M20 6 9 17l-5-5" /> ),
	error: mark(
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="M12 7v6" />
			<path d="M12 17h.01" />
		</>
	),
	warning: mark(
		<>
			<path d="M12 9v4" />
			<path d="M12 17h.01" />
			<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
		</>
	),
	info: mark(
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="M12 16v-5" />
			<path d="M12 8h.01" />
		</>
	),
};

/*
 * One toaster, in one place.
 *
 * There were six ToastContainers - Dashboard, Platform Settings, Integrations,
 * Frontend Meetings, Vendor Settings and Zoom Users - and five of them carried
 * the same eleven props copied line for line. The sixth had quietly drifted to
 * a 2.4 second timeout with the progress bar off, so the same message lived a
 * different length of time depending on which screen raised it.
 *
 * `gmt-tw` on the container is load bearing. Toasts render in their own portal
 * at the end of the body, outside every `.gmt-tw` wrapper on the page, and
 * this build compiles utilities as `.gmt-tw .gmt-<utility>` - so without the
 * class on the container itself, not one Tailwind class inside a toast would
 * apply. The look is in toast.css rather than in utilities for the same reason
 * the wizard's own resets are: the parts that need styling are toastify's, and
 * a component cannot put a class on markup it does not render.
 *
 * Slide rather than the default Bounce. A toast that arrives with a bounce is
 * asking to be watched; this one only has to be noticed.
 *
 * The progress bar is on, and that is deliberate twice over. This library
 * closes a toast when that bar's animation ends, so it is the mechanism as well
 * as the indicator - hide it and nothing ever dismisses, which is a bug this
 * component has already shipped once. Left visible it also answers the question
 * the card raises: yes, this goes away on its own, and here is how much of it
 * is left. `toast.css` draws it as a 2px rule in the tone's own colour.
 *
 * `pauseOnFocusLoss` is off for the same reason. It sounds considerate and it
 * means a toast raised while the tab is in the background is still sitting
 * there when somebody comes back to a job they finished ten minutes ago.
 * `pauseOnHover` stays: reaching for a toast should not cost you the chance to
 * read it.
 */
export default function MhubToaster() {
	return (
		<ToastContainer
			className="gmt-tw gmt-toaster"
			position="top-right"
			autoClose={ 3000 }
			transition={ Slide }
			newestOnTop
			closeOnClick
			pauseOnHover
			pauseOnFocusLoss={ false }
			draggable
			rtl={ false }
			theme="light"
			icon={ ( { type } ) => TONE[ type ] || TONE.info }
		/>
	);
}
