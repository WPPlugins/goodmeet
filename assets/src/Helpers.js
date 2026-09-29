const config = Object.assign({}, window.goodmeetMeetingsData);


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

