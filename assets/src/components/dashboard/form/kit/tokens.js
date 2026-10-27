import { CARD, CARD_FLUSH, MOTION, MOTION_COLORS, R_CONTROL, R_PANEL, RING } from '../../../common/tokens';

/*
 * The meeting form, in one vocabulary.
 *
 * Ten form files - five platforms, create and edit - rendered the same fields
 * through `gmt-col-lg-12` and `gmt-form-group`, a 30% label column against a
 * 70% control column with 30px between rows. On Zoom that is thirty-seven
 * fields in one unbroken column, and the two that are actually required look
 * exactly like the thirty-five that are not.
 *
 * Nothing here invents a number. Radii, motion, focus and the panel recipe come
 * from `components/common/tokens.js`, which is the module Platform Settings,
 * Zoom Reports and Zoom Recordings already resolve through. Taking the UI
 * language from the settings screens means importing that file, not measuring
 * those screens and writing the results down a fourth time - so when a house
 * value is tuned this screen moves with it.
 *
 * The row and the control below are reproductions of `settings-list.scss`, not
 * inventions. They are re-declared here in utilities rather than shared,
 * because the selectors there - `.gmt-sl-group .gmt-form-group` and its
 * children - also style every Platform Settings tab, and this screen must not
 * reach into those. Any number that changes here has to change there too.
 *
 * PREFLIGHT IS OFF, which is why nothing here draws an edge with `border`.
 * Tailwind's reset is what sets `border-style: solid`; without it a bare
 * `gmt-border` utility sets a width against a style of `none` and computes to
 * 0px. Rings and inset shadows cannot fail that way, and they are what the
 * house uses. Other kits in this plugin shipped invisible hairlines before this
 * was measured.
 *
 * Contrast, measured on white unless stated:
 *
 *   ink    #0F172A  17.9:1   label, control value
 *   muted  #475569   7.6:1   group summary
 *   quiet  #64748B   4.8:1   hint - the AA floor, and Settings' own choice
 *   brand  #188038   5.4:1   both directions
 *
 * slate-400 #94A3B8 is 2.6:1 and slate-300 #CBD5E1 is 1.5:1. Neither carries
 * text here; slate-300 appears only as a control's hover edge.
 */

/*
 * Re-exported, not just consumed.
 *
 * This file imports R_CONTROL to build its own buttons, and for a while that
 * was all it did with it - while ThumbnailPicker imported R_CONTROL *from here*
 * and got `undefined`. Template-literal interpolation turns that into the
 * literal class "undefined", which matches nothing, so the upload button
 * rendered with square corners next to a card full of 8px ones. No error, no
 * warning, just one control quietly out of the house style.
 *
 * Anything this kit hands out has to be exported from this kit. The reports kit
 * next door already re-exports its three the same way.
 */
export { R_CONTROL };

/* ------------------------------------------------------------------ text -- */

/*
 * The label and its hint, matching `settings-list.scss` exactly.
 *
 * 14px at weight 400, not 500. The hint is 12.5px / 18px in slate-500, on its
 * own line under the label - `flex-basis: 100%` there, a block here.
 *
 * These were 500 and slate-600 for one pass, on the reasoning that the hint is
 * the smallest type on the screen and should take 7.6:1 rather than the 4.8:1
 * floor. That reasoning is fine in isolation and wrong in context: Platform
 * Settings is one menu row away and sets both differently, so the two screens
 * read as two products. slate-500 measures 4.76:1 and clears AA. Raise it on
 * both screens or neither.
 */
export const LABEL = 'gmt-text-[14px] gmt-font-normal gmt-leading-5 gmt-text-slate-900';

export const HINT = 'gmt-mt-[3px] gmt-block gmt-text-[12.5px] gmt-font-normal gmt-leading-[18px] gmt-text-slate-500';

export const GROUP_TITLE = 'gmt-text-[14px] gmt-font-semibold gmt-leading-5 gmt-tracking-[-0.01em] gmt-text-slate-900';
export const GROUP_SUMMARY = 'gmt-text-[12.5px] gmt-leading-4 gmt-text-slate-600';

/* --------------------------------------------------------------- surfaces -- */

export const PANEL_CARD = CARD;
export const PANEL_FLUSH = CARD_FLUSH;

/*
 * The hairline between rows.
 *
 * Carried by ROW below, not by this container.
 *
 * Settings draws it with `+ .gmt-form-group { box-shadow: inset 0 1px 0
 * $slate-100 }`, which is the same line in the same place.
 *
 *
 *
 * An inset shadow rather than a border, because a border adds a pixel to every
 * row and so to the card, and because with Preflight off a bare `border`
 * utility computes to 0 width.
 */
export const ROWS = 'gmt-flex gmt-flex-col';

/*
 * Carried by the row, cleared on the first one, rather than by an arbitrary
 * `[&>*+*]` variant on the container. The variant is valid Tailwind and did not
 * compile here - no rule for it reached the bundle - and a hairline that exists
 * only in the source is worse than one written the boring way. `first:` is a
 * core variant and can be checked in the output.
 */
export const ROW_LINE = 'gmt-shadow-[inset_0_1px_0_#F1F5F9] first:gmt-shadow-none';

/* The line under a card's head, which is the container's own. */
export const HEAD_DIVIDE = 'gmt-shadow-[inset_0_1px_0_#F1F5F9]';

