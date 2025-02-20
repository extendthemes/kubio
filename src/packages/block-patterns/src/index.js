import {
	initializeGutentagPatterns,
	registerPattern,
	registerPatternCategory,
	registerVariation,
	useInitializeCloudPatterns,
} from './pattern-registry';

import './filters';
import './patterns/sections';
// import './patterns/headers';
// import './patterns/footers';

import { get, upperFirst } from 'lodash';
import {
	initFirebaseData,
	registerBlockVariationFromPreset,
} from './firebase-patterns';

// init variations for Gutenberg editor

if ( window.kubioBlockPatterns?.inGutenbergEditor ) {
	initFirebaseData( true );
}

const normalizeCategorySlug = ( category = '', removeNonAlpha = false ) => {
	category = category.replace( /\s\s+/, '-' ).replaceAll( ' ', '-' );

	if ( removeNonAlpha ) {
		category = category.replace( /[^a-z0-9\-]/gi, '' );
	}

	return category;
};
const getSectionSlugFromPattern = ( section ) => {
	const nameParts = ( section?.name || '' ).split( '/' );
	return get( nameParts, '2' );
};

const sectionCategoryToLabel = ( category ) => {
	switch ( category.toLowerCase() ) {
		case 'hero-accent':
			category = 'Hero Accent';
			break;
		case 'cta':
			category = 'Call to Action';
			break;
		case 'f.a.q.':
			category = 'F.A.Q.';
			break;
	}

	category = upperFirst( category.replace( /-/gim, ' ' ) );

	return category;
};

export {
	getSectionSlugFromPattern,
	initFirebaseData,
	initializeGutentagPatterns,
	normalizeCategorySlug,
	registerBlockVariationFromPreset,
	registerPattern,
	registerPatternCategory,
	registerVariation,
	sectionCategoryToLabel,
	useInitializeCloudPatterns,
};
