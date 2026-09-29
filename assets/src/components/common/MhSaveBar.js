import React from 'react';
import { langString } from '../../Helpers';
import SaveBar, { useDirtyState, defaultFormatValue, defaultResolveLabel } from './SaveBar';

const { _n, sprintf } = wp.i18n;

/**
 * GoodMeet's adapter for the shared SaveBar.
 *
 * Everything project-specific lives here and nowhere else: the translated
 * strings, the brand colour, the class name of this admin's form rows, and the
 * fact that the five platform screens save through their own `<form>` rather
 * than through a callback.
 *
 * The bar itself is in ./SaveBar and knows none of that, which is the point of
 * the split - it was previously one component with its styling spread across
 * twenty blocks of a 1300-line shared stylesheet, so moving it meant hunting
 * the rules and changing it meant hoping nothing else used them.
 *
 * The props this takes have not changed, so the five settings screens did not
 * need touching.
 *
 * @param {Object}   props
 * @param {Object}   props.formData  Live form state.
 * @param {boolean}  props.isSaving  Whether a save is in flight.
 * @param {boolean}  props.isLoading Whether the form is still being fetched.
 * @param {number}   props.savedAt   Bumped by the parent when a save succeeds.
 * @param {Function} props.onDiscard Called with the baseline to put the form back.
 * @param {Function} [props.onSave] Save handler, for a screen with no form to
 *                                   submit through. Given one, the bar renders a
 *                                   plain button instead of a submit. Return false
 *                                   and bump `savedAt` on success, so the bar
 *                                   confirms once and only when the save landed.
 * @param {string[]} props.ignore    Keys the bar must not count. The credential
 *                                   fields are committed by their own card, so
 *                                   a bar offering to save them would be a
 *                                   second answer to a question already asked.
 */
const MhSaveBar = ( { formData, isSaving, isLoading, savedAt, onDiscard, onSave, ignore = [] } ) => {
	const { changes, baseline, commit } = useDirtyState( formData, {
		ready: ! isLoading,
		ignore,

		/*
		 * This admin wraps every label+control pair in `.gmt-form-group`. The
		 * shared default already looks for that class, but naming it here is
		 * what stops a rename in this plugin silently degrading the change list
		 * to prettified state keys in a component that cannot know about it.
		 */
		resolveLabel: ( key ) => defaultResolveLabel( key, [ '.gmt-form-group' ] ),

		formatValue: ( value ) => defaultFormatValue( value, {
			on: langString( 'sb_on' ),
			off: langString( 'sb_off' ),
			empty: langString( 'sb_empty' ),
		} ),
	} );

	/*
	 * Leaving the page with work on the bar asks first.
	 *
	 * Nothing here has ever been written without pressing Save, and a reload
	 * has always thrown the edits away - correctly, because they were never
	 * committed. What was missing was anybody saying so. The browser's own
	 * dialog is the one place a warning cannot be missed on the way out, and it
	 * is the only guard available to this screen: the admin runs on a hash
	 * router with no navigation blocker, so an in-app move to another platform
	 * still cannot be intercepted.
	 *
	 * Registered only while something is unsaved. A listener left attached with
	 * nothing to lose is how a settings page ends up interrupting every reload.
	 */
	React.useEffect( () => {
		if ( 0 === changes.length ) {
			return undefined;
		}

		const confirmLeave = ( event ) => {
			event.preventDefault();

			/* Chrome ignores the string and shows its own wording; older
			   browsers need a non-empty value to show anything at all. */
			event.returnValue = '';

			return '';
		};

		window.addEventListener( 'beforeunload', confirmLeave );

		return () => window.removeEventListener( 'beforeunload', confirmLeave );
	}, [ changes.length ] );

	/* A save that lands is the new starting point, which is what hides the bar. */
	const seen = React.useRef( 0 );

	React.useEffect( () => {
		if ( savedAt && savedAt !== seen.current ) {
			seen.current = savedAt;
			commit( formData );
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ savedAt ] );

	if ( isLoading ) {
		return null;
	}

	return (
		<SaveBar
			changes={ changes }
			saving={ isSaving }
			savedSignal={ savedAt }
			onDiscard={ onDiscard ? () => onDiscard( baseline ) : undefined }
			onSave={ onSave }
			accent="#085df2"
			labels={ {
				save: langString( 'sb_save' ),
				saving: langString( 'saving' ),
				discard: langString( 'sb_discard' ),
				listTitle: langString( 'sb_unsaved' ),

				/* Functions, so WordPress' own plural rules apply rather than a
				   ternary on the word. */
				unsaved: ( n ) => sprintf(
					/* translators: %d: number of unsaved settings. */
					_n( '%d unsaved change', '%d unsaved changes', n, 'goodmeet' ),
					n
				),
				saved: ( n ) => sprintf(
					/* translators: %d: number of settings saved. */
					_n( '%d change saved', '%d changes saved', n, 'goodmeet' ),
					n
				),
				reverted: ( n ) => sprintf(
					/* translators: %d: number of settings put back. */
					_n( '%d change reverted', '%d changes reverted', n, 'goodmeet' ),
					n
				),
			} }
		/>
	);
};

export default MhSaveBar;
