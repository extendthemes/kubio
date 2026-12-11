export const stringSimilarity = ( first, second, caseSensitivity = false ) => {
	first = first.replace( /\s+/g, '' );
	second = second.replace( /\s+/g, '' );

	if ( ! caseSensitivity ) {
		first = first.toLowerCase();
		second = second.toLowerCase();
	}

	if ( first === second ) {
		return 1;
	}
	if ( first.length < 2 || second.length < 2 ) {
		return 0;
	}

	const firstBigrams = new Map();
	for ( let i = 0; i < first.length - 1; i++ ) {
		const bigram = first.substring( i, i + 2 );
		const count = firstBigrams.has( bigram )
			? firstBigrams.get( bigram ) + 1
			: 1;

		firstBigrams.set( bigram, count );
	}

	let intersectionSize = 0;
	for ( let i = 0; i < second.length - 1; i++ ) {
		const bigram = second.substring( i, i + 2 );
		const count = firstBigrams.has( bigram )
			? firstBigrams.get( bigram )
			: 0;

		if ( count > 0 ) {
			firstBigrams.set( bigram, count - 1 );
			intersectionSize++;
		}
	}

	return ( 2.0 * intersectionSize ) / ( first.length + second.length - 2 );
};

const containsString = ( first, second ) => {
	first = first.toLowerCase();
	second = second.toLowerCase();

	if ( first && first.includes( second ) ) {
		return true;
	}

	return false;
};

export const findPagePurpose = (
	mainString,
	targetStrings,
	defaultSection,
	threshold = 0.8
) => {
	const ratings = [];
	let bestMatchIndex = 0;

	for ( let i = 0; i < targetStrings.length; i++ ) {
		const currentTargetString = targetStrings[ i ];
		let currentRating = 0;

		// check if targetStrings contains mainString
		if ( containsString( mainString, currentTargetString ) ) {
			currentRating = 1;
		} else {
			currentRating = stringSimilarity( mainString, currentTargetString );
		}

		ratings.push( { target: currentTargetString, rating: currentRating } );

		if ( currentRating > ratings[ bestMatchIndex ].rating ) {
			bestMatchIndex = i;
		}
	}
	const bestMatch = ratings[ bestMatchIndex ];

	if ( bestMatch.rating >= threshold ) {
		return bestMatch.target;
	}

	return defaultSection;
};
