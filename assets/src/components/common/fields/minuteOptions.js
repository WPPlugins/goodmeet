/*
 * Minute choices for a meeting's length: 0, 15, 30, 45, plus the saved value
 * when it is something else (older meetings were made with 40), so the select
 * always shows what will be sent to Google.
 */
const minuteOptions = ( current ) => {
	const minutes = [ 0, 15, 30, 45 ];
	const value = parseInt( current, 10 );

	if ( ! Number.isNaN( value ) && value >= 0 && value < 60 && ! minutes.includes( value ) ) {
		minutes.push( value );
		minutes.sort( ( a, b ) => a - b );
	}

	return minutes.map( ( minute ) => ( { value: minute, label: String( minute ) } ) );
};

export default minuteOptions;
