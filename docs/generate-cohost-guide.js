// Generate Co-Host Management user guide DOCX.
// Run: node generate-cohost-guide.js

const fs = require('fs');
const path = require('path');
const {
	Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
	Header, Footer, AlignmentType, LevelFormat, ExternalHyperlink,
	HeadingLevel, BorderStyle, WidthType, ShadingType, PageNumber, PageBreak,
} = require('docx');

// Helpers.
const border = { style: BorderStyle.SINGLE, size: 4, color: 'D1D5DB' };
const borders = { top: border, bottom: border, left: border, right: border };

const p = (text, opts = {}) => new Paragraph({
	spacing: { before: 60, after: 60 },
	children: [new TextRun({ text, ...opts })],
});

const h1 = (text) => new Paragraph({
	heading: HeadingLevel.HEADING_1,
	children: [new TextRun(text)],
});

const h2 = (text) => new Paragraph({
	heading: HeadingLevel.HEADING_2,
	children: [new TextRun(text)],
});

const h3 = (text) => new Paragraph({
	heading: HeadingLevel.HEADING_3,
	children: [new TextRun(text)],
});

const bullet = (text, level = 0) => new Paragraph({
	numbering: { reference: 'bullets', level },
	children: [new TextRun(text)],
});

const ordered = (text, level = 0) => new Paragraph({
	numbering: { reference: 'numbers', level },
	children: [new TextRun(text)],
});

const code = (text) => new Paragraph({
	spacing: { before: 80, after: 80 },
	shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
	border: {
		top: { style: BorderStyle.SINGLE, size: 4, color: 'D1D5DB' },
		bottom: { style: BorderStyle.SINGLE, size: 4, color: 'D1D5DB' },
		left: { style: BorderStyle.SINGLE, size: 4, color: 'D1D5DB' },
		right: { style: BorderStyle.SINGLE, size: 4, color: 'D1D5DB' },
	},
	children: [new TextRun({ text, font: 'Consolas', size: 20 })],
});

const link = (label, url) => new Paragraph({
	spacing: { before: 60, after: 60 },
	children: [new ExternalHyperlink({
		children: [new TextRun({ text: label, style: 'Hyperlink' })],
		link: url,
	})],
});

const headerCell = (text, width) => new TableCell({
	borders,
	width: { size: width, type: WidthType.DXA },
	shading: { fill: '0F766E', type: ShadingType.CLEAR },
	margins: { top: 100, bottom: 100, left: 140, right: 140 },
	children: [new Paragraph({ children: [new TextRun({ text, bold: true, color: 'FFFFFF' })] })],
});

const bodyCell = (text, width, opts = {}) => new TableCell({
	borders,
	width: { size: width, type: WidthType.DXA },
	margins: { top: 80, bottom: 80, left: 140, right: 140 },
	children: [new Paragraph({ children: [new TextRun({ text, ...opts })] })],
});

