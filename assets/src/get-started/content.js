/*
 * Everything the Get Started page says, in one place.
 *
 * Written for GoodMeet rather than carried over from MeetingHub, whose copy
 * talks about five platforms. Two rules for what is here:
 *
 *   Every Free / Pro row matches a gate in the code. A row marked Pro is a
 *   control that shows the Pro lock in GoodMeet's admin today; a row marked
 *   Free is something the free plugin does without it. If a gate moves, the
 *   row has to move with it.
 *
 *   No claims the code cannot back. MeetingHub's FAQ answers pricing tiers and
 *   a refund window. Those are policies, not features, and they are not
 *   written down anywhere in this plugin, so they are not answered here.
 */

const { __ } = wp.i18n;

const CONFIG = ( typeof window !== 'undefined' && window.goodmeetGetStartedConfig ) || {};

const ADMIN = CONFIG.adminUrl || 'admin.php';

export const LINKS = {
	createMeeting: CONFIG.createMeetingUrl || `${ ADMIN }?page=goodmeet#/meeting/create`,
	meetings: CONFIG.meetingsUrl || `${ ADMIN }?page=goodmeet`,
	settings: CONFIG.settingsUrl || `${ ADMIN }?page=goodmeet-settings`,
	integrations: CONFIG.integrationsUrl || `${ ADMIN }?page=goodmeet-integrations`,
	upgrade: CONFIG.upgradeUrl || 'https://sovlix.com/goodmeet-pricing/',

	orbit: CONFIG.orbitUrl || '',

	docs: CONFIG.docsUrl || 'https://sovlix.com/docs/',
	tutorials: CONFIG.tutorialUrl || 'https://www.youtube.com/@Sovlix/',
	community: CONFIG.communityUrl || 'https://www.facebook.com/groups/sovlixcommunity',
	support: CONFIG.supportUrl || 'https://sovlix.com/support/',
};

export const PRO_CTA = CONFIG.proCta || {
	state: 'buy',
	heading: __( 'Unlock every feature', 'goodmeet' ),
	label: __( 'Upgrade', 'goodmeet' ),
	title: '',
	url: LINKS.upgrade,
};

export const PLAN_COMPARISON = [
	{
		group: __( 'Meetings', 'goodmeet' ),
		rows: [
			{ label: __( 'Unlimited Google Meet meetings', 'goodmeet' ), free: true, pro: true },
			{ label: __( 'Meet link and Google Calendar event made for you', 'goodmeet' ), free: true, pro: true },
			{ label: __( 'Meeting thumbnail and description', 'goodmeet' ), free: true, pro: true },
			{ label: __( 'Times shown in each visitor\'s timezone', 'goodmeet' ), free: true, pro: true },
			{ label: __( 'Recurring meetings', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'Registration before the link is shown', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'Meeting password', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'Google Meet co-hosts', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'Reminder, status and calendar visibility defaults', 'goodmeet' ), free: false, pro: true },
		],
	},
	{
		group: __( 'Putting meetings on your site', 'goodmeet' ),
		rows: [
			{ label: __( 'Block editor block', 'goodmeet' ), free: true, pro: true },
			{ label: __( 'Elementor widget', 'goodmeet' ), free: true, pro: true },
			{ label: __( 'Shortcode for a single meeting', 'goodmeet' ), free: true, pro: true },
			{ label: __( 'Shortcode for the meeting list', 'goodmeet' ), free: true, pro: true },
			{ label: __( 'Classic Editor button', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'Page access by login or role', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'Add to Google Calendar button', 'goodmeet' ), free: false, pro: true },
		],
	},
	{
		group: __( 'Members, vendors and selling', 'goodmeet' ),
		rows: [
			{ label: __( 'Members create meetings from the front end', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'Dokan, WCFM and MultiVendorX vendors', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'Sell meetings with WooCommerce', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'Meetings from WooCommerce Bookings', 'goodmeet' ), free: false, pro: true },
		],
	},
	{
		group: __( 'Courses', 'goodmeet' ),
		rows: [
			{ label: __( 'Tutor LMS', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'LearnPress', 'goodmeet' ), free: false, pro: true },
			{ label: __( 'Academy LMS', 'goodmeet' ), free: false, pro: true },
		],
	},
];

