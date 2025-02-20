import {
	getSectionSlugFromPattern,
	normalizeCategorySlug,
} from '@kubio/block-patterns';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { select } from '@wordpress/data';
import _, { castArray, difference, find, get, isEmpty, sample } from 'lodash';
import { getBackendData, isPatternAvailableInCurrentTheme } from '@kubio/utils';
import { Log } from '@kubio/log';
import { getSectionCloudCategory } from './utils';

const excludedSections = [ 'blank-section' ];

const shouldExcludeItem = (
	item,
	exclude = [],
	excludeSectionWithBackground = false
) => {
	const patternSlug = getSectionSlugFromPattern( item );
	const excludeIt =
		isExcludedSection( patternSlug ) || exclude.includes( patternSlug );

	if ( excludeSectionWithBackground === true ) {
		return excludeIt || sectionHasBgImage( item.content[ 1 ] );
	}

	return excludeIt;
};
const isAyReadyPattern = ( pattern ) => {
	const internalTags = pattern?.internalTags || [];

	return internalTags.includes( 'ai-ready' );
};

const findPattern = ( category = '*', options = {} ) => {
	const {
		tag,
		exclude,
		excludeWithTags = [],
		excludeSectionWithBackground,
		findBy = null,
		skippableTags = [],
		skipSlug = [],
		skipIds = [],
		returnAll = false,
	} = _.merge(
		{
			exclude: [],
			excludeSectionWithBackground: false,
			tag: null,
		},
		options
	);
	category = normalizeCategorySlug( category );
	const tagsArray = castArray( tag ).filter( Boolean );
	let namesToSkip = skipSlug;

	const tagsToSkip = [ ...skippableTags ];

	const cloudCategory = getSectionCloudCategory( category );

	switch ( cloudCategory ) {
		case 'contact':
			// leave the form available to be selected
			excludeWithTags.push(
				'contact-info',
				'contact-map' /* , 'contact-form' */
			);
			break;
		case 'contact-info':
		case 'contact-map':
		case 'contact-form':
			if ( ! tagsArray.includes( cloudCategory ) ) {
				tagsArray.push( cloudCategory );
				skippableTags.push( cloudCategory );
			}
			category = 'kubio-content/contact';

			break;
	}

	const patterns = select( blockEditorStore )
		.getSettings()
		.__experimentalBlockPatterns.filter(
			( pattern ) => pattern.isGutentagPattern
		);

	if ( findBy ) {
		const found = find(
			patterns.filter( ( pattern ) => {
				let result = ! pattern.isProOnFree;


				return result;
			} ),
			findBy
		);

		if ( ! found ) {
			Log.warn( `Unable to find by`, findBy );
		}

		return found;
	}

	const patternFilter = ( pattern, skipTagsCheck = [] ) => {
		let hasCategory = category === '*';

		if ( skipIds.includes( pattern.cloudPresetId ) ) {
			return false;
		}

		if ( namesToSkip.includes( pattern.name ) ) {
			return false;
		}

		if ( ! hasCategory ) {
			hasCategory = pattern.categories.find(
				( cat ) => category === normalizeCategorySlug( cat )
			);
		}

		// check if category is in pattern
		if ( ! hasCategory ) {
			return false;
		}

		//For debug purposes. Leave commented
		// if (
		// 	pattern.categories[0].includes('header') &&
		// 	//image block
		// 	//pattern?.title !== 'flat-free-header-1'
		//
		// 	//column bg
		// 	//pattern?.title !== 'flat-free-header-4'
		//
		// 	//bg image
		// 	//pattern?.title !== 'flat-free-header-2'
		//
		// 	//bg slideshow
		// 	pattern?.title !== 'shadow-free-header-1'
		// ) {
		// 	return false;
		// }
		if (
			shouldExcludeItem( pattern, exclude, excludeSectionWithBackground )
		) {
			// check if current section can be inserted
			return false;
		}

		// skip if pattern is not meant for AI.
		if ( ! isAyReadyPattern( pattern ) ) {
			return false;
		}

		const patternTags = [
			...( pattern.publicTags || [] ),
			...( pattern.internalTags || [] ),
		];

		if ( excludeWithTags.some( ( t ) => patternTags.includes( t ) ) ) {
			return false;
		}

		const requiredTags = difference( tagsArray, skipTagsCheck );

		//only generate section with the same public tag
		if ( ! requiredTags.every( ( t ) => patternTags.includes( t ) ) ) {
			return false;
		}

		if ( ! isPatternAvailableInCurrentTheme( pattern ) ) {
			return false;
		}

		let result = ! pattern.isProOnFree;


		return result;
	};

	let filteredPatterns = patterns.filter( ( pattern ) =>
		patternFilter( pattern )
	);

	// if nothing found try something without flags ( for cases when there is no option available. e.g. in the future )
	if ( isEmpty( filteredPatterns ) ) {
		namesToSkip = [];
		filteredPatterns = patterns.filter( ( pattern ) =>
			patternFilter(
				pattern,
				tagsToSkip.concat( getBackendData( 'sectionStylesTags' ) )
			)
		);
	}

	if ( returnAll ) {
		return filteredPatterns;
	}

	const found = sample( filteredPatterns );

	if ( found ) {
		Log.info( `Pattern found: ${ found.slug }` );
		return _.cloneDeep( found );
	}

	return null;
};