/* ------------------------------------------------------------------ rows -- */

/*
 * One row shape, and it is Platform Settings'.
 *
 * `.gmt-sl-group .gmt-form-group` in settings-list.scss: 48px minimum, 8px by
 * 18px, label left at its natural width, control right and capped, slate-50 on
 * hover. Reproduced here in utilities rather than shared, because that selector
 * also styles every Settings tab and this screen must not reach into those.
 *
 * There were two shapes for one pass - this, and a wider one giving a name, a
 * date and a timezone their own 220px label column. The argument was that those
 * controls want width. They do, and the control column below is what gives it
 * to them; a second row grammar was never the way, and it made Add New read as
 * a different product from the Settings screen one menu row away. Deleted.
 *
 * The control column is `flex-none` with a 340px cap - `--gmt-control-w` on
 * the settings screens - so a switch, a select and a text field all end on the
 * same x down the page. That alignment is the whole reason the column scans.
 */
/*
 * Two columns, not label-left and control-flung-right.
 *
 * The row was justify-between with the control capped at 340px, which is what
 * Platform Settings does and is fine there: that screen has tabs down one side
 * so its rows are around 700px. In the wizard the panel is 922px at 1440, and
 * the same rule measured a 605px hole between the words "Meeting name" and the
 * box you type it in. A short label and a short field, at opposite ends of the
 * screen, with nothing in between: the eye travels the whole width to connect
 * two things that belong together, on every row, all the way down.
 *
 * So the label gets a column of its own and the control starts immediately
 * after it. Both are left-aligned, which means every control on the step begins
 * at the same x whatever its label says - the alignment the old row was buying
 * with all that space, without paying for it.
 *
 * 220px is the label column because it holds the longest label in the set
 * ("Attendees can turn their camera on") on two lines without pushing the
 * control down, and 24px of gutter is enough to read as a gap rather than as a
 * space in a sentence.
 */
/*
 * The row's own box: 18px on all four sides, and a floor rather than a fixed
 * height.
 *
 * It was `min-h-[48px] py-2.5`, which gave two different amounts of air
 * depending on how tall the control happened to be. A 40px control sat inside a
 * 48px content box and cleared 14px above and below it (10 of padding, 4 of
 * centring). A control taller than 48px pushed the box out and cleared only the
 * 10px of padding. So a text field breathed and a stack of chips or an editor
 * did not, and it showed most at the foot of a card, where the last row's air
 * is the card's own bottom inset - 14px against an 18px gutter on the left.
 *
 * 14px of padding over a 40px floor keeps every row that has one control the
 * exact height it already was (14 + 40 + 14 = 68, and the floor holds a shorter
 * control at that same size), and gives every taller one the 14px the short ones
 * were getting by accident. With the 4px the rows container adds at the end, the
 * card's inset is then 18px on all four sides whatever its last row holds.
 *
 * The floor is on the content box, not the border box: Preflight is off, so
 * nothing sets `box-sizing: border-box` on these divs and `min-height` and the
 * padding add up. Measured, `min-h-[68px]` here produced a 96px row.
 *
 * Platform Settings' `.gmt-sl-group .gmt-form-group` is 8px by 18px on a
 * 48px min-height, and the note above about matching it to the pixel has not
 * been true since this row grew its own 220px label column: measured, that row
 * is 56px for a 40px control against this one's 68px. Same grammar, own metrics.
 */
export const ROW_BOX = 'gmt-min-h-[40px] gmt-px-[18px] gmt-py-3.5';

/*
 * Below 600px the label sits above its control.
 *
 * Side by side, a 220px label column left a phone's control about 38px, so a
 * name field showed two letters. Stacking gives the control the full card.
 * The variants are emitted after the base utilities, so they win on order.
 */
const ROW_STACK = 'max-[600px]:gmt-flex-col max-[600px]:gmt-items-stretch max-[600px]:gmt-gap-2';

export const ROW = `${ ROW_LINE } gmt-flex gmt-gap-6 ${ ROW_BOX } ${ ROW_STACK } hover:gmt-bg-slate-50 ${ MOTION_COLORS }`;

/*
 * The same box without the hover tint, for the rows that are not a labelled
 * field: the platform picker, the format buttons, and the read-only platform
 * line on Edit. They were three hand-written copies of the row shape, which is
 * three places to forget when the padding changes - and it just did.
 */
export const ROW_STATIC = `${ ROW_LINE } gmt-flex gmt-gap-6 ${ ROW_BOX } ${ ROW_STACK }`;
/*
 * The label column, read from a custom property rather than written here.
 *
 * 220px everywhere, except inside a nested group, where `.gmt-nest` re-derives
 * it 18px narrower so the group's labels can step in without dragging the
 * control column with them. Both numbers live in `create-meeting.css`, next to
 * the comment that explains the trade.
 */
export const ROW_LABEL = 'gmt-w-[var(--gmt-row-label)] gmt-flex-none max-[600px]:gmt-w-auto';
export const ROW_CONTROL = 'gmt-flex gmt-items-center gmt-justify-start gmt-gap-3 gmt-flex-1 gmt-min-w-0 gmt-max-w-[340px] max-[600px]:gmt-max-w-none';