// Build doc.
const doc = new Document({
	creator: 'GoodMeet',
	title: 'Co-Host Management User Guide',
	styles: {
		default: { document: { run: { font: 'Arial', size: 22 } } },
		paragraphStyles: [
			{
				id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
				run: { size: 36, bold: true, font: 'Arial', color: '0F766E' },
				paragraph: { spacing: { before: 360, after: 200 }, outlineLevel: 0 },
			},
			{
				id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
				run: { size: 28, bold: true, font: 'Arial', color: '1F2937' },
				paragraph: { spacing: { before: 280, after: 140 }, outlineLevel: 1 },
			},
			{
				id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
				run: { size: 24, bold: true, font: 'Arial', color: '374151' },
				paragraph: { spacing: { before: 200, after: 100 }, outlineLevel: 2 },
			},
		],
	},
	numbering: {
		config: [
			{
				reference: 'bullets',
				levels: [
					{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
					  style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
					{ level: 1, format: LevelFormat.BULLET, text: '◦', alignment: AlignmentType.LEFT,
					  style: { paragraph: { indent: { left: 1440, hanging: 360 } } } },
				],
			},
			{
				reference: 'numbers',
				levels: [
					{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT,
					  style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
					{ level: 1, format: LevelFormat.LOWER_LETTER, text: '%2.', alignment: AlignmentType.LEFT,
					  style: { paragraph: { indent: { left: 1440, hanging: 360 } } } },
				],
			},
		],
	},
	sections: [{
		properties: {
			page: {
				size: { width: 12240, height: 15840 },
				margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
			},
		},
		headers: {
			default: new Header({
				children: [new Paragraph({
					alignment: AlignmentType.RIGHT,
					children: [new TextRun({ text: 'GoodMeet — Co-Host Management Guide', size: 18, color: '6B7280' })],
				})],
			}),
		},
		footers: {
			default: new Footer({
				children: [new Paragraph({
					alignment: AlignmentType.CENTER,
					children: [
						new TextRun({ text: 'Page ', size: 18, color: '6B7280' }),
						new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '6B7280' }),
						new TextRun({ text: ' — GoodMeet by Sovlix', size: 18, color: '6B7280' }),
					],
				})],
			}),
		},
		children: [
			// Cover.
			new Paragraph({
				alignment: AlignmentType.CENTER,
				spacing: { before: 2400, after: 200 },
				children: [new TextRun({ text: 'Co-Host Management', size: 56, bold: true, color: '0F766E' })],
			}),
			new Paragraph({
				alignment: AlignmentType.CENTER,
				spacing: { after: 200 },
				children: [new TextRun({ text: 'Setup, Usage & Troubleshooting Guide', size: 32, color: '1F2937' })],
			}),
			new Paragraph({
				alignment: AlignmentType.CENTER,
				spacing: { after: 2400 },
				children: [new TextRun({ text: 'GoodMeet Pro plugin for WordPress', size: 24, color: '6B7280', italics: true })],
			}),
			new Paragraph({ children: [new PageBreak()] }),

			// Overview.
			h1('Overview'),
			p('GoodMeet Pro can automatically add nominated WordPress users or external email addresses as Google Meet co-hosts. Co-hosts join your meeting without waiting in the lobby and can use host-only controls (mute everyone, end meeting, admit attendees, etc.).'),
			p('This guide covers three parts:'),
			ordered('Google Cloud Console setup: enabling the Meet API and adding the required OAuth scopes.'),
			ordered('Plugin setup: connecting Google Meet and configuring Host Settings.'),
			ordered('Daily usage: how to set co-hosts per meeting, expected output, and troubleshooting common issues.'),

			h2('How it works (technical summary)'),
			p('Google Calendar API alone cannot assign co-hosts. The plugin uses two APIs together:'),
			bullet('Google Calendar API — creates the meeting/event and returns the Meet join link (hangoutLink).'),
			bullet('Google Meet REST API v2/v2beta — takes the meeting code from the join link, resolves the meeting space, and POSTs co-host members with role=COHOST.'),
			p('When you save a meeting, GoodMeet Pro listens for the "after meeting created/updated" hook and reconciles the desired co-host list with what Google has on the space (adds new, removes orphans).'),

			h2('Prerequisites'),
			bullet('GoodMeet (free) and GoodMeet Pro plugins installed and active.'),
			bullet('Active GoodMeet Pro license.'),
			bullet('Google Cloud Console project with billing/owner access.'),
			bullet('A paid Google Workspace plan that supports co-hosts (see "Plan Requirements" below).'),

			new Paragraph({ children: [new PageBreak()] }),

			// Plan requirements.
			h1('Google Workspace Plan Requirements'),
			p('Co-host is a paid Google Workspace feature. The plan owning the credential used by the plugin must support it. Free @gmail.com accounts and some entry-level Workspace plans do not.'),

			new Table({
				width: { size: 9360, type: WidthType.DXA },
				columnWidths: [4680, 4680],
				rows: [
					new TableRow({
						tableHeader: true,
						children: [
							headerCell('Google plan', 4680),
							headerCell('Co-host supported?', 4680),
						],
					}),
					...[
						['Business Standard, Business Plus', 'Yes'],
						['Enterprise Standard, Enterprise Plus', 'Yes'],
						['Education Standard, Teaching & Learning Upgrade, Education Plus', 'Yes'],
						['Workspace Individual', 'Yes'],
						['Google One Premium / AI Premium (2TB+)', 'Yes'],
						['Business Starter', 'No'],
						['Enterprise Starter / Enterprise Essentials', 'No'],
						['Education Fundamentals', 'No'],
						['Free @gmail.com (consumer)', 'No'],
					].map(([planName, supported]) => new TableRow({
						children: [
							bodyCell(planName, 4680),
							bodyCell(supported, 4680, { bold: supported === 'Yes', color: supported === 'Yes' ? '047857' : 'B91C1C' }),
						],
					})),
				],
			}),
			p(''),
			p('If your plan is unsupported, visibility control on the single meeting page still works on the WordPress side. The "Check Plan" button in Host Settings tells you whether the connected Google account can use co-host.'),

			new Paragraph({ children: [new PageBreak()] }),

			// Console setup.
			h1('Part 1 — Google Cloud Console Setup'),
			p('You only need to do this once per Google Cloud project. Existing Calendar-only setups need the new Meet API enabled and three new scopes added.'),

			h2('Step 1. Enable the Google Meet REST API'),
			ordered('Open Google Cloud Console: https://console.cloud.google.com/'),
			ordered('Select the same project you use for GoodMeet (top-left selector).'),
			ordered('Go to APIs & Services → Library.'),
			ordered('Search for "Google Meet API" and open the result.'),
			ordered('Click Enable. Wait for confirmation.'),
			p('You should already have "Google Calendar API" enabled from the original setup. If not, enable it the same way.'),

			h2('Step 2. Add OAuth scopes for co-host management'),
			p('GoodMeet now needs three additional scopes on top of the Calendar scopes:'),

			new Table({
				width: { size: 9360, type: WidthType.DXA },
				columnWidths: [5400, 3960],
				rows: [
					new TableRow({
						tableHeader: true,
						children: [
							headerCell('Scope URL', 5400),
							headerCell('Purpose', 3960),
						],
					}),
					...[
						['https://www.googleapis.com/auth/calendar', 'Calendar (existing)'],
						['https://www.googleapis.com/auth/calendar.events', 'Calendar events (existing)'],
						['https://www.googleapis.com/auth/meetings.space.settings', 'Add / remove co-host members'],
						['https://www.googleapis.com/auth/meetings.space.created', 'Read meeting spaces created by app'],
						['https://www.googleapis.com/auth/meetings.space.readonly', 'List members on a space'],
					].map(([scope, purpose]) => new TableRow({
						children: [
							bodyCell(scope, 5400, { font: 'Consolas', size: 18 }),
							bodyCell(purpose, 3960),
						],
					})),
				],
			}),
			p(''),
			ordered('In Cloud Console, go to APIs & Services → OAuth consent screen.'),
			ordered('Click Edit App (or pick your project’s consent screen).'),
			ordered('Continue to the Scopes step (Step 2 in the wizard).'),
			ordered('Click "Add or Remove Scopes".'),
			ordered('In the scope picker, use the filter to search each of the three new scopes above and check them.'),
			ordered('Click Update, then Save and Continue through the remaining steps.'),

			h2('Step 3. Verification & test users'),
			p('The Meet co-host scopes are classified as Sensitive / Restricted by Google. There are two cases:'),
			h3('A. Testing mode (recommended while developing)'),
			bullet('Keep the OAuth consent screen in Testing publishing status.'),
			bullet('Add the email address that will connect Google Meet (and any teammates) to the Test users list.'),
			bullet('Up to 100 test users allowed without verification. Token expires every 7 days in Testing mode — reconnect to refresh.'),

			h3('B. Production (Published)'),
			bullet('Click Publish App on the consent screen.'),
			bullet('Google requires an OAuth app verification (security review, branding info, privacy policy URL, demo video).'),
			bullet('Verification can take days to weeks. Plan ahead.'),
			bullet('Until verified, users see an "unverified app" warning.'),

			h2('Step 4. Confirm OAuth client credentials'),
			p('You should already have an OAuth Client ID configured for the Calendar setup. No changes needed unless you regenerate it.'),
			ordered('APIs & Services → Credentials → OAuth 2.0 Client IDs → your client.'),
			ordered('Authorized redirect URI must match the value in GoodMeet Connect tab (something like https://yoursite.com/wp-admin/admin.php?page=goodmeet-settings&platform=google-meet).'),
			ordered('Download the JSON if you do not already have it. This is uploaded in the plugin Connect tab.'),

			new Paragraph({ children: [new PageBreak()] }),

			// Plugin setup.
			h1('Part 2 — Plugin Setup'),

			h2('Step 1. Update plugins'),
			p('Make sure both plugins are up to date so the co-host feature is present:'),
			bullet('GoodMeet (free)'),
			bullet('GoodMeet Pro'),
			p('Activate both. WordPress Admin → Plugins → verify Pro license is active under "GoodMeet Pro" Freemius settings.'),

			h2('Step 2. Reconnect Google Meet (one-time)'),
			p('Because the new scopes require explicit consent, you must reconnect the Google Meet integration once after upgrading.'),
			ordered('Go to WordPress Admin → GoodMeet → Settings.'),
			ordered('Open the Connect tab.'),
			ordered('Click Reset Credential to clear the existing token.'),
			ordered('Re-upload your Google credentials JSON file (the same one as before is fine).'),
			ordered('Click the consent URL to authorize the app.'),
			ordered('On Google’s consent screen you should now see the new permissions: "View, create, and edit Google Meet meetings on your behalf" and similar Meet-related items.'),
			ordered('Approve. You will be redirected back to the plugin.'),
			p('If the Google consent screen does not show the new Meet permissions, the scope changes in Cloud Console have not propagated yet — wait 5–10 minutes and retry.'),

			h2('Step 3. Open the Host Settings tab'),
			p('GoodMeet → Settings → Host Settings (4th tab, next to Shortcodes).'),
			p('You will see:'),
			bullet('A yellow plan-support notice and a "Check Plan" button.'),
			bullet('A Visibility section (Meeting Visibility + Visibility Roles).'),
			bullet('A Default Co-Hosts section with two fields: Default Co-Host Users (WP) and Default Co-Host Emails.'),

			h2('Step 4. Verify plan support'),
			ordered('Click the Check Plan button.'),
			ordered('Wait a few seconds.'),
			ordered('You will see one of:'),
			bullet('Green check: "Co-host management supported on this account." — you are good to go.', 1),
			bullet('Red warning: "Co-host management not supported on this Google account." — see Troubleshooting section.', 1),
			bullet('Red warning: "Reconnect Google Meet to grant the new permission scope" — redo Step 2 above.', 1),

			h2('Step 5. Configure global default co-hosts'),
			p('These users / emails are added as Google Meet co-host on every meeting (when the meeting’s Co-Host Mode is "Inherit" or "Custom + Global defaults").'),
			h3('Default Co-Host Users (WP)'),
			bullet('Click the dropdown.'),
			bullet('Select one or more existing WordPress users.'),
			bullet('Each selected user’s account email (wp_users.user_email) is used as the Google Meet co-host email.'),
			h3('Default Co-Host Emails'),
			bullet('Type an email, press Enter.'),
			bullet('Each tag is validated as a real email before being added.'),
			bullet('Useful for external collaborators who do not have a WP account.'),
			h3('Save'),
			p('Click Save Changes. The settings persist in the goodmeet_access_control_settings option.'),

			new Paragraph({ children: [new PageBreak()] }),

			// Per-meeting usage.
			h1('Part 3 — Per-Meeting Usage'),

			h2('Creating a new meeting'),
			ordered('WordPress Admin → GoodMeet → Create Meeting.'),
			ordered('Fill in title, date/time, duration, etc. as usual.'),
			ordered('Scroll down to find the Co-Host Mode field (just below Password).'),
			ordered('Pick a mode (see below for what each does).'),
			ordered('If you picked Custom + Global defaults or Custom only, the Select2 fields appear:'),
			bullet('Co-Host Users (WP) — pick extra WP users.', 1),
			bullet('Co-Host Emails — add extra emails (any Google account).', 1),
			ordered('Click Create Meeting. The Google Calendar event is created first, then co-hosts are reconciled against the Meet space.'),

			h2('Editing an existing meeting'),
			p('Same fields appear on the Edit Meeting page. Changing the co-host lists triggers reconcile: new emails are added; removed emails are deleted from the space.'),

			h2('Co-Host Mode options'),

			new Table({
				width: { size: 9360, type: WidthType.DXA },
				columnWidths: [2700, 6660],
				rows: [
					new TableRow({
						tableHeader: true,
						children: [
							headerCell('Mode', 2700),
							headerCell('Behavior', 6660),
						],
					}),
					new TableRow({
						children: [
							bodyCell('Inherit', 2700, { bold: true }),
							bodyCell('Only the global defaults from Host Settings are used. No extra co-hosts for this meeting.', 6660),
						],
					}),
					new TableRow({
						children: [
							bodyCell('Custom + Global defaults', 2700, { bold: true }),
							bodyCell('Global defaults are auto-loaded into the Custom Select2 fields. You can add more users / emails on top. Deduped on save.', 6660),
						],
					}),
					new TableRow({
						children: [
							bodyCell('Custom only', 2700, { bold: true }),
							bodyCell('Globals are removed from the Custom fields. Only the users / emails you explicitly choose here become co-hosts.', 6660),
						],
					}),
				],
			}),
			p(''),

			h2('Expected output'),
			h3('When everything works'),
			bullet('Meeting saves successfully — toast: "Meeting Created Successfully".'),
			bullet('All resolved co-host emails receive a Google Calendar invitation (existing behavior — they’re also added as event attendees if your config does so).'),
			bullet('When a co-host opens the join link, they bypass the "Please wait until a meeting host brings you into the call" lobby and join immediately.'),
			bullet('Co-hosts have host-only controls: mute all, end-for-all, admit/deny, recording (where licensed).'),

			h3('On the Google side'),
			bullet('You can verify the co-host list by opening the event in Google Calendar → Video call options (gear icon) → Host management → Co-hosts.'),
			bullet('Or via Meet REST API: GET https://meet.googleapis.com/v2beta/spaces/{name}/members — each entry has role: "COHOST".'),

			h3('Caps & limits'),
			bullet('Up to 25 co-hosts per meeting (Google limit).'),
			bullet('If you nominate more than 25, the first 25 are added and the rest are listed in the reconcile summary under "skipped_over_cap".'),
			bullet('Calendar event organizer (the connected Google account) is always implicit host; you do not need to add them as co-host.'),

			new Paragraph({ children: [new PageBreak()] }),

			// Troubleshooting.
			h1('Part 4 — Troubleshooting'),

			h2('"Co-host management not supported on this Google account"'),
			p('Cause: the connected Google account is not on a paid plan that includes co-host.'),
			bullet('Confirm plan: Google Workspace Admin Console → Billing → Subscriptions.'),
			bullet('Switch to a supported plan (see plan table above), or have someone with a supported plan create the OAuth client.'),
			bullet('Click Check Plan again after upgrading.'),

			h2('"Reconnect Google Meet to grant the new permission scope"'),
			p('Cause: the OAuth token was issued before the new scopes were added.'),
			ordered('Confirm the three new scopes are added in Cloud Console (Part 1, Step 2).'),
			ordered('In the plugin Connect tab, click Reset Credential.'),
			ordered('Re-upload the credentials JSON and re-authorize.'),

			h2('Consent screen does not show new Meet permissions'),
			bullet('Verify "Google Meet API" is enabled in APIs & Services → Library.'),
			bullet('Verify the three new scopes are listed under OAuth consent screen → Scopes.'),
			bullet('Wait 5–10 minutes after saving scope changes for propagation.'),
			bullet('Hard-refresh the consent screen URL or open it in a private window.'),

			h2('Co-host joins, still sees lobby'),
			bullet('Confirm the email matches exactly (case-insensitive). Typo = different identity.'),
			bullet('Co-host must sign in to the Google account whose email was added.'),
			bullet('Check that the meeting space has the member: GET /v2beta/spaces/{name}/members.'),
			bullet('Some Workspace policies override co-host (admin Org-level restrictions). Check Admin Console → Apps → Google Meet settings.'),

			h2('Meeting created but co-hosts not added'),
			bullet('Open wp-content/debug.log. Look for lines starting with [goodmeet] co-host reconcile errors.'),
			bullet('Common causes: invalid email, expired token (reconnect), Google API rate limit (retry).'),
			bullet('In Host Settings, click Check Plan to confirm the account still supports co-host.'),

			h2('"unverified app" warning during consent'),
			bullet('Expected behavior while the OAuth consent screen is in Testing mode.'),
			bullet('Add the connecting user’s email under OAuth consent screen → Test users.'),
			bullet('For production, submit the app for Google verification (Sensitive/Restricted scope review).'),

			h2('Test user token keeps expiring'),
			bullet('Testing-mode tokens expire every 7 days. This is a Google policy.'),
			bullet('To get a long-lived token, publish the app and complete verification.'),

			new Paragraph({ children: [new PageBreak()] }),

			// Reference.
			h1('Appendix — Quick Reference'),

			h2('REST endpoints exposed by the plugin'),
			new Table({
				width: { size: 9360, type: WidthType.DXA },
				columnWidths: [1500, 5400, 2460],
				rows: [
					new TableRow({
						tableHeader: true,
						children: [
							headerCell('Method', 1500),
							headerCell('Path', 5400),
							headerCell('Permission', 2460),
						],
					}),
					...[
						['GET / POST', '/goodmeet/v2/settings/access_control', 'manage_options'],
						['GET', '/goodmeet/v2/settings/roles', 'edit_posts'],
						['GET', '/goodmeet/v2/settings/users', 'edit_posts'],
						['GET', '/goodmeet/v2/settings/global_cohost_defaults', 'edit_posts'],
						['POST', '/goodmeet/v2/google/edition-check', 'manage_options'],
					].map(([method, path, perm]) => new TableRow({
						children: [
							bodyCell(method, 1500),
							bodyCell(path, 5400, { font: 'Consolas', size: 18 }),
							bodyCell(perm, 2460, { font: 'Consolas', size: 18 }),
						],
					})),
				],
			}),
			p(''),

			h2('WordPress hooks exposed'),
			code('do_action( \'goodmeet_after_meeting_created\', $meeting_id, $google_event_response, $meeting_settings );'),
			code('do_action( \'goodmeet_after_meeting_updated\', $meeting_id, $google_event_response, $meeting_settings );'),
			p('Developers can hook these to extend co-host logic or add custom reconciliation rules.'),

			h2('Useful Google links'),
			link('Google Cloud Console', 'https://console.cloud.google.com/'),
			link('Google Meet REST API overview', 'https://developers.google.com/workspace/meet/api/guides/overview'),
			link('Configure meeting spaces and members', 'https://developers.google.com/workspace/meet/api/guides/meeting-spaces-configuration'),
			link('Premium Meet features (plan matrix)', 'https://support.google.com/meet/answer/10459644?hl=en'),
			link('Add co-hosts in Google Meet (manual UI reference)', 'https://support.google.com/meet/answer/10885841'),

			h2('Support'),
			p('For plugin support, contact: https://sovlix.com/'),
			p('For Google API issues (scopes, verification, plan support), contact your Google Workspace admin or Google Cloud support.'),
		],
	}],
});

const out = path.join(__dirname, 'Co-Host-Management-Guide.docx');
Packer.toBuffer(doc).then((buffer) => {
	fs.writeFileSync(out, buffer);
	console.log('Wrote:', out);
});
