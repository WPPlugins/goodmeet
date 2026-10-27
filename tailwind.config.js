/** @type {import('tailwindcss').Config} */

/*
 * Tailwind, embedded in wp-admin.
 *
 * Three settings below are what make that safe, and none of them is optional.
 *
 * `preflight: false` - Tailwind's reset strips `button`, `input`, `select`, `a` and
 * `h1`-`h6` back to unstyled. Inside wp-admin those elements are the admin's own chrome,
 * so Preflight is not a style choice, it is a broken sidebar and unreadable notices on
 * every screen this plugin registers.
 *
 * `prefix` - every utility is `gmt-*`, so nothing this file emits can collide with a
 * class WordPress, a theme, or another plugin already uses.
 *
 * `important: '.gmt-tw'` - the specificity fix, and the reason a scoping selector is
 * used rather than `important: true`. WordPress ships
 * `a:active, a:focus, a:hover { color: <scheme blue> }` at specificity (0,1,1); a bare
 * `.gmt-text-white` at (0,1,0) loses to it, and a white button label silently turns blue
 * on hover. Scoped, the same utility is `.gmt-tw .gmt-text-white` at (0,2,0) and wins.
 * Because it adds no `!important`, plugin SCSS can still override a utility deliberately.
 *
 * The cost of the scope: a utility needs a `.gmt-tw` ancestor, so the wrapper carrying
 * that class cannot style itself. Open each Tailwind screen with a bare
 * `<div className="gmt-tw">` and put the layout on its child.
 */
module.exports = {
  prefix: 'gmt-',
  important: '.gmt-tw',
  content: [
    './assets/src/**/*.{js,jsx}',
  ],
  corePlugins: {
    preflight: false, // don't reset WP admin styles
  },
  theme: {
    extend: {
      /*
       * The brand ramp, mirroring assets/src/scss/settings/_tw.scss so the two
       * styling systems cannot drift apart. A handful of ported screens still
       * carry SCSS that reads those variables, so both copies are live and a
       * change here needs the same change there. #188038 is the GoodMeet green
       * (docs/brand/tokens/tailwind-brand.js) - 5.02:1 on white, both as text
       * and behind white text. On the 100 wash (#E6F6EB) it is 4.48:1, so small
       * brand text on a wash uses 700 (#146C30, 5.83:1 there).
       */
      colors: {
        brand: {
          50: '#F0FAF3',
          100: '#E6F6EB',
          200: '#A8DDB8',
          500: '#188038',
          600: '#188038',
          700: '#146C30',
          800: '#0F5A27',
          DEFAULT: '#188038',
        },
        'brand-hover': '#146C30',
        // Sunshine: one highlight per screen at most; text on it is ink, never white.
        'brand-sun': '#FBBC04',

        /*
         * The boundary of a control the reader can act on: a select, an input.
         * 3.16:1 on white and 3.02:1 on slate-50, which is the lightest neutral that
         * still clears the 3:1 WCAG asks of a UI boundary. Tailwind's own slate-300
         * measures 1.48:1 and slate-400 measures 2.56:1, so both fail here. Card
         * hairlines stay on slate-200: they separate surfaces rather than telling
         * anybody where a control begins.
         */
        edge: '#8492A6',
      },
      fontFamily: {
        /*
         * The system UI stack, deliberately. WordPress.org forbids loading assets from a
         * third-party CDN, Google Fonts included, so the type has to earn its character
         * from scale, weight and tracking rather than from a face.
         */
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', '"SF Mono"', 'Menlo', 'Consolas', '"Liberation Mono"', 'monospace'],
      },
      boxShadow: {
        /* Two soft layers rather than one heavy drop. A single dark shadow is what makes
           a card look like it came from 2014. */
        card: '0 1px 2px 0 rgba(15, 23, 42, 0.05), 0 1px 3px 0 rgba(15, 23, 42, 0.06)',
        lift: '0 2px 4px -2px rgba(15, 23, 42, 0.06), 0 4px 8px -2px rgba(15, 23, 42, 0.08)',
        float: '0 4px 6px -4px rgba(15, 23, 42, 0.08), 0 10px 20px -5px rgba(15, 23, 42, 0.12)',
        brand: '0 1px 2px 0 rgba(24, 128, 56, 0.22), 0 4px 10px -3px rgba(24, 128, 56, 0.38)',
        'brand-lift': '0 2px 4px 0 rgba(24, 128, 56, 0.24), 0 8px 18px -4px rgba(24, 128, 56, 0.44)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      keyframes: {
        'gmt-rise': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'none' },
        },
        /* The live dot's ring. Four seconds reads as a pulse; anything quicker reads as
           a blink and pulls the eye away from the address beside it. */
        'gmt-breathe': {
          '0%': { opacity: '0.55', transform: 'scale(0.6)' },
          '60%, 100%': { opacity: '0', transform: 'scale(2.1)' },
        },
        'gmt-pop': {
          '0%, 100%': { transform: 'scale(1)' },
          '45%': { transform: 'scale(1.08)' },
        },
        /* The wizard. A backdrop fades and the panel arrives from slightly below:
           two motions reading as one object being placed, not a box appearing. */
        'gmt-fade': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'gmt-panel': {
          from: { opacity: '0', transform: 'translateY(10px) scale(0.985)' },
          to: { opacity: '1', transform: 'none' },
        },
        /* The success mark on the last step. It overshoots once, because the
           peak-end rule says the beat people remember is the last one. */
        'gmt-stamp': {
          '0%': { opacity: '0', transform: 'scale(0.4)' },
          '60%': { opacity: '1', transform: 'scale(1.12)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        /*
         * 240ms, inside the Doherty threshold. Past ~260ms an interface starts reading as
         * slow rather than smooth.
         *
         * No `both`, and that is load-bearing rather than a tidy-up.
         *
         * `animation-fill-mode: both` keeps the last keyframe applied after the
         * animation ends, and the last keyframe here sets `transform`. A filled
         * `transform: none` computes to the identity matrix rather than to
         * `none`, and any computed transform other than `none` creates a
         * stacking context. So every card carrying `animate-rise` stayed a
         * stacking context for the life of the page, and an absolutely
         * positioned popover inside one could never rise above the card that
         * follows it however high its z-index went: the open host dropdown on
         * Zoom Reports was painted under the results panel, sliced off at the
         * panel's top edge.
         *
         * Measured in the page: with `both`, `document.elementFromPoint()` at
         * the panel's own bottom edge returned the results card; without it,
         * the panel. The animation looks identical either way, because there is
         * no `animation-delay` anywhere in this codebase for the backwards half
         * of `both` to matter to, and the forwards half only restates values
         * the element already has at rest.
         *
         * The three below keep `both` deliberately: `fade` and `stamp` animate
         * opacity, and `panel` is itself the topmost layer of a dialog.
         */
        rise: 'gmt-rise 240ms cubic-bezier(0.2, 0.8, 0.25, 1)',
        breathe: 'gmt-breathe 4s ease-out infinite',
        pop: 'gmt-pop 320ms cubic-bezier(0.2, 0.9, 0.3, 1.4)',
        fade: 'gmt-fade 160ms ease-out both',
        panel: 'gmt-panel 220ms cubic-bezier(0.2, 0.8, 0.25, 1) both',
        stamp: 'gmt-stamp 420ms cubic-bezier(0.2, 0.8, 0.3, 1.2) both',
      },
    },
  },
  plugins: [],
};
