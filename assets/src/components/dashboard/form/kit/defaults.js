import { langString } from '../../../../Helpers';

const { sprintf, __ } = wp.i18n;

/*
 * The name a new meeting opens with.
 *
 * The field was empty and required, so the shortest possible path through this
 * screen still had a stop in it: land, type something, then create. A default
 * is not a guess about what the meeting is called; it is a working answer so
 * the first press of Create works.
 *
 * "Untitled meeting", not the signed-in user's name. Zoom's own form opens on
 * "<name>'s Zoom Meeting" and this did too for a while, which reads as a
 * decision somebody made - so a meeting nobody bothered to name looks named.
 * Untitled says the opposite, and says it in the one place the person is
 * already looking. It is also the word every editor uses for the same state,
 * so nobody has to learn it.
 *
 * It follows the format toggle: choose Webinar and an untitled meeting becomes
 * an untitled webinar, because the form's own word for the thing changed. It
 * stops following the moment somebody types, which `isDefaultTitle` decides.
 *
 * @param {string} kind 'meeting' or 'webinar'.
 * @return {string} The title to open with.
 */
export function defaultTitle( kind ) {
	const noun = 'webinar' === kind ? langString( 'webinar' ) : langString( 'meeting' );

	/* translators: %s: the word meeting or webinar. */
	return sprintf( __( 'Untitled %s', 'goodmeet' ), String( noun || '' ).toLowerCase() );
}

/*
 * Whether a title is still one this file wrote.
 *
 * Checked against both formats rather than remembered in a ref, because the
 * question "has the person named this yet" has to survive a remount and a
 * platform switch, and a value that can be recomputed should not be stored.
 *
 * @param {string} title The current value.
 * @return {boolean} True while nobody has typed their own.
 */
export function isDefaultTitle( title ) {
	if ( ! title ) {
		return true;
	}

	return title === defaultTitle( 'meeting' ) || title === defaultTitle( 'webinar' );
}