/*
 * The same column without the cap, for a control that holds a paragraph.
 *
 * 340px is right for a value - a date, a passcode, a name - and it is what
 * makes every control on the step start and end on the same x. A rich text
 * editor is not a value: at 340px its eleven toolbar buttons wrapped onto a
 * second row, which measured the toolbar at 70px and turned the tidiest part of
 * the field into the messiest.
 *
 * So the exception is declared rather than patched in at the call site, and it
 * is one row on one step. Anything that would still read as a value belongs in
 * the capped column, whatever its height - the agenda textarea included.
 *
 * The row switches to top alignment with it, because a label centred against a
 * 220px-tall editor floats in the middle of nothing.
 */
export const ROW_CONTROL_WIDE = 'gmt-flex gmt-items-start gmt-justify-start gmt-gap-3 gmt-flex-1 gmt-min-w-0';
/*
 * Alignment lives here, not in ROW, and exactly one of the two is ever applied.
 *
 * ROW carried `gmt-items-center` and the wide variant appended
 * `gmt-items-start` after it. Both are `.gmt-tw .gmt-items-*` at (0,2,0), so
 * the winner is whichever Tailwind emits last, not whichever the class string
 * ends with - and centre won. The editor row got a 192px control with its label
 * floating in the middle of it.
 *
 * Same rule as RAIL_BTN_IDLE and the switch track: a state supplies the
 * property, or the base does, never both.
 */
export const ROW_MID = 'gmt-items-center';
export const ROW_TOP = 'gmt-items-start';

/* -------------------------------------------------------------- controls -- */

/*
 * A control, exactly as `settings-list.scss` draws one.
 *
 * Four things here were wrong for a pass and are worth naming, because each was
 * a guess where the house already had an answer:
 *
 *   - A *ring*, not a border. `border: 0` plus `0 0 0 1px` in the box-shadow.
 *     Settings does this for the same reason the panels do - a border adds a
 *     pixel to the control's box, and with Preflight off a bare `border`
 *     utility sets a width against `border-style: none` and computes to 0.
 *   - 8px radius, `$rounded-lg`. Controls are not panels; the 10px in
 *     `R_CONTROL` is the *panel-adjacent* radius and using it here made every
 *     field two pixels rounder than the same field on Settings.
 *   - An explicit 340px width with `max-width: 100%`, not `w-full`. These sit
 *     in a `flex-none w-auto` column, and a percentage width against an
 *     auto-width parent resolves to the content, so `w-full` collapsed every
 *     text field to about the width of its own placeholder.
 *   - The ring at rest is #8492A6, not the old rgba(15,23,42,0.12). That was a
 *     hairline, not a contrast value: measured 1.28:1 against the white card it
 *     sits on, where WCAG 1.4.11 asks 3:1 of the boundary that identifies a
 *     control - and on a white field inside a white card the ring is the only
 *     thing that does. #8492A6 measures 3.16:1 on white and 3.02:1 on the
 *     slate-50 a row takes on hover. Hover goes to #64748B (4.76:1), because a
 *     hover edge lighter than the resting one reads as the control switching
 *     off under the pointer.
 *
 *     Neither is a new colour: all-meetings.css already used this exact pair,
 *     one step apart. Platform Settings moved with it, through a new
 *     -control in scss/settings/_tw.scss - -strong stays as it was
 *     for the edge of a card, where the surface and its shadow identify the
 *     thing and 3:1 is not asked for.
 *
 * Focus takes Settings' two-layer halo rather than an outline, so the ring
 * grows out of the edge already there instead of being drawn outside it.
 */
const CONTROL_BASE = `gmt-box-border gmt-bg-white gmt-rounded-lg gmt-border-0 gmt-m-0 gmt-text-[14px] gmt-leading-5 gmt-text-slate-900 gmt-shadow-[0_0_0_1px_#8492A6,0_1px_2px_0_rgba(15,23,42,0.04)] hover:gmt-shadow-[0_0_0_1px_#64748B,0_1px_2px_0_rgba(15,23,42,0.04)] focus:gmt-shadow-[0_0_0_1px_#188038,0_0_0_3px_rgba(24,128,56,0.25)] focus:gmt-outline-none ${ MOTION } ${ RING }`;

/*
 * The width is a separate token, not part of the base.
 *
 * Two controls on this screen are not 340px - the two duration selects, which
 * hold a number - and composing `${ SELECT } gmt-w-[76px]` put two arbitrary
 * width utilities on one element. Tailwind emits those in its own order, not
 * the order they appear in the string, so which one wins is not something the
 * markup gets to decide. Keeping width out of the base means it is only ever
 * set once.
 */
export const CONTROL_W = 'gmt-w-[340px] gmt-max-w-full';

/* 40px minimum, the height Settings gives a control. The row is 48 with 8px of
   padding, so a 40px control fills it exactly and a column of rows has no drift. */
export const INPUT = `${ CONTROL_BASE } ${ CONTROL_W } gmt-min-h-10 gmt-py-2 gmt-px-3`;
export const TEXTAREA = `${ CONTROL_BASE } ${ CONTROL_W } gmt-min-h-[88px] gmt-py-2 gmt-px-3 gmt-leading-6`;

/* The extra right padding is room for the native arrow, which Settings also
   leaves - without it the longest timezone name runs under it. */
export const SELECT = `gmt-cm-select ${ CONTROL_BASE } ${ CONTROL_W } gmt-min-h-10 gmt-py-2 gmt-pl-3 gmt-pr-9`;