function isExcludedSection( slug ) {
	return excludedSections.includes( slug );
}

function sectionHasBgImage( attributes, descendant = 'outer' ) {
	if ( ! attributes ) {
		return false;
	}

	const attributePathBase = [
		'kubio',
		'style',
		'descendants',
		descendant,
		'background',
	];
	const backgroundType = get( attributes, [ ...attributePathBase, 'type' ] );

	if ( [ 'image', 'slideshow' ].includes( backgroundType ) ) {
		return true;
	}

	return false;
}

export function maybeAddDedicatedPageTags(
	currentTags,
	category,
	pageContext = null
) {
	if ( ! pageContext || pageContext.isFrontPage ) {
		return currentTags;
	}

	if ( pageContext.purpose === 'team' ) {
		switch ( category ) {
			case 'team':
				currentTags.push( 'dedicated-page' );
				break;
		}
	}

	if ( pageContext.purpose === 'gallery' ) {
		switch ( category ) {
			case 'photo-gallery':
				currentTags.push( 'dedicated-page' );
				break;
		}
	}

	if ( pageContext.purpose === 'portfolio' ) {
		switch ( category ) {
			case 'portfolio':
				currentTags.push( 'dedicated-page' );
				break;
		}
	}

	return currentTags;
}

export const getExcludedTags = ( category, pageContext ) => {
	let excludeDedicatedPageTags = false;

	if ( pageContext.isFrontPage ) {
		excludeDedicatedPageTags = true;
	} else {
		switch ( category ) {
			case 'team':
				excludeDedicatedPageTags = pageContext.purpose !== 'team';
				break;

			case 'portfolio':
				excludeDedicatedPageTags = pageContext.purpose !== 'portfolio';
				break;

			case 'photo-gallery':
				excludeDedicatedPageTags = pageContext.purpose !== 'gallery';
				break;
		}
	}

	return [ excludeDedicatedPageTags ? 'dedicated-page' : null ].filter(
		Boolean
	);
};

function filterSections(
	unfilteredSections,
	siteContext = null,
	pageContext = null
) {
	const sectionsList = [];
	const sectionsTag = _.get( siteContext, 'sections_tag' );

	if ( ! pageContext.isFrontPage ) {
	}

	unfilteredSections
		.filter( ( section ) => section.template )
		.forEach( ( element ) => {
			sectionsList.push( {
				...element,
				summary: ( element.summaries || [] )?.pop?.() || '',
			} );

			// check if the current one has a background image
			const isFirstWithBackground =
				sectionsList.length === 1 &&
				sectionHasBgImage( sectionsList[ 0 ].template[ 1 ] );

			const shouldRemoveLast =
				sectionsList.length >= 2 &&
				sectionHasBgImage( sectionsList.at( -1 )?.template?.[ 1 ] ) && // current section has bg image
				sectionHasBgImage( sectionsList.at( -2 )?.template?.[ 1 ] ); // previous section has bg image

			if ( isFirstWithBackground || shouldRemoveLast ) {
				sectionsList.pop(); // remove current pushed section

				const pattern = findPattern(
					'kubio-content/' + element.category,
					{
						exclude: [ element.slug ],
						excludeSectionWithBackground: true,
						tag: maybeAddDedicatedPageTags(
							sectionsTag,
							element.category,
							pageContext
						),
						excludeWithTags: getExcludedTags(
							element.category,
							pageContext
						),
						skippableTags: maybeAddDedicatedPageTags(
							[],
							element.category,
							pageContext
						),
					}
				);
				if ( pattern ) {
					sectionsList.push( {
						...element,
						category: element.category,
						template: pattern.content,
						title: pattern.title,
						name: pattern.name,
						summary: ( element.summaries || [] )?.pop?.() || '',
					} );
				}
			}
		} );

	return sectionsList.map( ( { summaries, ...rest } ) => rest );
}
export { filterSections, findPattern, normalizeCategorySlug };
