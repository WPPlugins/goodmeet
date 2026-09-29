/*
 * The plugin's Tailwind primitives, in one place.
 *
 * The focus ring, the two radii, the panel surface and the motion pair. Every
 * screen built on utilities imports them from here rather than restating them,
 * because copies that agree today are copies that disagree after the next
 * change, and the disagreement shows up as a screen whose corners are two
 * pixels rounder than the one beside it in the menu.
 *
 * Scoping, for anything built on these: `important: '.gmt-tw'` in
 * tailwind.config.js emits every utility as `.gmt-tw .gmt-*` at specificity
 * (0,2,0), which is what lets a white button label survive wp-admin's own
 * `a:active, a:focus, a:hover { color: <scheme blue> }` at (0,1,1). The element
 * carrying `gmt-tw` cannot style itself, so a screen opens with a bare
 * `<div className="gmt-tw">` and puts its layout one element in.
 *
 * Contrast, measured on white unless noted: slate-900 #0F172A 17.85:1,
 * slate-700 #334155 10.35:1, slate-600 #475569 7.46:1, slate-500 #64748B
 * 4.76:1, brand #085DF2 5.44:1, white on brand 5.44:1, edge #8492A6 3.16:1 as a
 * control boundary, where WCAG asks 3:1.
 */

/* ------------------------------------------------------------------ focus -- */

/*
 * `focus-visible` rather than `focus`, so a mouse click does not leave a ring
 * behind it and a keyboard user still gets one. Offset by 2px so the ring reads
 * as a ring rather than as a thicker border.
 */
export const RING =
	'focus-visible:gmt-outline focus-visible:gmt-outline-2 focus-visible:gmt-outline-offset-2 focus-visible:gmt-outline-brand';

/* ----------------------------------------------------------------- radius -- */

export const R_CONTROL = 'gmt-rounded-[10px]';
export const R_PANEL = 'gmt-rounded-[14px]';

/* ----------------------------------------------------------------- motion -- */

/*
 * 150ms, which is what every other screen in the plugin transitions at and well
 * inside the Doherty threshold. Both carry the reduced-motion escape, because a
 * transition written without one is the bug that gets found later.
 */
export const MOTION = 'gmt-transition gmt-duration-150 gmt-ease-out motion-reduce:gmt-transition-none';
export const MOTION_COLORS = 'gmt-transition-colors gmt-duration-150 gmt-ease-out motion-reduce:gmt-transition-none';

/* --------------------------------------------------------------- surfaces -- */

/*
 * The panel: an inset hairline and one very soft drop.
 *
 * The hairline is a shadow, not a border and not a ring. A soft drop shadow
 * alone goes mushy at the edge against a pale ground, a real border stacks a
 * second hard edge on the ramp, and an inset shadow costs no layout, so a
 * panel's outer size is its content's size.
 *
 * It also sidesteps a trap. Preflight is off - it has to be, or Tailwind's
 * reset strips wp-admin's own chrome - and Preflight is what sets
 * `border-style: solid`. A bare `border` utility then sets a width against a
 * style of `none` and computes to 0px, so a card written that way is
 * borderless and nobody notices until it is measured. An inset shadow cannot
 * fail that way.
 */
export const PANEL = `${ R_PANEL } gmt-bg-white gmt-shadow-[inset_0_0_0_1px_rgba(15,23,42,0.07),0_1px_2px_rgba(15,23,42,0.04)]`;

export const CARD = PANEL;
export const CARD_FLUSH = `${ PANEL } gmt-overflow-hidden`;
