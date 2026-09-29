/*
 * One place that knows how the meeting platform is identified.
 *
 * GoodMeet ships a single platform, so this file holds one row. It exists as a
 * table rather than as a constant because the shared components ported from
 * MeetingHub take a platform id and look its status key up here; keeping the
 * same shape means those components need no GoodMeet-specific branch.
 */
export const PLATFORM_META = {
	google_meet: { statusKey: 'google_meet' },
};

/*
 * A platform counts as connected only on the literal string 'connected'. The
 * stored value is an empty string on a fresh install and can also hold an error
 * marker, so a truthiness check would report a failed connection as a good one.
 */
export function isPlatformConnected( statuses, platformType ) {
	const meta = PLATFORM_META[ platformType ];

	if ( ! meta || ! statuses ) {
		return false;
	}

	return 'connected' === statuses[ meta.statusKey ];
}