/* A select holding a number: the duration pair, and nothing else so far. */
export const SELECT_NARROW = `gmt-cm-select ${ CONTROL_BASE } gmt-w-[84px] gmt-min-h-10 gmt-py-2 gmt-pl-3 gmt-pr-7`;

/* A control that should take the whole 340px column: the date pickers, which
   render their own input and so cannot be handed INPUT's width directly. */
export const CONTROL_FILL = `${ CONTROL_BASE } gmt-w-full gmt-min-h-10 gmt-py-2 gmt-px-3`;

export const DISABLED = 'disabled:gmt-bg-slate-50 disabled:gmt-text-slate-500 disabled:gmt-cursor-not-allowed';

/* --------------------------------------------------------------- buttons -- */

/*
 * One filled button on the screen, and this is it.
 *
 * Measured: white on #188038 is 5.02:1, on the #146C30 hover 6.53:1, and on the
 * #0F5A27 active 8.36:1. All three clear AA, and they are the house's own
 * grounds, so the button does not change character when the rest of the screen
 * does.
 *
 * The disabled ground keeps the brand rather than washing out to a tint.
 * create-meeting.css fades it to #34A853, which puts the label at 2.48:1 - and
 * disabled here does not mean unavailable, it means *saving*, which is the one
 * moment somebody is actually reading this button. A spinner and a changed verb
 * say "working"; a 2.48:1 label just looks broken. The cursor and the dropped
 * shadow carry the inert state instead.
 *
 * Every state re-declares `text-white`. wp-admin ships
 * `a:hover, a:focus { color: <scheme blue> }` at specificity (0,1,1), and a
 * white label that silently turns admin-blue on hover is this codebase's most
 * repeated bug.
 */
export const BTN_PRIMARY = `gmt-inline-flex gmt-items-center gmt-justify-center gmt-gap-2 gmt-min-h-[44px] gmt-min-w-[150px] gmt-px-4 ${ R_CONTROL } gmt-border-0 gmt-bg-brand gmt-text-white hover:gmt-text-white focus:gmt-text-white active:gmt-text-white disabled:gmt-text-white gmt-text-[15px] gmt-font-semibold gmt-cursor-pointer gmt-shadow-[0_1px_2px_rgba(24,128,56,0.22),0_4px_10px_-3px_rgba(24,128,56,0.38)] hover:gmt-bg-[#146C30] active:gmt-bg-[#0F5A27] disabled:gmt-bg-brand disabled:gmt-cursor-not-allowed disabled:gmt-shadow-none ${ MOTION_COLORS } ${ RING }`;

/* ------------------------------------------------------------ disclosure -- */

export const DISC_CARD = `${ CARD_FLUSH } gmt-mb-2.5`;

/*
 * Fitts: the whole head is the target, and at 56px it clears 44 on every
 * screen. `text-left` because a button centres its text by default and a
 * heading that centres itself inside a full-width row reads as a banner.
 */
export const DISC_HEAD = `gmt-flex gmt-items-center gmt-gap-3 gmt-w-full gmt-min-h-[56px] gmt-px-4 gmt-py-3 gmt-border-0 gmt-bg-transparent gmt-text-left gmt-cursor-pointer hover:gmt-bg-slate-50 active:gmt-bg-slate-100 ${ MOTION_COLORS } ${ RING }`;

export const DISC_CHEVRON = `gmt-flex-none gmt-text-slate-500 ${ MOTION_COLORS } gmt-transition-transform`;

/*
 * The open panel.
 *
 * Applied only when the group is open, and that is not a style choice - it is
 * the difference between the disclosure working and not.
 *
 * The panel is hidden with the `hidden` attribute, whose `display: none` comes
 * from the user-agent sheet at specificity (0,1,0). A `gmt-flex` utility here
 * is `.gmt-tw .gmt-flex` at (0,2,0) and beats it, so every group rendered
 * permanently open and no amount of clicking closed one. The class now goes on
 * only when it is wanted; `hidden` is left to do its job the rest of the time.
 */
export const DISC_PANEL = ROWS;

/* ---------------------------------------------------------------- wizard -- */

/*
 * The step rail, and the bar that drives it.
 *
 * Both are reproductions of DriveHub's Module Builder stepper, which solved
 * three things this screen also has. They are worth restating here because each
 * one is a bug avoided rather than a preference:
 *
 *   - The connector is a child of the step's button, not a sibling. As a
 *     sibling it paints underneath the active row's tint, so the one segment
 *     that matters, the one leaving the step you are standing on, is the only
 *     one that goes missing.
 *   - The marker's ring takes the row's own ground rather than white. Its job
 *     is to punch a hole in the connector; a white ring on a tinted row reads
 *     as a halo instead of a gap.
 *   - There is no progress meter. A bar measuring six steps would call a
 *     finished meeting one third done, because everything past Schedule has a
 *     working default and a meeting made from Schedule alone is complete.
 *
 * Geometry is derived, not guessed: 10px of padding plus half a 26px marker
 * puts the centre at 23px and the marker's bottom edge at 36px, and -16px at
 * the other end is the 6px gap plus the next row's 10px of padding, which is
 * exactly where the next marker's top edge is. The line meets both nodes and
 * never runs under either, which is why nothing here needs a ring painted in
 * the row's own colour to punch a hole for it.
 *
 * There is no eyebrow over the list any more. It read "Setup", and this is not
 * a setup: nothing here is a task to be completed or an account to configure.
 * It is one thing - a meeting - shown in the parts it is made of, and the list
 * says that by itself. The word survives only as the nav's accessible name.
 */
