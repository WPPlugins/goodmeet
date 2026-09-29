import React, { useRef } from 'react';

/*
 * The tab strip, with the semantics it was only pretending to have.
 *
 * What it was: four `<div>`s. The first carried nothing at all - no role, no
 * tabindex, no key handler - so the tab a visitor lands on was the one tab a
 * keyboard could not reach. The other three were `role="button"` with
 * `aria-pressed`, which announces "Configurations, button, pressed" and never
 * says these four are a set, which one of them you are in, or that a panel
 * below belongs to any of them.
 *
 * What it is now: a real `tablist`. The pattern is worth naming because it is
 * the part people usually miss - a tab strip is ONE tab stop, not four. Tab
 * enters the strip on the selected tab, the arrows move between them, and Tab
 * again leaves for the panel. That is the roving tabindex below: the selected
 * tab is 0, the rest are -1.
 *
 * @param {Object}   props
 * @param {Array}    props.tabs     [{ id, label }] in reading order.
 * @param {string}   props.active   Currently selected id.
 * @param {Function} props.onChange Called with the id to select.
 * @param {string}   props.idPrefix Unique per screen, so two tab strips on one
 *                                  page cannot mint the same element ids.
 * @param {string}   [props.label]  Accessible name for the strip itself.
 */
const MhTabs = ( { tabs, active, onChange, idPrefix, label } ) => {
	const refs = useRef( {} );

	const move = ( toIndex ) => {
		const next = tabs[ ( toIndex + tabs.length ) % tabs.length ];

		if ( ! next ) {
			return;
		}

		onChange( next.id );

		/*
		 * Focus follows selection, which is what the arrow keys are for. Without
		 * this the selection moves and the focus ring stays behind, so a
		 * keyboard user loses their place on the first press.
		 */
		const el = refs.current[ next.id ];

		if ( el ) {
			el.focus();
		}
	};

	const onKeyDown = ( event ) => {
		const i = tabs.findIndex( ( t ) => t.id === active );

		if ( 0 > i ) {
			return;
		}

		const keys = {
			ArrowRight: () => move( i + 1 ),
			ArrowLeft: () => move( i - 1 ),
			Home: () => move( 0 ),
			End: () => move( tabs.length - 1 ),
		};

		if ( keys[ event.key ] ) {
			event.preventDefault();
			keys[ event.key ]();
		}
	};

	return (
		<div className="tab" role="tablist" aria-label={ label } onKeyDown={ onKeyDown }>
			{ tabs.map( ( tab ) => {
				const selected = tab.id === active;

				return (
					<button
						key={ tab.id }
						type="button"
						role="tab"
						id={ `${ idPrefix }-tab-${ tab.id }` }
						aria-controls={ `${ idPrefix }-panel-${ tab.id }` }
						aria-selected={ selected }

						/* One tab stop for the whole strip. */
						tabIndex={ selected ? 0 : -1 }
						ref={ ( el ) => { refs.current[ tab.id ] = el; } }
						className={ `tab-item${ selected ? ' active' : '' }` }
						onClick={ () => onChange( tab.id ) }
					>
						{ tab.label }
					</button>
				);
			} ) }
		</div>
	);
};

/*
 * The panel the selected tab controls.
 *
 * `aria-labelledby` is what ties the two together - without it the tab names a
 * panel that never claims the name back, and a screen reader moving into the
 * content has no idea what it is inside.
 */
export const MhTabPanel = ( { id, idPrefix, children } ) => (
	<div
		role="tabpanel"
		id={ `${ idPrefix }-panel-${ id }` }
		aria-labelledby={ `${ idPrefix }-tab-${ id }` }
		tabIndex={ 0 }
	>
		{ children }
	</div>
);

export default MhTabs;
