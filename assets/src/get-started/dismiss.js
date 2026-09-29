/**
 * Remembering that somebody waved something away.
 *
 * One POST to admin-ajax, and the caller has already hidden the thing before
 * this resolves. That order is deliberate: a dismiss that waits for the network
 * before the panel disappears feels broken on a slow connection, and the worst
 * case if the write fails is that the panel is back on the next page load -
 * which is exactly where it would have been anyway.
 *
 * @param {Object} config The page config, for the ajax URL and the nonce.
 * @param {string} target Either 'setup' or 'action'.
 * @param {string} [id]   The suggestion id, when the target is 'action'.
 * @return {Promise<void>} Resolves whether or not the write succeeded.
 */
export function remember( config, target, id ) {
	const url = config.ajaxUrl;
	const nonce = config.dismissNonce;

	if ( ! url || ! nonce ) {
		return Promise.resolve();
	}

	const body = new URLSearchParams();
	body.set( 'action', 'goodmeet_gs_dismiss' );
	body.set( 'nonce', nonce );
	body.set( 'target', target );

	if ( id ) {
		body.set( 'id', id );
	}

	return fetch( url, {
		method: 'POST',
		credentials: 'same-origin',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body: body.toString(),
	} ).then(
		() => undefined,
		() => undefined
	);
}
