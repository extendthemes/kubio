import { svgIcons } from '@kubio/constants';
import Fuse from 'fuse.js';
import { sample } from 'lodash';

export const stringSimilarityAlt = (
	str1,
	str2,
	caseSensitive = true,
	substringLength = 2
) => {
	if ( ! caseSensitive ) {
		str1 = str1.toLowerCase();
		str2 = str2.toLowerCase();
	}

	if ( str1.length < substringLength || str2.length < substringLength )
		return 0;

	const map = new Map();
	for ( let i = 0; i < str1.length - ( substringLength - 1 ); i++ ) {
		const substr1 = str1.substr( i, substringLength );
		map.set( substr1, map.has( substr1 ) ? map.get( substr1 ) + 1 : 1 );
	}

	let match = 0;
	for ( let j = 0; j < str2.length - ( substringLength - 1 ); j++ ) {
		const substr2 = str2.substr( j, substringLength );
		const count = map.has( substr2 ) ? map.get( substr2 ) : 0;
		if ( count > 0 ) {
			map.set( substr2, count - 1 );
			match++;
		}
	}

	return (
		( match * 2 ) /
		( str1.length + str2.length - ( substringLength - 1 ) * 2 )
	);
};

const editDistance = ( s1, s2 ) => {
	s1 = s1.toLowerCase();
	s2 = s2.toLowerCase();

	const costs = new Array();
	for ( let i = 0; i <= s1.length; i++ ) {
		let lastValue = i;
		for ( let j = 0; j <= s2.length; j++ ) {
			if ( i === 0 ) costs[ j ] = j;
			else if ( j > 0 ) {
				let newValue = costs[ j - 1 ];
				if ( s1.charAt( i - 1 ) !== s2.charAt( j - 1 ) )
					newValue =
						Math.min(
							Math.min( newValue, lastValue ),
							costs[ j ]
						) + 1;
				costs[ j - 1 ] = lastValue;
				lastValue = newValue;
			}
		}
		if ( i > 0 ) costs[ s2.length ] = lastValue;
	}
	return costs[ s2.length ];
};

export const stringSimilarity = ( s1, s2, caseSensitive = true ) => {
	let longer = s1;
	let shorter = s2;
	if ( ! caseSensitive ) {
		s1 = s1.toLowerCase();
		s2 = s2.toLowerCase();
	}
	if ( s1.length < s2.length ) {
		longer = s2;
		shorter = s1;
	}
	const longerLength = longer.length;
	if ( longerLength === 0 ) {
		return 1.0;
	}
	return (
		( longerLength - editDistance( longer, shorter ) ) /
		parseFloat( longerLength )
	);
};

const containsString = ( first, second ) => {
	first = first.toLowerCase();
	second = second.toLowerCase();

	if ( first && first.includes( second ) ) {
		return true;
	}

	return false;
};

const compareSimilarity = ( strings, currentTargetString ) => {
	// check if targetStrings contains mainString
	const currentRatings = [];
	let currentRating = 0;

	for ( let i = 0; i < strings.length; i++ ) {
		if ( containsString( strings[ i ], currentTargetString ) ) {
			currentRating = 1;
		} else {
			currentRating = stringSimilarityAlt(
				strings[ i ],
				currentTargetString
			);
		}
		currentRatings.push( currentRating );
	}

	return Math.max( ...currentRatings );
};
const searchIconsByString = ( strings, icons, threshold ) => {
	let ratings = {};
	let bestRating = 0;

	for ( let i = 0; i < icons.length; i++ ) {
		const currentRating = compareSimilarity( strings, icons[ i ] );

		// ratings.push({ target: icons[i], rating: currentRating });

		if ( currentRating > bestRating ) {
			bestRating = currentRating;
			ratings = { target: icons[ i ], rating: currentRating };
		}
	}

	if ( ratings?.rating >= threshold ) {
		return ratings.target;
	}

	return false;
};

export const findIconByString = (
	strings,
	icons,
	defaultIcon = false,
	threshold = 0.8
) => {
	if ( strings.length === 0 ) {
		return defaultIcon;
	}

	strings = strings.map( ( el ) => el.trim() );
	const iconString = searchIconsByString( strings, icons, threshold );

	if ( iconString !== false ) {
		return iconString;
	}

	return defaultIcon;
};

const keywordsArray = ( iconSuggest, iconKeywords ) => {
	let keywords = [ iconSuggest ];
	if ( iconKeywords ) {
		keywords = keywords.concat( iconKeywords.split( ',' ) );
	}

	return keywords;
};