export const FAQS = [
	{
		q: __( 'Do I need a paid Google account?', 'goodmeet' ),
		a: __( 'No. Any Google account can create meetings through GoodMeet. Adding co-hosts is the exception: Google only allows it on paid Workspace plans such as Business Standard, and the Host Settings tab can check your account for you.', 'goodmeet' ),
	},
	{
		q: __( 'Where does the meeting actually happen?', 'goodmeet' ),
		a: __( 'On Google Meet. GoodMeet creates the meeting and its calendar event through Google\'s API and shows the join link on your site, so the call itself never runs through your hosting.', 'goodmeet' ),
	},
	{
		q: __( 'What do I need to connect?', 'goodmeet' ),
		a: __( 'An OAuth client from Google Cloud with the Calendar API turned on. You download its JSON file, drop it on the Connect tab, and approve access on Google. The Connect tab walks through each step.', 'goodmeet' ),
	},
	{
		q: __( 'How do I put a meeting on a page?', 'goodmeet' ),
		a: __( 'With the GoodMeet block, the Elementor widget, or a shortcode, all in the free plugin. Pro adds a button to the Classic Editor.', 'goodmeet' ),
	},
	{
		q: __( 'Can I show a list of meetings?', 'goodmeet' ),
		a: __( 'Yes. Paste the meeting list shortcode from the Shortcodes tab into any page or post.', 'goodmeet' ),
	},
	{
		q: __( 'Does it support recurring meetings?', 'goodmeet' ),
		a: __( 'Recurring meetings are a Pro feature. The free plugin creates as many one-off meetings as you like.', 'goodmeet' ),
	},
	{
		q: __( 'Can I sell meetings?', 'goodmeet' ),
		a: __( 'With Pro. Sell a meeting as a WooCommerce product, or let WooCommerce Bookings create one when a booking is made.', 'goodmeet' ),
	},
	{
		q: __( 'Does it work with my course plugin?', 'goodmeet' ),
		a: __( 'Pro connects to Tutor LMS, LearnPress and Academy LMS, so instructors can attach live classes to their courses.', 'goodmeet' ),
	},
	{
		q: __( 'What happens when I delete a meeting?', 'goodmeet' ),
		a: __( 'It is removed from WordPress and its Google Calendar event is deleted too, so guests can no longer join. This cannot be undone.', 'goodmeet' ),
	},
];

export const HELP_CHANNELS = [
	{
		id: 'docs',
		title: __( 'Documentation', 'goodmeet' ),
		desc: __( 'Guides for every setting, with screenshots.', 'goodmeet' ),
		action: __( 'Browse the guides', 'goodmeet' ),
		href: LINKS.docs,
	},
	{
		id: 'video',
		title: __( 'Video tutorials', 'goodmeet' ),
		desc: __( 'Watch the setup from start to finish.', 'goodmeet' ),
		action: __( 'Watch the series', 'goodmeet' ),
		href: LINKS.tutorials,
	},
	{
		id: 'community',
		title: __( 'Community', 'goodmeet' ),
		desc: __( 'Ask other users and share what works.', 'goodmeet' ),
		action: __( 'Join the group', 'goodmeet' ),
		href: LINKS.community,
	},
	{
		id: 'support',
		title: __( 'Support', 'goodmeet' ),
		desc: __( 'Message us and a real person replies.', 'goodmeet' ),
		action: __( 'Message the team', 'goodmeet' ),
		href: LINKS.support,
	},
];

