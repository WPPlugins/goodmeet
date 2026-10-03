import { langString } from '../../../../Helpers';

/*
 * The platform's words, turned into the reader's.
 *
 * Every failure on this screen used to be printed exactly as the API wrote it.
 * "Invalid access token." is a true sentence and a useless one: it names an
 * internal object, gives no cause, and offers nothing to do. The person reading
 * it did not lose a token. Their connection stopped working, and they need to
 * reconnect it.
 *
 * So each message this plugin can actually receive is matched to three things:
 * what happened, what to do, and where to go. Anything unmatched falls through
 * to a generic pair, with the platform's own sentence kept underneath - support
 * still needs it, and hiding it would trade one person's confusion for another's.
 *
 * Matching is on a lowercased substring rather than equality, because the
 * platforms decorate these strings differently between endpoints and versions:
 * Zoom returns both "Invalid access token." and "Invalid access token, does not
 * contain scopes:...". Both mean reconnect.
 */

const MATCHERS = [
	/*
	 * No working authorization at all, such as Google's "Your app is not
	 * authorized". Fixed by connecting the account in Settings.
	 */
	{
		test: /app is not authori[sz]ed|authorize from|unauthenticated|unauthorized_client|invalid_grant|invalid_client|invalid authentication credentials|login required/,
		key: 'auth',
	},
	{
		test: /invalid access token|access token is expired|token has expired|expired access token/,
		key: 'token',
	},
	{
		test: /no privilege|not have permission|forbidden|insufficient/,
		key: 'privilege',
	},
	{
		test: /rate limit|too many requests/,
		key: 'rate',
	},
	{
		test: /network|timed out|timeout|could not resolve|connection/,
		key: 'network',
	},
];

/**
 * Turn a platform's error string into something a person can act on.
 *
 * @param {string} raw          The message the API returned.
 * @param {Object} platform     `{ label, settingsUrl }` for the "go here" link.
 * @param {string} [mode]       'create' or 'edit'. Only the generic title reads
 *                              differently between them: nothing was created on
 *                              one screen, nothing was saved on the other, and
 *                              telling somebody their meeting was not created
 *                              while they are editing one that plainly exists is
 *                              the kind of sentence that makes people doubt the
 *                              rest of the message.
 * @return {Object} `{ title, body, action, detail }` for `Notice`.
 */
export default function apiError( raw, platform = {}, mode = 'create' ) {
	const text = String( raw || '' ).toLowerCase();
	const name = platform.label || langString( 'the_platform' );

	const found = MATCHERS.find( ( matcher ) => matcher.test.test( text ) );
	const key = found ? found.key : 'generic';

	/*
	 * `sprintf` rather than concatenation, so a translator can move the
	 * platform's name to wherever their language needs it.
	 */
	const { sprintf } = wp.i18n;

	const copy = {
		auth: {
			title: sprintf( langString( 'err_auth_title' ), name ),
			body: langString( 'err_auth_body' ),
			linked: true,
			connect: true,
		},
		token: {
			title: sprintf( langString( 'err_token_title' ), name ),
			body: langString( 'err_token_body' ),
			linked: true,
		},
		privilege: {
			title: sprintf( langString( 'err_privilege_title' ), name ),
			body: langString( 'err_privilege_body' ),
			linked: true,
		},
		rate: {
			title: sprintf( langString( 'err_rate_title' ), name ),
			body: langString( 'err_rate_body' ),
			linked: false,
		},
		network: {
			title: langString( 'err_network_title' ),
			body: langString( 'err_network_body' ),
			linked: false,
		},
		generic: {
			title: 'edit' === mode ? langString( 'err_generic_title_edit' ) : langString( 'err_generic_title' ),
			body: sprintf( langString( 'err_generic_body' ), name ),
			linked: false,
		},
	}[ key ];

	return {
		title: copy.title,
		body: copy.body,
		action: copy.linked && platform.settingsUrl
			? { label: sprintf( langString( copy.connect ? 'err_connect' : 'err_reconnect' ), name ), href: platform.settingsUrl }
			: null,
		/*
		 * The platform's own sentence, always. The generic pair says only that
		 * something was refused; without this line the real reason ("Your app
		 * is not authorized", a bad date, a quota) was hidden from the reader.
		 */
		detail: String( raw || '' ),
	};
}