export const RAIL_LIST = 'gmt-list-none gmt-m-0 gmt-p-2 gmt-flex gmt-flex-col gmt-gap-1';
export const RAIL_ITEM = 'gmt-relative';

/*
 * "Optional", once, over the three steps it is true of.
 *
 * It was a badge on each of those three rows: the same word, in 9.5px bold
 * uppercase, three times in a 380px column. Three items differing only by a
 * repeated word is one label with the items under it, and the repetition was
 * doing what repetition always does here - reading as generated rather than
 * written.
 *
 * The hairline is what makes it a group rather than a sixth row. Sentence case
 * at 11.5px, because a micro-uppercase label is the tell this rail already had
 * one too many of.
 */

/*
 * A state supplies a property, or the base does. Never both.
 *
 * These were written as base-plus-override - the base carried
 * `gmt-bg-transparent` and the current step added `gmt-bg-[#F0FAF3]` on top -
 * and the override lost every time, silently. Tailwind emits arbitrary colour
 * utilities BEFORE the named palette, so in the bundle
 * `.gmt-tw .gmt-bg-[#F0FAF3]` sits at rule 1850 and
 * `.gmt-tw .gmt-bg-transparent` at 2181. Both are (0,2,0), so the later one
 * wins, and the later one is the base.
 *
 * The cost was not cosmetic. The current step had no tint, its name was not
 * blue or bold, and `text-[#B45309]` lost to `text-slate-500`, so the amber
 * "no account connected" warning - the one line on the screen whose whole job
 * is to be noticed - rendered in the same grey as every other hint.
 *
 * So each state is complete on its own and exactly one is ever applied. This is
 * the same rule CONTROL_W exists for, and the third time this file has been bitten
 * by two utilities of one kind on one element.
 */
export const RAIL_BTN = `gmt-relative gmt-flex gmt-w-full gmt-items-center gmt-gap-3 gmt-min-h-[46px] gmt-px-2.5 gmt-py-2 gmt-rounded-[12px] gmt-border-0 gmt-text-left gmt-cursor-pointer ${ MOTION_COLORS } ${ RING }`;
export const RAIL_BTN_IDLE = 'gmt-bg-transparent hover:gmt-bg-slate-50 active:gmt-bg-slate-100';

/*
 * The spine, and it runs the whole list.
 *
 * It was here, then removed on the argument that a thread from one step to the
 * next claims a sequence this form does not have - any step opens in any order
 * and Create works from all four. That argument is right about the data and
 * wrong about the reader: a list of four cards with no line between them reads
 * as four places you might go, and the one thing a first-time visitor needs is
 * the sense that there is a way through. Reinstated deliberately.
 *
 * It stays honest by filling in behind you rather than ahead of you, so it
 * reports where you have been instead of promising what you must do.
 *
 * Geometry, measured off the rendered rail rather than derived from the class
 * names, because the two disagreed. The marker centre line is x=25 and its
 * edges sit at y=11 and y=41 in a 52px row, and the rows pitch 62px apart -
 * not the 56 the gap utility implies. Every segment clears the markers at both
 * ends by 4px: touching one and stopping 6px short of the other is the kind of
 * asymmetry nobody names and everybody sees.
 */
const SPINE = 'gmt-absolute gmt-left-[25px] -gmt-translate-x-1/2 gmt-w-0.5 gmt-rounded-full';

export const RAIL_SPINE = `${ SPINE } gmt-top-[45px] gmt-bottom-[-17px] ${ MOTION_COLORS }`;


/* Behind you, not ahead of you. */
export const RAIL_SPINE_ON = 'gmt-bg-[#A8DDB8]';
export const RAIL_SPINE_OFF = 'gmt-bg-slate-200';
/*
 * The chosen row wears the same ring the chosen chip and the chosen segment
 * wear, so the three places this screen says "this one" say it the same way.
 */
export const RAIL_BTN_NOW = 'gmt-bg-[#F0FAF3] hover:gmt-bg-[#E6F6EB] active:gmt-bg-[#E6F6EB] gmt-shadow-[inset_0_0_0_1px_#C6E9D0]';


/*
 * Every step keeps its own icon, in every state.
 *
 * The marker used to be three different things depending on where you stood: a
 * number before you had opened the step, a tick after, and the step's own icon
 * only while you were on it. So the one drawing that could tell you what a step
 * is about was the drawing on the step you were already reading, and the column
 * changed shape under you as you moved through it.
 *
 * The tick was the worse half of that. Nothing in this flow can be completed -
 * every field past the name arrives with a working default - so a tick was the
 * interface claiming something it had not checked, and three of them down the
 * rail turned a list of parts into a checklist of chores.
 *
 * A calendar for Schedule and a padlock for Access are recognised rather than
 * recalled, and they are the same on arrival as they are at the end. Where you
 * are is carried by the brand fill, and how far you have been by the connector
 * tinting behind you - both of which are true without anything being claimed.
 *
 * 26px around a 14px glyph. Icon contrast, measured: slate-500 on white 4.76:1,
 * white on brand 5.02:1, #B45309 on #FEF3C7 6.24:1. All clear the 3:1 that
 * WCAG 1.4.11 asks of an icon carrying meaning.
 */
