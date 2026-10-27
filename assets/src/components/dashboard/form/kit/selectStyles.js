/*
 * react-select, wearing the house control.
 *
 * The alternative-host field is the only react-select on the meeting form, and
 * it was the tallest thing on its card: 54px against the 40px every other
 * control keeps, with a 1px #d1dbe8 border where the rest of the kit draws a
 * ring, and a focus colour of #188038, which is a brand green this plugin does
 * not use.
 *
 * It was taking those from `select2Styles` in `Helpers.js`, which is shared
 * with the All Meetings filters and hardcodes `width: 400px`. Widening this
 * kit's rules into that function would have retuned a screen this pass is not
 * testing, so the meeting form gets its own object and All Meetings keeps
 * exactly what it had. Worth revisiting when that screen is next opened.
 *
 * Every value here is `kit/tokens.js` translated into the inline-style objects
 * react-select wants, because it renders its own class names and there is no
 * markup to hang a utility on. Where a number appears in both places it is the
 * same number, and the token file is the one that decides it.
 *
 * Measured, all on white: ink #0F172A 17.9:1, placeholder #64748B 4.8:1, and
 * the chip's #146C30 on #F0FAF3 6.2:1. The chip pair is the brand tint the Kind
 * buttons and the current step already use.
 */

const RING_REST = '0 0 0 1px #8492A6, 0 1px 2px 0 rgba(15,23,42,0.04)';
const RING_HOVER = '0 0 0 1px #64748B, 0 1px 2px 0 rgba(15,23,42,0.04)';
const RING_FOCUS = '0 0 0 1px #188038, 0 0 0 3px rgba(24,128,56,0.25)';

export default function selectStyles() {
	return {
		control: ( base, state ) => ( {
			...base,
			minHeight: '40px',
			borderRadius: '8px',

			/* Preflight is off, so the edge is a shadow like every other control
			   here. `border: 0` rather than a colour, or react-select's own 1px
			   would still take up space in the box. */
			border: 0,
			backgroundColor: '#fff',
			boxShadow: state.isFocused ? RING_FOCUS : RING_REST,
			cursor: 'pointer',
			transition: 'box-shadow 150ms cubic-bezier(0.4,0,0.2,1)',
			'&:hover': { boxShadow: state.isFocused ? RING_FOCUS : RING_HOVER },
		} ),

		/* Zero vertical padding: react-select's own input row is already 40px, and
		   anything added here stacks on top of the control's min-height. It measured
		   46px against a card of 40s before this came out. */
		valueContainer: ( base ) => ( { ...base, padding: '0 10px', gap: '4px' } ),

		placeholder: ( base ) => ( { ...base, margin: 0, color: '#64748B', fontSize: '14px' } ),

		input: ( base ) => ( { ...base, margin: 0, padding: 0, color: '#0F172A', fontSize: '14px' } ),

		singleValue: ( base ) => ( { ...base, margin: 0, color: '#0F172A', fontSize: '14px' } ),

		/* One chip per host, in the brand tint rather than react-select's grey,
		   so a chosen person reads as chosen and not as disabled. */
		multiValue: ( base ) => ( {
			...base,
			margin: 0,
			borderRadius: '6px',
			backgroundColor: '#F0FAF3',
		} ),

		multiValueLabel: ( base ) => ( {
			...base,
			padding: '3px 2px 3px 8px',
			color: '#146C30',
			fontSize: '12.5px',
			fontWeight: 600,
		} ),

		multiValueRemove: ( base ) => ( {
			...base,
			borderRadius: '0 6px 6px 0',
			paddingLeft: '4px',
			paddingRight: '6px',
			color: '#146C30',
			cursor: 'pointer',
			'&:hover': { backgroundColor: '#E6F6EB', color: '#0F5A27' },
		} ),

		/* The vertical rule between the chevron and the text is one more line on
		   a control that already has an edge. */
		indicatorSeparator: () => ( { display: 'none' } ),

		dropdownIndicator: ( base ) => ( {
			...base,
			padding: '0 8px',
			color: '#64748B',
			'&:hover': { color: '#0F172A' },
		} ),

		clearIndicator: ( base ) => ( {
			...base,
			padding: '0 4px',
			color: '#64748B',
			cursor: 'pointer',
			'&:hover': { color: '#B42318' },
		} ),

		/* The panel radius, not the control radius: this is a surface that floats
		   over the card, and R_PANEL is what the kit gives those. */
		menu: ( base ) => ( {
			...base,
			marginTop: '6px',
			borderRadius: '10px',
			border: 0,
			overflow: 'hidden',
			boxShadow: '0 0 0 1px rgba(15,23,42,0.08), 0 12px 28px -8px rgba(15,23,42,0.22)',

			/* Over the sticky toolbar, which sits at 20. A menu that opens behind
			   the header is the one place this control cannot afford to lose. */
			zIndex: 30,
		} ),

		/* Menus render in a portal on <body> so a card's overflow cannot clip
		   them; this keeps the portal above wp-admin's toolbar (99999). */
		menuPortal: ( base ) => ( { ...base, zIndex: 100000 } ),

		menuList: ( base ) => ( { ...base, padding: '4px' } ),

		option: ( base, state ) => ( {
			...base,
			borderRadius: '6px',
			padding: '8px 10px',
			fontSize: '14px',
			cursor: 'pointer',
			backgroundColor: state.isSelected ? '#F0FAF3' : ( state.isFocused ? '#F1F5F9' : 'transparent' ),
			color: state.isSelected ? '#146C30' : '#0F172A',
			fontWeight: state.isSelected ? 600 : 400,
			'&:active': { backgroundColor: '#E2E8F0' },
		} ),

		noOptionsMessage: ( base ) => ( { ...base, fontSize: '13.5px', color: '#64748B' } ),
	};
}
