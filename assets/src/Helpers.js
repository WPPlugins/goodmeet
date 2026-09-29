const config = Object.assign({}, window.goodmeetMeetingsData);


/**
 * A string from the localized `strings` bag.
 *
 * The bag is built by `Goodmeet_Translate::strings()` and localized onto
 * `goodmeetMeetingsData` in Goodmeet_Assets. Returns undefined for a key the
 * bag does not carry, which renders as nothing rather than throwing.
 *
 * @param {string} key Key in the strings bag.
 * @return {string|undefined} The translated string.
 */
export function langString(key) {
    return (config.strings || {})[key];
}

export function isLicenseActive() {
    return config.license;
}

export function isProActive() {
	return config.active;
}

export function isValidEmail(value) {
    if (typeof value !== 'string') return false;
    // Simple, permissive regex; final validation happens server-side.
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export const select2Styles = () => {
    return {
        control: (provided, state) => ({
            ...provided,
            width: '400px',
            borderRadius: '8px',
            border: state.isFocused ? "1px solid #997eff" : "1px solid #d1dbe8",
            boxShadow: state.isFocused ? "none" : "none",
            cursor: 'pointer',
            '&:hover': {
                border: "1px solid #997eff",
                boxShadow: "none"
            },
            
        }),
        menu: (provided) => ({
            ...provided,
            width: '400px',
            cursor: 'pointer',
        }),
        option: (provided, state) => ({
            ...provided,
            cursor: 'pointer', // Add cursor pointer
        }),
        singleValue: (provided) => ({
            ...provided,
            cursor: 'pointer', // Add cursor pointer
        }),
    };
};

/**
 * Copy text to the clipboard.
 *
 * `document.execCommand( 'copy' )` on its own is the wrong shape twice over: it is
 * deprecated, and it is synchronous, so a caller cannot tell a real failure from a
 * browser that quietly refused. But it cannot simply be replaced either -
 * `navigator.clipboard` does not exist outside a secure context, and plenty of
 * wp-admin installs are served over plain http, which is every local development
 * site. So: the supported API first, the textarea only when there is no other way.
 *
 * The textarea is positioned off-screen rather than dropped into the flow. Appending
 * a visible one and calling `select()` scrolls the page to the bottom, which is what
 * the copy buttons on the platform tabs have been doing.
 *
 * @param {string} text What to copy.
 * @return {Promise<boolean>} Whether it succeeded.
 */
export function copyToClipboard( text ) {
	const value = String( null === text || undefined === text ? '' : text );

	const legacy = () => {
		const field = document.createElement( 'textarea' );

		field.value = value;
		field.setAttribute( 'readonly', '' );
		field.style.position = 'fixed';
		field.style.top = '-1000px';
		field.style.opacity = '0';
		document.body.appendChild( field );
		field.select();

		let ok = false;

		try {
			ok = document.execCommand( 'copy' );
		} catch ( error ) {
			ok = false;
		}

		document.body.removeChild( field );

		return ok;
	};

	if ( navigator.clipboard && navigator.clipboard.writeText ) {
		return navigator.clipboard
			.writeText( value )
			.then( () => true )
			.catch( () => legacy() );
	}

	return Promise.resolve( legacy() );
}