/*
 * A rounded square, not a disc.
 *
 * Every other shape on this screen is a rounded rectangle - 10px on a control,
 * 12px on a segmented track, 14px on a panel - and a circle among them is the
 * one shape that has to be explained. 30px at 9px of radius sits in that
 * family, and it is big enough to hold a 14px glyph without the glyph touching
 * the edge.
 */
const PIP_BASE = `gmt-relative gmt-z-10 gmt-flex-none gmt-grid gmt-place-items-center gmt-w-[30px] gmt-h-[30px] gmt-rounded-[9px] ${ MOTION }`;
/* Filled, not ringed. A white disc with a #E2E8F0 hairline is 1.2:1 against the
   card behind it, so the four idle markers read as icons floating loose while
   the one filled marker read as the only node on the line. slate-100 is a
   quiet disc that is still a disc, and the icon on it measures 4.5:1. */
export const PIP_IDLE = `${ PIP_BASE } gmt-bg-slate-100 gmt-text-slate-500`;
export const PIP_NOW = `${ PIP_BASE } gmt-bg-brand gmt-text-white gmt-shadow-[0_2px_6px_-1px_rgba(24,128,56,0.45)]`;
/* Amber, not red. Nothing has failed and nothing is blocked, so this is the
   rail pointing at a choice that will disappoint at the end. It is the one
   state that replaces the step's icon, because "no account connected" is a more
   urgent fact about this step than what the step holds. */
export const PIP_WARN = `${ PIP_BASE } gmt-bg-[#FEF3C7] gmt-text-[#B45309] gmt-shadow-[inset_0_0_0_1px_#FADFA6]`;

export const RAIL_BODY = 'gmt-min-w-0 gmt-flex-1 gmt-pt-px';
export const RAIL_TOP = 'gmt-flex gmt-items-center gmt-gap-1.5';

/*
 * Colour and weight live in the state, size and shape in the base. See the note
 * over RAIL_BTN: a named colour in the base beats an arbitrary one in the
 * state, whatever order the class string is written in.
 *
 * Measured: slate-700 on white 10.7:1, #146C30 on the #F0FAF3 row 6.2:1,
 * #B45309 on that row 5.9:1. Every one clears AA for text.
 *
 * 19px of line, not `leading-tight`.
 *
 * `truncate` is `overflow: hidden`, and tight leading at 13.5px gives a 16.88px
 * line box against a font that paints 17.44px from the top of the box to the
 * bottom of a descender. So every name holding a p, g, y or q lost 0.56px off
 * the foot of it - "Page design" and "Name and platform" both, measured on the
 * canvas rather than guessed at. 19px clears it by half a pixel and costs two
 * pixels of row height.
 */
export const RAIL_NAME = 'gmt-min-w-0 gmt-truncate gmt-text-[13.5px] gmt-leading-[19px]';
/*
 * slate-700, which is what the note above always claimed and the value never
 * was. It sat at slate-800, the ink this plugin uses for content, on a list
 * that is navigation - so the four steps you are not on read as loud as the
 * fields you are filling in.
 *
 * Weight stays at 500. Dropping it to 400 is the obvious next move and it is
 * the wrong one: 500 against the 600 of the current step is what carries
 * selection in greyscale, and four steps at 400 start reading as unavailable
 * rather than as the four places you can click next.
 */
export const RAIL_NAME_IDLE = 'gmt-font-medium gmt-text-slate-700';
/*
 * Semibold, not bold. Weight is the half of this that is not colour - the row
 * has to read as chosen in greyscale - and 600 against the 500 the other rows
 * carry is a full step of the scale. 700 next to a 13.5px label was a shout.
 */
export const RAIL_NAME_NOW = 'gmt-font-semibold gmt-text-[#146C30]';

export const RAIL_HINT = 'gmt-block gmt-mt-[3px] gmt-text-[11.5px] gmt-leading-[15px]';
export const RAIL_HINT_IDLE = 'gmt-text-slate-500';
export const RAIL_HINT_NOW = 'gmt-text-[#146C30]';
export const RAIL_HINT_WARN = 'gmt-font-medium gmt-text-[#B45309]';

/*
 * Pills, for the widths where a 236px rail has stopped earning it.
 *
 * The same list and the same states, with the descriptions dropped: they are
 * what makes the rail worth its width, and the first thing that has to go when
 * it turns horizontal.
 *
 * The number in a grey disc is gone from here for the reason it is gone from
 * the rail, and nothing replaced it: the step's own icon sits directly beside
 * its name, at the pill's own colour. A disc around an icon inside a pill is
 * three nested shapes to draw one item.
 */