const getIconPack = ( currentIcon ) => {
	const delimiter = '/';
	const iconPackString = `font-awesome${ delimiter }`;

	if ( ! currentIcon || ! currentIcon.includes( delimiter ) ) {
		return iconPackString;
	}

	return currentIcon.split( delimiter )[ 0 ] + delimiter;
};

export const keywordsFilter = ( keywords ) => {
	return keywords
		.split( ',' )
		.map( ( s ) => s.replace( 'fa-', '' ).trim() )
		.map( ( s ) => {
			// if multiple words return just the first one
			if ( s.includes( '-' ) ) {
				return s.split( '-' ).shift();
			}
			return s;
		} );
};

const defaultIcon = ( iconPackString, skipIcons ) => {
	iconPackString = iconPackString.replace( '/', '' );
	const icons = {
		'font-awesome': [ 'check', 'star', 'compass', 'bell', 'cog' ],
		ionicons: [ 'checkmark', 'star', 'compass', 'ios-bell', 'ios-cog' ],
		'icons8-line-awesome': [ 'check', 'star', 'compass', 'bell', 'cog' ],
		'foundation-icons': [ 'check', 'star', 'compass' ],
		'material-icons': [ 'check', 'star' ],
		'simple-line-icons': [ 'check', 'star', 'compass', 'bell' ],
		typicons: [ 'input-checked-outline', 'star', 'compass', 'bell', 'cog' ],
		linea: [ 'arrows_check', 'basic_star', 'basic_compass', 'music_bell' ],
	};

	if ( icons.hasOwnProperty( iconPackString ) ) {
		const filteredIcons = icons[ iconPackString ].filter( ( icon ) => {
			return ! skipIcons.includes( `${ iconPackString }/${ icon }` );
		} );

		let icon = sample( filteredIcons );
		if ( ! icon ) {
			icon = sample( icons[ iconPackString ] );
		}

		return icon;
	}

	// return the font awesome as default
	return icons.fa[ 0 ];
};

const transformToIconName = ( iconPackString, icon ) => {
	return `${ iconPackString }${ icon }`;
};

const getIconList = ( iconPackString ) => {
	return (
		Object.keys( svgIcons )
			.filter( ( icon ) => icon.includes( iconPackString ) )
			.map( ( el ) => el.replace( iconPackString, '' ) )
			// filter out icons with the name shorter than three letters because there are some weird results
			.filter( ( el ) => el.length > 2 )
	);
};

export const searchForIcon = ( iconSuggest, iconKeywords, currentIcon ) => {
	const iconPackString = getIconPack( currentIcon );

	const icons = Object.keys( svgIcons )
		.filter( ( icon ) => icon.includes( iconPackString ) )
		.map( ( el ) => el.replace( iconPackString, '' ) )
		// filter out icons with the name shorter than three letters because there are some weird results
		.filter( ( el ) => el.length > 2 );

	let icon = findIconByString(
		keywordsArray( iconSuggest, iconKeywords ),
		icons
	);

	if ( icon === false ) {
		icon = defaultIcon( iconPackString );
	}

	return transformToIconName( iconPackString, icon );
};

// fuzzy search for icons with fuse caching for better performance
const fuseInstances = new Map();
export const fuzzySearchForIcon = (
	iconSuggest,
	currentIcon,
	skipIcons = []
) => {
	const iconPackString = getIconPack( currentIcon );

	let fuse = fuseInstances.has( iconPackString )
		? fuseInstances.get( iconPackString )
		: null;

	if ( ! fuse ) {
		const icons = getIconList( iconPackString );

		fuse = new Fuse( icons, {
			threshold: 0.5,
			location: 0,
			distance: 1,
			includeScore: true,
		} );

		fuseInstances.set( iconPackString, fuse );
	}

	const foundIcons = [];

	for ( let i = 0; i < iconSuggest.length; i++ ) {
		const searchIcon = fuse.search( iconSuggest[ i ] );
		if (
			searchIcon.length > 0 &&
			! skipIcons.includes(
				`${ iconPackString }${ searchIcon[ 0 ].item }`
			)
		) {
			foundIcons.push( searchIcon[ 0 ] );
		}
	}

	if ( foundIcons.length > 0 ) {
		const icon = foundIcons.reduce( function ( prev, current ) {
			return prev && prev.score < current.score ? prev : current;
		} );

		return transformToIconName( iconPackString, icon.item );
	}

	return transformToIconName(
		iconPackString,
		defaultIcon( iconPackString, skipIcons )
	);
};

export const getTheDefaultIcon = ( currentIcon, skipIcons = [] ) => {
	const iconPackString = getIconPack( currentIcon );
	const icon = defaultIcon( iconPackString, skipIcons );

	return transformToIconName( iconPackString, icon );
};
