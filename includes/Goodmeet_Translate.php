<?php
/**
 * Handles translatable strings for goodmeet.
 *
 * This class provides an array of commonly used time-related terms
 * that can be translated into different languages using WordPress internationalization functions.
 *
 * @since 1.20.4
 * @package SOVLIX\GOODMEET
 */

namespace SOVLIX\GOODMEET;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Goodmeet_Translate' ) ) {
	/**
	 * Provides translatable strings for time-related terms.
	 *
	 * @since 1.2.0
	 */
	class Goodmeet_Translate {

		/**
		 * Retrieves an array of translatable time-related terms.
		 *
		 * @since 1.2.0
		 * @return array List of translatable strings.
		 */
		public static function strings() {
			return array(
				'day'                            => __( 'Day', 'goodmeet' ),
				'days'                           => __( 'Days', 'goodmeet' ),
				'hour'                           => __( 'Hour', 'goodmeet' ),
				'hours'                          => __( 'Hours', 'goodmeet' ),
				'minute'                         => __( 'Minute', 'goodmeet' ),
				'minutes'                        => __( 'Minutes', 'goodmeet' ),
				'second'                         => __( 'Second', 'goodmeet' ),
				'seconds'                        => __( 'Seconds', 'goodmeet' ),
				'are_you_sure_you_want_to_end'   => __( 'Are you sure you want to end this meeting?', 'goodmeet' ),
				'are_you_sure_you_want_to_start' => __( 'Are you sure you want to Start this meeting?', 'goodmeet' ),

				/*
				 * The revamped admin screens.
				 *
				 * These are read through `langString()` in assets/src/Helpers.js
				 * rather than through `wp.i18n`, because the shared components
				 * that use them render inside several different React roots and
				 * a single localized bag is one round trip for all of them.
				 */

				// Save bar.
				'sb_save'                        => __( 'Save changes', 'goodmeet' ),
				'sb_unsaved'                     => __( 'Unsaved changes', 'goodmeet' ),
				'sb_discard'                     => __( 'Discard', 'goodmeet' ),
				'sb_on'                          => __( 'On', 'goodmeet' ),
				'sb_off'                         => __( 'Off', 'goodmeet' ),
				'sb_empty'                       => __( 'Empty', 'goodmeet' ),
				'saving'                         => __( 'Saving...', 'goodmeet' ),

				// Connection state and the credential group.
				'conn_connected'                 => __( 'Connected', 'goodmeet' ),
				'conn_required'                  => __( 'Required', 'goodmeet' ),
				'conn_optional'                  => __( 'Optional', 'goodmeet' ),
				'conn_hide'                      => __( 'Hide', 'goodmeet' ),
				'conn_edit'                      => __( 'Edit', 'goodmeet' ),
				'conn_where'                     => __( 'Where do I find these?', 'goodmeet' ),
				'account_connected'              => __( 'Account connected', 'goodmeet' ),
				'platform_not_connected'         => __( 'Not connected', 'goodmeet' ),
				'connect'                        => __( 'Connect', 'goodmeet' ),

				// The setup guide disclosure.
				'guide_steps'                    => __( 'steps', 'goodmeet' ),
				'guide_open'                     => __( 'Open', 'goodmeet' ),

				/*
				 * The connect gate. Both carry a %s for the platform name, so
				 * translators keep the placeholder.
				 */
				/* translators: %s: platform name, e.g. Google Meet. */
				'gate_title'                     => __( 'Connect %s to change these settings.', 'goodmeet' ),
				/* translators: %s: platform name, e.g. Google Meet. */
				'gate_action'                    => __( 'Connect %s', 'goodmeet' ),

				// Navigation and page chrome.
				'back'                           => __( 'Back', 'goodmeet' ),
				'platform_settings'              => __( 'Settings', 'goodmeet' ),
				'create_meeting'                 => __( 'Create meeting', 'goodmeet' ),
				'create'                         => __( 'Create', 'goodmeet' ),
				'upcoming'                       => __( 'Upcoming', 'goodmeet' ),
				'learn_more'                     => __( 'Learn more?', 'goodmeet' ),

				/*
				 * The Google Meet connect tab: the credential group, its setup
				 * guide and the JSON dropzone.
				 */
				'app_not_permitted'              => __( 'Approve access on Google', 'goodmeet' ),
				'change_account'                 => __( 'Use a different account', 'goodmeet' ),
				'choose_file'                    => __( 'Choose a file', 'goodmeet' ),
				'conn_redirect_url'              => __( 'Redirect URL', 'goodmeet' ),
				'file_attached'                  => __( 'File attached - ', 'goodmeet' ),
				'gg1_d'                          => __( 'Sign in with the account your meetings belong to.', 'goodmeet' ),
				'gg1_t'                          => __( 'Open the Google Cloud console', 'goodmeet' ),
				'gg2_d'                          => __( 'Meet links are created through [[Google Calendar API]].', 'goodmeet' ),
				'gg2_t'                          => __( 'Enable the Calendar API', 'goodmeet' ),
				'gg3_d'                          => __( 'Create an [[OAuth client ID]] of type [[Web application]] and paste it under [[Authorised redirect URIs]].', 'goodmeet' ),
				'gg3_t'                          => __( 'Add the redirect URL below to it', 'goodmeet' ),
				'gg4_d'                          => __( 'Use the download button beside the client you just made.', 'goodmeet' ),
				'gg4_t'                          => __( 'Download the JSON and drop it below', 'goodmeet' ),
				'gg4_w'                          => __( 'Keep the file to yourself. It carries the secret for your Google project.', 'goodmeet' ),
				'gm_drop_checking'               => __( 'Checking your file…', 'goodmeet' ),
				'gm_drop_hint'                   => __( 'Google names it client_secret….json', 'goodmeet' ),
				'gm_drop_or'                     => __( 'or', 'goodmeet' ),
				'gm_drop_release'                => __( 'Release to upload', 'goodmeet' ),
				'gm_drop_t'                      => __( 'Drop the JSON file here', 'goodmeet' ),
				'gm_drop_wrong_type'             => __( 'That is not a .json file. Pick the one Google Cloud downloaded.', 'goodmeet' ),
				'go_to_consent_screen'           => __( 'Continue to Google', 'goodmeet' ),
				'google_credentials'             => __( 'Google Cloud Credentials', 'goodmeet' ),
				'grant_access_instruction'       => __( 'Google asks you to allow calendar access, then sends you straight back here.', 'goodmeet' ),
				'guide_google'                   => __( 'Where do I get this file?', 'goodmeet' ),
				'guide_with_screenshots'         => __( 'See it with screenshots', 'goodmeet' ),
				'meet_account_activated'         => __( 'Google Meet is connected', 'goodmeet' ),
				'meet_connected'                 => __( 'New meetings get a Meet link and a Google Calendar event on their own.', 'goodmeet' ),
				'out_google'                     => __( 'Open the Google Cloud console', 'goodmeet' ),
				'reset_credential'               => __( 'Reset credentials', 'goodmeet' ),
				'sc_copied'                      => __( 'Copied', 'goodmeet' ),
				'sc_copy'                        => __( 'Copy', 'goodmeet' ),
				'sum_google'                     => __( 'Lets GoodMeet create Meet links on your Google account.', 'goodmeet' ),

				/*
				 * The All Meetings list: its table, filters and empty state.
				 */
				'actions'                        => __( 'Actions', 'goodmeet' ),
				'add_new'                        => __( 'Add new', 'goodmeet' ),
				'api_error'                      => __( 'API Error:', 'goodmeet' ),
				'create_new_meeting'             => __( 'Create New Meeting', 'goodmeet' ),
				'meeting_delete_failed'          => __( 'Could not delete the meeting', 'goodmeet' ),
				'next'                           => __( 'Next', 'goodmeet' ),
				'no_meetings_yet'                => __( 'No meetings created yet', 'goodmeet' ),
				'previous'                       => __( 'Previous', 'goodmeet' ),

				/*
				 * The All Meetings page header.
				 */
				'all_meetings'                   => __( 'All Meetings', 'goodmeet' ),

				/*
				 * Configuration and Shortcodes tabs, and the form kit used by the wizard.
				 */
				'all'                            => __( 'All', 'goodmeet' ),
				'choose_thumbnail'               => __( 'Choose thumbnail', 'goodmeet' ),
				'cm_locked_fact'                 => __( 'Cannot be changed once created.', 'goodmeet' ),
				'cm_platform'                    => __( 'Platform', 'goodmeet' ),
				'confirmed'                      => __( 'Confirmed', 'goodmeet' ),
				'default'                        => __( 'Default', 'goodmeet' ),
				'default_event_status'           => __( 'Event status', 'goodmeet' ),
				'default_reminder_time'          => __( 'Notification', 'goodmeet' ),
				'dismiss_notice'                 => __( 'Dismiss this message', 'goodmeet' ),
				'embed_meeting_list'             => __( 'Embed a list of upcoming Google meetings', 'goodmeet' ),
				'err_auth_body'                  => __( 'This site has no working authorization for the account that creates meetings. Connect it in Settings, then try again.', 'goodmeet' ),
				/* translators: %s: Service name, for example Google. */
				'err_auth_title'                 => __( '%s is not connected', 'goodmeet' ),
				/* translators: %s: Service name, for example Google. */
				'err_connect'                    => __( 'Connect %s', 'goodmeet' ),
				'err_end_before_start'           => __( 'The end date is before the first session. Pick a day on or after the start date.', 'goodmeet' ),
				/* translators: %s: Service name, for example Google. */
				'err_generic_body'               => __( '%s refused the request. Nothing was saved, so you can change something and try again.', 'goodmeet' ),
				'err_generic_title'              => __( 'The meeting was not created', 'goodmeet' ),
				'err_generic_title_edit'         => __( 'The changes were not saved', 'goodmeet' ),
				'err_network_body'               => __( 'The request did not get through. This is usually temporary, so try again.', 'goodmeet' ),
				'err_network_title'              => __( 'Your site could not reach the platform', 'goodmeet' ),
				'err_privilege_body'             => __( 'The connected account does not have permission to create meetings. Ask an administrator on that account, or connect a different one.', 'goodmeet' ),
				/* translators: %s: Service name, for example Google. */
				'err_privilege_title'            => __( 'This %s account is not allowed to do that', 'goodmeet' ),
				'err_rate_body'                  => __( 'Too many requests in a short time. Wait a minute and try again.', 'goodmeet' ),
				/* translators: %s: Service name, for example Google. */
				'err_rate_title'                 => __( '%s is asking you to slow down', 'goodmeet' ),
				/* translators: %s: Service name, for example Google. */
				'err_reconnect'                  => __( 'Reconnect %s', 'goodmeet' ),
				'err_token_body'                 => __( 'The connection expired or was revoked. Reconnect the account and try again.', 'goodmeet' ),
				/* translators: %s: Service name, for example Google. */
				'err_token_title'                => __( '%s has stopped accepting the connection', 'goodmeet' ),
				'external_only'                  => __( 'Guests outside your organization', 'goodmeet' ),
				'google_meeting_list'            => __( 'Google Meeting List', 'goodmeet' ),
				'group_calendar'                 => __( 'Calendar', 'goodmeet' ),
				'group_meeting'                  => __( 'Meeting', 'goodmeet' ),
				'group_meeting_page'             => __( 'Meeting page', 'goodmeet' ),
				'hide_header_footer'             => __( 'Hide header and footer', 'goodmeet' ),
				'hide_sidebar'                   => __( 'Hide sidebar', 'goodmeet' ),
				'meeting'                        => __( 'Meeting', 'goodmeet' ),
				'meeting_type'                   => __( 'Event type', 'goodmeet' ),
				'minutes_before_1'               => __( '1 minute before', 'goodmeet' ),
				'minutes_before_15'              => __( '15 minutes before', 'goodmeet' ),
				'minutes_before_30'              => __( '30 minutes before', 'goodmeet' ),
				'minutes_before_5'               => __( '5 minutes before', 'goodmeet' ),
				'none'                           => __( 'None', 'goodmeet' ),
				'opaque_block'                   => __( 'Busy', 'goodmeet' ),
				'private'                        => __( 'Private', 'goodmeet' ),
				'public'                         => __( 'Public', 'goodmeet' ),
				'recurring_meeting'              => __( 'Recurring meeting', 'goodmeet' ),
				'remove'                         => __( 'Remove', 'goodmeet' ),
				'replace'                        => __( 'Replace', 'goodmeet' ),
				'require_registration'           => __( 'Should register', 'goodmeet' ),
				'rt_styles'                      => __( 'Paragraph style', 'goodmeet' ),
				'sc_parameters'                  => __( 'Parameters', 'goodmeet' ),
				'sc_upgrade_now'                 => __( 'Upgrade now', 'goodmeet' ),
				'send_updates'                   => __( 'Send updates', 'goodmeet' ),
				'shortcodes_instruction'         => __( 'Paste one into any page, post, or widget.', 'goodmeet' ),
				'sum_group_calendar'             => __( 'What lands in an invitee calendar.', 'goodmeet' ),
				'sum_group_meeting'              => __( 'Applied to every meeting you create.', 'goodmeet' ),
				'sum_group_meeting_page'         => __( 'What visitors see on the meeting page.', 'goodmeet' ),
				'tentative'                      => __( 'Tentative', 'goodmeet' ),
				'the_platform'                   => __( 'the platform', 'goodmeet' ),
				'timezone'                       => __( 'Time zone', 'goodmeet' ),
				'tip_hide_header_footer'         => __( 'Removes your theme header and footer from the meeting page.', 'goodmeet' ),
				'meeting_theme'                  => __( 'Meeting theme', 'goodmeet' ),
				/* translators: %s: theme name, e.g. Classic. */
				'meeting_theme_site_default'     => __( 'Site default (%s)', 'goodmeet' ),
				'meeting_theme_hint'             => __( 'How this meeting page looks.', 'goodmeet' ),
				'meeting_theme_customize'        => __( 'Customize themes', 'goodmeet' ),
				/* translators: %s: theme slug. */
				'meeting_theme_unavailable'      => __( '%s (not available)', 'goodmeet' ),
				'tip_hide_sidebar'               => __( 'Removes the sidebar from the meeting page on your site.', 'goodmeet' ),
				'tip_recurring'                  => __( 'One meeting that repeats on a schedule, instead of creating each one by hand.', 'goodmeet' ),
				'tip_registration'               => __( 'Attendees give a name and email before they get the join link.', 'goodmeet' ),
				'tip_timezone'                   => __( 'The timezone new meetings are created in.', 'goodmeet' ),
				'transparency'                   => __( 'Show as', 'goodmeet' ),
				'transparent_not_block'          => __( 'Free', 'goodmeet' ),
				'upload_thumbnail'               => __( 'Upload thumbnail', 'goodmeet' ),
				'visibility_on_calendar'         => __( 'Visibility', 'goodmeet' ),
				'wiz_back'                       => __( 'Back', 'goodmeet' ),
				'wiz_next'                       => __( 'Next', 'goodmeet' ),
				'wiz_optional'                   => __( 'Optional', 'goodmeet' ),
				'wiz_rail_label'                 => __( 'Meeting steps', 'goodmeet' ),
				'wiz_step_access'                => __( 'Access', 'goodmeet' ),
				'wiz_step_access_hint'           => __( 'Password, co-hosts, access', 'goodmeet' ),
				'wiz_step_basics'                => __( 'Basics', 'goodmeet' ),
				'wiz_step_basics_hint'           => __( 'Name, summary', 'goodmeet' ),
				'wiz_step_inmeeting'             => __( 'In meeting', 'goodmeet' ),
				'wiz_step_inmeeting_hint'        => __( 'Camera, mic, recording', 'goodmeet' ),
				'wiz_step_page'                  => __( 'Page design', 'goodmeet' ),
				'wiz_step_page_hint'             => __( 'Description, thumbnail, layout', 'goodmeet' ),
				'wiz_step_people'                => __( 'Access and controls', 'goodmeet' ),
				'wiz_step_people_hint'           => __( 'Password, co-hosts, access', 'goodmeet' ),
				'wiz_step_schedule'              => __( 'Date and time', 'goodmeet' ),
				'wiz_step_schedule_hint'         => __( 'Duration, timezone, repeats', 'goodmeet' ),

				// GoodMeet's own wizard rows: password, co-hosts and page visibility.
				'password_hint_gm'               => __( 'Asked before the join link is shown. Up to 10 letters and numbers.', 'goodmeet' ),
				'cohost_mode'                    => __( 'Co-hosts', 'goodmeet' ),
				'cohost_mode_hint'               => __( 'Who gets Google Meet co-host controls in this meeting.', 'goodmeet' ),
				'cohost_inherit'                 => __( 'Default co-hosts', 'goodmeet' ),
				'cohost_custom_extra'            => __( 'Defaults plus extra', 'goodmeet' ),
				'cohost_custom_only'             => __( 'Only these', 'goodmeet' ),
				'cohost_users'                   => __( 'Co-host users', 'goodmeet' ),
				'cohost_users_hint'              => __( 'Their account email is added as a Google Meet co-host.', 'goodmeet' ),
				'cohost_emails'                  => __( 'Co-host emails', 'goodmeet' ),
				'cohost_emails_hint'             => __( 'Any Google account. Up to 25 co-hosts in total.', 'goodmeet' ),
				'meeting_visibility_hint'        => __( 'Who can open this meeting\'s page.', 'goodmeet' ),
				'visibility_inherit'             => __( 'Site default', 'goodmeet' ),
				'visibility_logged_in'           => __( 'Logged in', 'goodmeet' ),
				'visibility_role_based'          => __( 'By role', 'goodmeet' ),
				'visibility_roles'               => __( 'Allowed roles', 'goodmeet' ),
				'type_email_enter'               => __( 'Type an email and press Enter', 'goodmeet' ),

				// The upgrade dialog.
				/* translators: the Get Pro popup's heading with no sale running. A flame icon sits before it. */
				'pro_modal_heading'              => __( 'Unlock All Features!', 'goodmeet' ),
				/* translators: one line under the heading with no sale running: what Pro adds. */
				'pro_modal_value'                => __( 'Recurring meetings, Classroom tools and every meeting theme.', 'goodmeet' ),
				/* translators: the popup's one button with no sale running. Keep it short, it sits in a button about 200px wide. */
				'pro_modal_cta'                  => _x( 'Upgrade Now', 'upgrade modal button', 'goodmeet' ),
				/* translators: link under the popup's button to the live demo site. */
				'pro_modal_secondary'            => __( 'Try Free Demo', 'goodmeet' ),
				/* translators: %s: the sovlix.com campaign's name, for example "Black Friday". The popup's heading during the sale. */
				'campaign_heading'               => __( '%s Sale', 'goodmeet' ),
				/* translators: the line under the sale heading. */
				'campaign_line'                  => __( 'Limited-Time Deal', 'goodmeet' ),
				/* translators: %s: the sale's last day, for example "Dec 10". Follows "Limited-Time Deal - ". */
				'campaign_ends'                  => __( 'Ends %s', 'goodmeet' ),
				/* translators: replaces "Ends Dec 10" in the sale's last 72 hours. */
				'campaign_ending_soon'           => __( 'Ending Soon!', 'goodmeet' ),
				/* translators: %d: the sale's largest discount, a whole number; %% is the percent sign. The popup's button during a sale. */
				'campaign_cta'                   => __( 'Claim up to %d%% OFF', 'goodmeet' ),
				'pro_modal_close'                => __( 'Close', 'goodmeet' ),
				/* translators: read out after the link text by a screen reader. */
				'pro_modal_new_tab'              => __( 'opens in a new tab', 'goodmeet' ),
				/* translators: countdown unit under a 30px box. Keep to roughly five characters; abbreviate if your language needs to. */
				'pro_modal_unit_days'            => __( 'Days', 'goodmeet' ),
				/* translators: countdown unit under a 30px box. Keep to roughly five characters. */
				'pro_modal_unit_hours'           => __( 'Hours', 'goodmeet' ),
				/* translators: short for minutes. Countdown unit under a 30px box. Keep to roughly five characters. */
				'pro_modal_unit_minutes'         => __( 'Mins', 'goodmeet' ),
				/* translators: short for seconds. Countdown unit under a 30px box. Keep to roughly five characters. */
				'pro_modal_unit_seconds'         => __( 'Secs', 'goodmeet' ),

				// The Add-ons screen.
				'addons_title'                   => __( 'Add-ons', 'goodmeet' ),
				'addons_intro'                   => __( 'Extra places your members and vendors can run meetings from.', 'goodmeet' ),
				'addon_frontend_title'           => __( 'Frontend Meetings', 'goodmeet' ),
				'addon_frontend_desc'            => __( 'Let signed-in members schedule and manage their own meetings from the front of your site.', 'goodmeet' ),
				'addon_multivendor_title'        => __( 'Multivendor', 'goodmeet' ),
				'addon_multivendor_desc'         => __( 'Vendors on Dokan, WCFM and MultiVendorX host and sell Google Meet sessions from their own dashboards.', 'goodmeet' ),

				// GoodMeet's own Configuration row, which MeetingHub does not have.
				'allow_vendor_own_calendar'      => __( 'Vendors use their own calendar', 'goodmeet' ),
				'tip_vendor_own_calendar'        => __( 'When on, vendors get a Configure page under Google Meeting in their dashboard to link their own Google account. When off, every meeting uses the site owner\'s account.', 'goodmeet' ),

				/*
				 * The Add and Edit Meeting wizard.
				 */
				'add_new_meeting'                => __( 'Add New Meeting', 'goodmeet' ),
				'by_date'                        => __( 'On', 'goodmeet' ),
				'by_occurrences'                 => __( 'After', 'goodmeet' ),
				'check_google_meet_settings'     => __( 'Check your Google Meet settings and ensure your credentials are set up properly.', 'goodmeet' ),
				'check_meet_settings'            => __( 'Check your Google meet settings and ensure your OAuth credentials are set up properly.', 'goodmeet' ),
				'cm_hour_short'                  => __( '1 hour', 'goodmeet' ),
				/* translators: %d: Number of minutes. */
				'cm_min_short'                   => __( '%d min', 'goodmeet' ),
				'cm_next_week'                   => __( 'Next week', 'goodmeet' ),
				'cm_q_access'                    => __( 'Who can join?', 'goodmeet' ),
				'cm_q_access_sub_calendar'       => __( 'Password, co-hosts and calendar.', 'goodmeet' ),
				'cm_q_basics'                    => __( 'What are you making?', 'goodmeet' ),
				'cm_q_basics_sub'                => __( 'Name and short summary.', 'goodmeet' ),
				'cm_q_basics_sub_edit'           => __( 'Name and short summary.', 'goodmeet' ),
				'cm_q_page'                      => __( 'What do visitors see?', 'goodmeet' ),
				'cm_q_page_sub'                  => __( 'Description, image and layout.', 'goodmeet' ),
				'cm_q_schedule'                  => __( 'When is it?', 'goodmeet' ),
				'cm_q_schedule_sub'              => __( 'Start, length and repeats.', 'goodmeet' ),
				'cm_today'                       => __( 'Today', 'goodmeet' ),
				'cm_tomorrow'                    => __( 'Tomorrow', 'goodmeet' ),
				'creating'                       => __( 'Creating', 'goodmeet' ),
				'daily'                          => __( 'Daily', 'goodmeet' ),
				'description_placeholder'        => __( 'What is this meeting for, and what should people bring?', 'goodmeet' ),
				'duration'                       => __( 'Duration', 'goodmeet' ),
				'edit_meeting'                   => __( 'Edit Meeting', 'goodmeet' ),
				'ends'                           => __( 'Ends', 'goodmeet' ),
				'err_name_required'              => __( 'Give the meeting a name before creating it.', 'goodmeet' ),
				'event_status_hint'              => __( 'Tentative marks it as not yet certain.', 'goodmeet' ),
				'failed_create_meeting'          => __( 'Could not create the meeting', 'goodmeet' ),
				'failed_update_meeting'          => __( 'Could not update the meeting', 'goodmeet' ),
				'first_week'                     => __( 'First', 'goodmeet' ),
				'fourth_week'                    => __( 'Fourth', 'goodmeet' ),
				'friday'                         => __( 'Friday', 'goodmeet' ),
				'google_visibility_hint'         => __( 'Who can see the event on the calendar.', 'goodmeet' ),
				'last_week'                      => __( 'Last', 'goodmeet' ),
				'meeting_created'                => __( 'Meeting created', 'goodmeet' ),
				'meeting_description'            => __( 'Description', 'goodmeet' ),
				'meeting_description_help'       => __( 'Shown above the join button.', 'goodmeet' ),
				'meeting_name'                   => __( 'Meeting name', 'goodmeet' ),
				'meeting_name_placeholder'       => __( 'Weekly standup', 'goodmeet' ),
				'meeting_summary'                => __( 'Meeting summary', 'goodmeet' ),
				'meeting_summary_help'           => __( 'Sent to Google with the calendar invite.', 'goodmeet' ),
				'meeting_thumbnail'              => __( 'Thumbnail', 'goodmeet' ),
				'meeting_thumbnail_hint'         => __( 'Shown on the meeting\'s page.', 'goodmeet' ),
				'meeting_updated'                => __( 'Meeting updated', 'goodmeet' ),
				'meeting_visibility'             => __( 'Page access', 'goodmeet' ),
				'monday'                         => __( 'Monday', 'goodmeet' ),
				'monthly'                        => __( 'Monthly', 'goodmeet' ),
				'never'                          => __( 'Never', 'goodmeet' ),
				'occurs_on'                      => __( 'Repeat on', 'goodmeet' ),
				'occurs_on_hint'                 => __( 'The days of the week it runs.', 'goodmeet' ),
				'occurs_on_monthly'              => __( 'Monthly on', 'goodmeet' ),
				'password'                       => __( 'Password', 'goodmeet' ),
				'recurrence'                     => __( 'Recurrence', 'goodmeet' ),
				'repeat_every'                   => __( 'Repeat every', 'goodmeet' ),
				'repeat_every_help'              => __( 'How long between one and the next.', 'goodmeet' ),
				'saturday'                       => __( 'Saturday', 'goodmeet' ),
				'second_week'                    => __( 'Second', 'goodmeet' ),
				'select_end_type'                => __( 'Stop on a date, or after a number of times.', 'goodmeet' ),
				'select_occurs_type'             => __( 'A date, or a weekday of the month.', 'goodmeet' ),
				'select_roles'                   => __( 'Select Roles', 'goodmeet' ),
				'select_users'                   => __( 'Select users', 'goodmeet' ),
				'send_updates_hint'              => __( 'Who gets an email when the event changes.', 'goodmeet' ),
				// Google Calendar's own wording for the send-updates and visibility choices.
				'gc_send_all'                    => __( 'All guests', 'goodmeet' ),
				'gc_send_none'                   => __( 'Don\'t send', 'goodmeet' ),
				'gc_visibility_default'          => __( 'Default visibility', 'goodmeet' ),
				'set_end_date'                   => __( 'End date', 'goodmeet' ),
				'set_end_date_help'              => __( 'The last date it repeats.', 'goodmeet' ),
				'set_num_occurrences'            => __( 'Occurrences', 'goodmeet' ),
				'set_num_occurrences_help'       => __( 'How many times it repeats, then it stops.', 'goodmeet' ),
				'set_order'                      => __( 'Which week', 'goodmeet' ),
				'set_order_help'                 => __( 'Which week of the month it lands on.', 'goodmeet' ),
				'set_weekday'                    => __( 'Which day', 'goodmeet' ),
				'should_register_help'           => __( 'Attendees sign up before they get the link.', 'goodmeet' ),
				'show_user_timezone'             => __( 'Show times in the visitor’s timezone', 'goodmeet' ),
				'show_user_timezone_hint'        => __( 'Off, everybody sees the meeting\'s own timezone.', 'goodmeet' ),
				'start_datetime'                 => __( 'Starts', 'goodmeet' ),
				'summary_placeholder'            => __( 'Sprint review, then open Q&A', 'goodmeet' ),
				'sunday'                         => __( 'Sunday', 'goodmeet' ),
				'third_week'                     => __( 'Third', 'goodmeet' ),
				'thursday'                       => __( 'Thursday', 'goodmeet' ),
				'transparency_hint'              => __( 'How your calendar looks to other people.', 'goodmeet' ),
				'tuesday'                        => __( 'Tuesday', 'goodmeet' ),
				'update_meeting'                 => __( 'Update meeting', 'goodmeet' ),
				'updating'                       => __( 'Updating', 'goodmeet' ),
				'wednesday'                      => __( 'Wednesday', 'goodmeet' ),
				'weekdays'                       => __( 'Weekdays', 'goodmeet' ),
				'weekly'                         => __( 'Weekly', 'goodmeet' ),
				'yearly'                         => __( 'Annually', 'goodmeet' ),

				/*
				 * The Integrations screen.
				 */
				'academy_lms'                    => __( 'Academy LMS', 'goodmeet' ),
				'academy_lms_msg'                => __( 'Enable instructors to schedule and host meetings from the frontend. Effortlessly link live sessions to courses and lessons for interactive online learning.', 'goodmeet' ),
				'add_to_calendar'                => __( 'Add to Calendar', 'goodmeet' ),
				'add_to_calendar_desc'           => __( 'Adds a one-click Google Calendar button to every scheduled meeting page.', 'goodmeet' ),
				'booking_auto_meeting'           => __( 'Automatically create meetings when an appointment is booked through WooCommerce Bookings. Simplify scheduling and improve customer experience.', 'goodmeet' ),
				'categories'                     => __( 'Categories', 'goodmeet' ),
				'elementor'                      => __( 'Elementor', 'goodmeet' ),
				'elementor_desc'                 => __( 'Place a meeting anywhere on the canvas with the GoodMeet widgets.', 'goodmeet' ),
				'error_fetching_data'            => __( 'An error occurred while fetching data.', 'goodmeet' ),
				'group_calendars'                => __( 'Calendars', 'goodmeet' ),
				'group_ecommerce'                => __( 'eCommerce', 'goodmeet' ),
				'group_ecommerce_desc'           => __( 'Sell consultations, tickets and paid sessions.', 'goodmeet' ),
				'group_learning'                 => __( 'Courses & LMS', 'goodmeet' ),
				'group_learning_desc'            => __( 'Attach live classes to your courses.', 'goodmeet' ),
				'group_meeting_page_desc'        => __( 'Let people save a meeting to their own calendar.', 'goodmeet' ),
				'group_page_builders'            => __( 'Editors & builders', 'goodmeet' ),
				'group_page_builders_desc'       => __( 'Insert a meeting anywhere you edit.', 'goodmeet' ),
				'gutenberg'                      => __( 'Block editor', 'goodmeet' ),
				'gutenberg_desc'                 => __( 'Drop a meeting into any post or page with the GoodMeet block.', 'goodmeet' ),
				/* translators: %s: Plugin name, for example WooCommerce. */
				'install_plugin'                 => __( 'Install %s', 'goodmeet' ),
				/* translators: %s: Plugin name, for example Dokan. */
				'activate_plugin'                => __( 'Activate %s', 'goodmeet' ),
				'integrations_intro'             => __( 'Connect GoodMeet to the tools you already run.', 'goodmeet' ),
				'integrations_title'             => __( 'Integrations', 'goodmeet' ),
				'learnpress'                     => __( 'LearnPress', 'goodmeet' ),
				'lifterlms'                      => __( 'LifterLMS', 'goodmeet' ),
				'lifterlms_msg'                  => __( 'Let instructors schedule and host meetings from the LifterLMS dashboard, and add live sessions to courses and lessons.', 'goodmeet' ),
				'learnpress_msg'                 => __( 'Enable instructors to create and manage meetings directly from the frontend. Easily attach meetings to lessons and courses for seamless online learning.', 'goodmeet' ),
				'opens_in_new_tab'               => __( 'opens in a new tab', 'goodmeet' ),
				'request_integration_action'     => __( 'Request an integration', 'goodmeet' ),
				'request_integration_desc'       => __( 'Tell us what you use. A real person reads every request, and the tools people ask for most are the ones we build next.', 'goodmeet' ),
				'request_integration_title'      => __( 'Missing an integration?', 'goodmeet' ),
				'search_clear'                   => __( 'Clear search', 'goodmeet' ),
				'search_integrations'            => __( 'Search integrations', 'goodmeet' ),
				/* translators: %s: The search term the user typed. */
				'search_no_match'                => __( 'Nothing matches "%s".', 'goodmeet' ),
				'settings_failed_save'           => __( 'Failed to save settings.', 'goodmeet' ),
				'settings_failed_update'         => __( 'Could not save the settings', 'goodmeet' ),
				'settings_updated'               => __( 'Settings saved', 'goodmeet' ),
				/* translators: %s: Integration category name. */
				'show_category'                  => __( 'Show %s only', 'goodmeet' ),
				'state_active'                   => __( 'Active', 'goodmeet' ),
				'state_always_on'                => __( 'Built in', 'goodmeet' ),
				'state_inactive'                 => __( 'Inactive', 'goodmeet' ),
				'tutor_lms'                      => __( 'Tutor LMS', 'goodmeet' ),
				'tutor_lms_msg'                  => __( 'Enable instructors to create and manage meetings directly from the frontend. Easily attach meetings to lessons and courses for seamless online learning.', 'goodmeet' ),
				'upgrade_to_unlock'              => __( 'Upgrade to unlock', 'goodmeet' ),
				'woocommerce'                    => __( 'WooCommerce', 'goodmeet' ),
				'woocommerce_booking'            => __( 'WooCommerce Bookings', 'goodmeet' ),
				'woocommerce_sell_msg'           => __( 'Sell meetings as a product directly through WooCommerce. Customers can purchase and access meetings seamlessly after completing their orders.', 'goodmeet' ),
				'state_detected'                 => __( 'Installed', 'goodmeet' ),
				'state_not_detected'             => __( 'Not installed', 'goodmeet' ),

				// Connect tab progress checklist.
				'cred_uploaded'                  => __( 'Credentials uploaded', 'goodmeet' ),
				'cred_uploaded_note'             => __( 'Your Google Cloud JSON file is saved.', 'goodmeet' ),
				'conn_step_done'                 => __( '(done)', 'goodmeet' ),

				// Frontend Meetings screen.
				'frontend_meetings_title'        => __( 'Frontend Meetings', 'goodmeet' ),
				'frontend_meetings_intro'        => __( 'Let members create their own meetings without an admin login.', 'goodmeet' ),
				'fm_intro_h'                     => __( 'Let members create their own meetings', 'goodmeet' ),
				'fm_intro_desc'                  => __( 'They pick a time and host it, no wp-admin needed.', 'goodmeet' ),
				'fm_setup'                       => __( 'Set up the page', 'goodmeet' ),
				'fm_locked_h'                    => __( 'Let members create their own meetings', 'goodmeet' ),
				'fm_zero_h'                      => __( 'Where do members create meetings?', 'goodmeet' ),
				'fm_create_page'                 => __( 'Create a page', 'goodmeet' ),
				'fm_creating'                    => __( 'Creating', 'goodmeet' ),
				'fm_choose_existing'             => __( 'Choose an existing page', 'goodmeet' ),
				'fm_page_reused'                 => __( 'Using the page you already have.', 'goodmeet' ),
				'fm_select_page'                 => __( 'Select a page', 'goodmeet' ),
				'fm_or_create_new'               => __( 'or create a new page', 'goodmeet' ),
				'fm_continue'                    => __( 'Continue', 'goodmeet' ),
				'fm_no_pages'                    => __( 'This site has no pages yet, so the setup will make one.', 'goodmeet' ),
				'fm_gone_h'                      => __( 'The page is gone', 'goodmeet' ),
				'fm_gone_desc'                   => __( 'It was deleted, so any link to it now leads nowhere.', 'goodmeet' ),
				'fm_gone_action'                 => __( 'Set up a new page', 'goodmeet' ),
				'fm_page_draft'                  => __( 'Draft, so members cannot open it yet.', 'goodmeet' ),
				'fm_page_private'                => __( 'Private, so only your team can open it.', 'goodmeet' ),
				'fm_add_to_menu'                 => __( 'Add to menu', 'goodmeet' ),
				'fm_adding'                      => __( 'Adding', 'goodmeet' ),
				/* translators: %s: Navigation menu name. */
				'fm_also_menu'                   => __( 'Also add it to %s', 'goodmeet' ),
				'fm_menu'                        => __( 'Menu', 'goodmeet' ),
				'fm_done_h'                      => __( 'Members can create meetings now', 'goodmeet' ),
				'fm_close'                       => __( 'Close', 'goodmeet' ),
				'fm_open_page'                   => __( 'Open page', 'goodmeet' ),
				'fm_copy_link'                   => __( 'Copy link', 'goodmeet' ),
				'fm_page'                        => __( 'Page', 'goodmeet' ),
				'fm_not_set'                     => __( 'Not set', 'goodmeet' ),
				'fm_in_menu'                     => __( 'In menu', 'goodmeet' ),
				/* translators: %s: menu name. */
				'fm_already_menu'                => __( 'Already in %s', 'goodmeet' ),
				'fm_group_availability'          => __( 'Member access', 'goodmeet' ),
				'fm_group_availability_sub'      => __( 'Whether logged-in members can create meetings, and on which page.', 'goodmeet' ),
				'fm_enable'                      => __( 'Let members create meetings', 'goodmeet' ),
				'fm_state_live'                  => __( 'Live', 'goodmeet' ),
				'fm_state_unreachable'           => __( 'Not live', 'goodmeet' ),
				'fm_state_off'                   => __( 'Off', 'goodmeet' ),
				'fm_state_no_form'               => __( 'The form is no longer on this page.', 'goodmeet' ),
				'fm_add_form'                    => __( 'Put the form back', 'goodmeet' ),
				'fm_live_desc'                   => __( 'Members can create meetings now.', 'goodmeet' ),
				'fm_enable_desc'                 => __( 'Members cannot create meetings while this is off.', 'goodmeet' ),
				'fm_shortcode'                   => __( 'Shortcode', 'goodmeet' ),
				'fm_shortcode_sub'               => __( 'Put the same form on another page.', 'goodmeet' ),
				'fm_shortcode_guide'             => __( 'Paste it into any post or page and the form appears there too.', 'goodmeet' ),
				'fm_shortcode_note'              => __( 'The page you chose already has it, so this is only for a second place.', 'goodmeet' ),
				'fm_copy_shortcode'              => __( 'Copy shortcode', 'goodmeet' ),
				'fm_copied'                      => __( 'Copied', 'goodmeet' ),
				'fm_vendors_in'                  => __( 'Vendor meetings are set up in', 'goodmeet' ),
				'fm_integrations'                => __( 'Integrations', 'goodmeet' ),
				'fm_link_copied'                 => __( 'Link copied', 'goodmeet' ),
				'fm_shortcode_copied'            => __( 'Shortcode copied', 'goodmeet' ),
				/* translators: %s: Page title. */
				'fm_form_added'                  => __( '%s is ready', 'goodmeet' ),
				/* translators: %s: Navigation menu name. */
				'fm_added_to_menu'               => __( 'Added to %s', 'goodmeet' ),
				'fm_create_failed'               => __( 'Could not create the page', 'goodmeet' ),
				'fm_update_failed'               => __( 'Could not update the page', 'goodmeet' ),
				'fm_menu_failed'                 => __( 'Could not update the menu', 'goodmeet' ),
				'group_marketplaces'             => __( 'Marketplaces', 'goodmeet' ),
				'dokan'                          => __( 'Dokan', 'goodmeet' ),
				'dokan_desc'                     => __( 'Vendors get a Meetings tab in their Dokan dashboard and can attach a Google Meet session to any product they sell.', 'goodmeet' ),
				'wcfm'                           => __( 'WCFM Marketplace', 'goodmeet' ),
				'wcfm_desc'                      => __( 'Vendors manage meetings from the WCFM dashboard and attach one to a product while they create it.', 'goodmeet' ),
				'multivendorx'                   => __( 'MultiVendorX', 'goodmeet' ),
				'multivendorx_desc'              => __( 'Vendors get a Meetings tab in the MultiVendorX dashboard and can attach a meeting to their products.', 'goodmeet' ),
				'group_marketplaces_desc'        => __( 'Vendors create and host their own meetings, from the dashboard they already use.', 'goodmeet' ),

				// Settings screen tab labels.
				'google_meet'                    => __( 'Google Meet', 'goodmeet' ),
				'configurations'                 => __( 'Configurations', 'goodmeet' ),
				'shortcodes'                     => __( 'Shortcodes', 'goodmeet' ),
				'host_settings'                  => __( 'Host Settings', 'goodmeet' ),

				// Badges.
				'pro'                            => __( 'Pro', 'goodmeet' ),
				'new'                            => __( 'New', 'goodmeet' ),
			);
		}
	}
}