export const PILLS = 'gmt-wiz-pills gmt-flex gmt-gap-1.5 gmt-overflow-x-auto gmt-pb-3 xl:gmt-hidden';
export const PILL = `gmt-inline-flex gmt-items-center gmt-gap-2 gmt-flex-none gmt-h-[36px] gmt-px-3 gmt-rounded-lg gmt-border-0 gmt-text-[12.5px] gmt-cursor-pointer ${ MOTION_COLORS } ${ RING }`;
export const PILL_IDLE = 'gmt-bg-transparent gmt-font-medium gmt-text-slate-600 hover:gmt-bg-white hover:gmt-text-slate-900';
export const PILL_NOW = 'gmt-bg-[#F0FAF3] gmt-font-bold gmt-text-[#146C30] gmt-shadow-[inset_0_0_0_1px_#C6E9D0]';
export const PILL_WARN = 'gmt-bg-[#FFFBEB] gmt-font-semibold gmt-text-[#B45309] gmt-shadow-[inset_0_0_0_1px_#FADFA6]';
export const PILL_ICON = 'gmt-flex-none gmt-opacity-80';

/*
 * Back, Next and the primary, above the panel they act on.
 *
 * They were going to sit in a sticky footer under the card. Two reasons they
 * are up here instead. The row was empty space already, so it costs the form no
 * height. And the panel changes height between steps and whenever a conditional
 * group opens, so a control at the bottom moves every time it is pressed while
 * one up here stays exactly where the cursor left it.
 *
 * The primary is on every step rather than only on Review, because nothing
 * after Schedule is required. Making somebody walk to the end to reach the
 * button would invent an order the data does not have.
 *
 * The page's title sits in this row too, on the left, and that is the whole
 * reason the row reads as a header rather than as a stray pair of buttons.
 * With the title on its own line above, the buttons had a line to themselves
 * and nothing to their left - a 44px band of empty page with the two loudest
 * controls on the screen pinned to the far end of it. Measured, it also cost
 * 40px of height before the form began. One row carries both: what the screen
 * is on the left, what you can do about it on the right.
 *
 * No rule under the pair. There was one, and it drew a boundary the layout
 * already draws: a 22px title and a filled button, on a tinted page ground,
 * with two white cards starting below them. Nothing about that reads as
 * continuous, so a line announcing "this part has ended" was a third answer to
 * a question already answered twice. Space separates them now, which is what
 * space is for.
 */
export const TOPBAR = 'gmt-wiz-bar gmt-flex gmt-flex-wrap gmt-items-center gmt-justify-between gmt-gap-x-4 gmt-gap-y-3 gmt-mb-4';
export const TOPACTS = 'gmt-flex gmt-items-center gmt-gap-2 gmt-flex-none gmt-ml-auto';

/*
 * The title, keeping `.gmt-cm-title`'s size and colour and losing its margin.
 *
 * The class is still the one definition of the page title's type, so the
 * screens that have not moved to the wizard stay in step with this one; only
 * the 14px top margin it carries for a standalone heading is dropped, because
 * in the bar the row's own alignment places it. `gmt-m-0` is `.gmt-tw
 * .gmt-m-0` at (0,2,0) and outranks the class at (0,1,0).
 */
export const WIZ_TITLE = 'gmt-m-0 gmt-min-w-0 gmt-truncate';

/* Tinted rather than filled: moving forward is a lesser act than making the
   meeting, and two filled buttons in one row is two primaries. */
export const BTN_NAV = `gmt-inline-flex gmt-items-center gmt-gap-[7px] gmt-min-h-[44px] gmt-px-4 ${ R_CONTROL } gmt-border-0 gmt-bg-white gmt-text-slate-700 hover:gmt-text-slate-900 focus:gmt-text-slate-900 gmt-text-[13.5px] gmt-font-semibold gmt-cursor-pointer gmt-shadow-[inset_0_0_0_1px_#8492A6,0_1px_2px_0_rgba(15,23,42,0.04)] hover:gmt-bg-slate-50 active:gmt-bg-slate-100 ${ MOTION_COLORS } ${ RING }`;

export const BTN_BACK = `gmt-inline-flex gmt-items-center gmt-gap-[7px] gmt-min-h-[44px] gmt-px-3.5 ${ R_CONTROL } gmt-border-0 gmt-bg-transparent gmt-text-slate-600 hover:gmt-text-slate-900 gmt-text-[14px] gmt-font-medium gmt-cursor-pointer hover:gmt-bg-slate-100 ${ MOTION_COLORS } ${ RING }`;

/*
 * Capped, not stretched.
 *
 * A form column that grows with the window puts a 340px control an arbitrary
 * distance from its label, and the distance changes with the browser. 760px is
 * the label column plus the widest control plus the gutters, with enough left
 * over that the card does not read as tight.
 */
export const WIZ_SHELL = 'gmt-wiz-shell';

/*
 * The whole wizard, capped to what the two columns actually occupy.
 *
 * Without it the toolbar stretched to the window while the content stopped at
 * 1014px, so Create sat about 160px to the right of the card it acts on - far
 * enough that the button and the thing it creates stopped looking related.
 */
/*
 * A plain class, not a Tailwind cap, and the class is the point.
 *
 * The width used to be `gmt-max-w-[1014px]` here and nowhere else. Then the
 * Pro band in the footer had to end on the same edge as these cards, and that
 * band is printed by PHP into `#wpfooter` - it cannot import this file, and the
 * page it lands on is `page=goodmeet` whether you are looking at the wizard
 * or at All Meetings, so PHP cannot even tell which width to use.
 *
 * `.gmt-wiz` solves both. It carries the cap from `--gmt-wiz-w` in
 * create-meeting.css, and it is something the footer can ask about:
 * `#wpwrap:has(.gmt-wiz)` is true exactly when a wizard is on screen, which is
 * the condition, rather than a page slug that is true too often.
 *
 * One number, in one file, read by both. Copying 1014 into the stylesheet
 * beside it would have been quicker and would have drifted the first time this
 * column was retuned.
 */