export const SETUP_STEPS = [
	{
		id: 'connect',
		step: '1',
		title: __( 'Connect Google', 'goodmeet' ),
		desc: __( 'Upload your Google Cloud JSON file and approve access.', 'goodmeet' ),
		action: __( 'Open Settings', 'goodmeet' ),
		href: LINKS.settings,
		done: ( state ) => Boolean( state.hasConnection ),
		report: () => __( 'Google Meet is connected.', 'goodmeet' ),
	},
	{
		id: 'create',
		step: '2',
		title: __( 'Create a meeting', 'goodmeet' ),
		desc: __( 'Give it a name and a time.', 'goodmeet' ),
		action: __( 'New meeting', 'goodmeet' ),
		href: LINKS.createMeeting,
		done: ( state ) => Boolean( state.hasMeetings ),
		report: ( state ) =>
			1 === state.meetingCount
				? __( 'One meeting created.', 'goodmeet' )
				: wp.i18n.sprintf(
					/* translators: %d: number of meetings. */
					__( '%d meetings created.', 'goodmeet' ),
					state.meetingCount
				),
	},
	{
		id: 'publish',
		step: '3',
		title: __( 'Add it to a page', 'goodmeet' ),
		desc: __( 'Use the GoodMeet block, the Elementor widget or a shortcode.', 'goodmeet' ),
		action: __( 'Open your meetings', 'goodmeet' ),
		href: LINKS.meetings,
		done: ( state ) => Boolean( state.hasEmbed ),
		report: () => __( 'It is live on your site.', 'goodmeet' ),
	},
];

export const BUILD_RECIPES = [
	{
		id: 'webinar',
		eyebrow: __( 'For launches', 'goodmeet' ),
		title: __( 'A session anyone can join', 'goodmeet' ),
		desc: __( 'One page, one meeting, a countdown while people wait and a join button when it opens.', 'goodmeet' ),
		plan: 'Free',
		steps: [
			__( 'Create the meeting and give it a start time.', 'goodmeet' ),
			__( 'Add the GoodMeet block to a page, or paste its shortcode.', 'goodmeet' ),
			__( 'Publish. The page counts down, then shows the join button.', 'goodmeet' ),
		],
		code: '[goodmeet-google-meeting id="12"]',
		codeNote: __( 'Swap 12 for your meeting\'s id. Copy shortcode on All Meetings fills it in for you.', 'goodmeet' ),
	},
	{
		id: 'members',
		eyebrow: __( 'For members', 'goodmeet' ),
		title: __( 'A meeting only your people can open', 'goodmeet' ),
		desc: __( 'The same page for everybody, but only signed-in members, or the roles you choose, can open the meeting.', 'goodmeet' ),
		plan: 'Pro',
		steps: [
			__( 'Create the meeting and open Access and controls.', 'goodmeet' ),
			__( 'Set Page access to Logged in, or By role and pick the roles.', 'goodmeet' ),
			__( 'Put it on any page. Nobody else can open it.', 'goodmeet' ),
		],
		code: '',
		codeNote: '',
	},
	{
		id: 'paid',
		eyebrow: __( 'For paid sessions', 'goodmeet' ),
		title: __( 'A meeting people pay for', 'goodmeet' ),
		desc: __( 'Sell a seat like any other product, or take a booking. The meeting is ready once the order goes through.', 'goodmeet' ),
		plan: 'Pro',
		steps: [
			__( 'Turn on WooCommerce or WooCommerce Bookings under Integrations.', 'goodmeet' ),
			__( 'Link a meeting to a product, or let a booking create one.', 'goodmeet' ),
			__( 'Buyers get the joining details with their order.', 'goodmeet' ),
		],
		code: '',
		codeNote: '',
	},
	{
		id: 'class',
		eyebrow: __( 'For courses', 'goodmeet' ),
		title: __( 'A live class inside a course', 'goodmeet' ),
		desc: __( 'Students join from the course they are already in, and instructors schedule their own sessions.', 'goodmeet' ),
		plan: 'Pro',
		steps: [
			__( 'Turn on Tutor LMS, LearnPress or Academy LMS under Integrations.', 'goodmeet' ),
			__( 'Attach a meeting to a course or lesson.', 'goodmeet' ),
			__( 'Make it recurring if the class meets every week.', 'goodmeet' ),
		],
		code: '',
		codeNote: '',
	},
];