export const WIZ_WRAP = 'gmt-wiz';
export const WIZ_RAIL_WRAP = 'gmt-hidden xl:gmt-block gmt-wiz-rail';

/* ---------------------------------------------------------------- nested -- */

/*
 * The one treatment for rows that exist only because a control above them is on.
 *
 * This is the plugin's nesting pattern, and every such group wears it: the ten
 * recurrence fields on Webex, the nine on Zoom, and equally the single row that
 * follows "Join before host". One row or ten, the grammar is the same, because
 * a reader who learns it once should not have to learn it again further down
 * the same card.
 *
 * Three signals, each doing a different job:
 *
 *   ground   slate-50, which separates the group from the card without
 *            dimming it the way a disabled surface would
 *   rail     2px of brand down the left, the same brand the switch above turns
 *            on, so the group and its cause read as one thing
 *   step     18px, taken out of the label column rather than added outside it,
 *            so labels move in and controls stay on the card's own column
 *
 * The rail used to be cut into segments. Every row draws its own top hairline
 * across the full width of the group, and those lines painted straight over the
 * rail, four times in the recurrence group - what should have been one edge
 * read as a dashed one. The step fixes that as a side effect: the rows now
 * begin 18px in, so nothing crosses the rail at all.
 *
 * The group's own top edge is #E2E8F0 rather than the #F1F5F9 the rows use.
 * That boundary separates two different kinds of thing, a control and what it
 * opened, so it carries slightly more weight than the boundary between two rows
 * of the same kind.
 *
 * Edges are inset shadows, not borders, for the reason every edge in this kit
 * is: Preflight is off, so a bare `border` utility sets a width against
 * `border-style: none` and computes to zero.
 *
 * There is no heading. Each of these groups sits directly under the control
 * that summons it, and that control is already named - "Repeats" then "HOW IT
 * REPEATS", "Registration required" then "SIGN-UPS" - so the heading was the
 * same word twice in two type styles.
 */
export const NEST = 'gmt-nest gmt-bg-slate-50 gmt-pl-[var(--gmt-nest-step)] gmt-py-1 gmt-shadow-[inset_2px_0_0_#188038,inset_0_1px_0_#E2E8F0]';

/* -------------------------------------------------------------- popovers -- */

/*
 * The floating panel behind the calendar, the time list and the option list.
 *
 * Its edge is an inset ring and its lift is two shadows: a tight one that
 * seats it on the surface and a wide soft one that separates it from the card
 * underneath. One shadow does one job or the other and looks like a sticker
 * either way.
 *
 * The radius is the panel radius, not the control radius. It is a surface that
 * floats above the card, so it belongs to the same family as the card rather
 * than to the input that opened it.
 */
export const POP_PANEL = `gmt-box-border gmt-bg-white ${ R_PANEL } gmt-p-1.5 gmt-shadow-[0_0_0_1px_rgba(15,23,42,0.08),0_2px_4px_-2px_rgba(15,23,42,0.12),0_16px_32px_-12px_rgba(15,23,42,0.28)]`;

/*
 * One row in a list panel. Colour, never a moving box: a row that changes size
 * on hover drags every row under it.
 *
 * No background on the base string. Every state below names its own, because a
 * base `bg-transparent` plus a state colour is not an override in this build:
 * Tailwind emits its utilities in its own order, arbitrary values ahead of the
 * named palette, so which of the two wins is not something the class string
 * gets to decide. The calendar's selected day was drawn white on white for
 * exactly this reason.
 */
const POP_ITEM_BASE = `gmt-flex gmt-items-center gmt-gap-2 gmt-w-full gmt-min-h-[34px] gmt-px-2.5 gmt-py-1.5 gmt-rounded-lg gmt-border-0 gmt-text-left gmt-text-[13.5px] gmt-leading-5 gmt-cursor-pointer ${ MOTION_COLORS }`;

export const POP_ITEM = `${ POP_ITEM_BASE } gmt-bg-transparent gmt-text-slate-700 hover:gmt-bg-slate-100 hover:gmt-text-slate-900`;

/* The keyboard's position in the list. Kept visually distinct from the chosen
   value, because they are two different facts and are usually on two
   different rows. */
export const POP_ITEM_ACTIVE = `${ POP_ITEM_BASE } gmt-bg-slate-100 gmt-text-slate-900`;

export const POP_ITEM_ON = `${ POP_ITEM_BASE } gmt-bg-[#F0FAF3] gmt-font-semibold gmt-text-[#146C30]`;

/*
 * A control that opens a panel: the date field, the time field, the listbox.
 *
 * Shaped exactly like an input, because it holds a value and takes a click in
 * the same place one does. The chevron and the value are laid out by the
 * component; this is the box around them.
 */
export const TRIGGER = `${ CONTROL_BASE } gmt-inline-flex gmt-items-center gmt-gap-2 gmt-min-h-10 gmt-py-2 gmt-pl-3 gmt-pr-2.5 gmt-text-left gmt-cursor-pointer ${ DISABLED }`;

export const TRIGGER_ON = 'gmt-shadow-[0_0_0_1px_#188038,0_0_0_3px_rgba(24,128,56,0.25)]';
