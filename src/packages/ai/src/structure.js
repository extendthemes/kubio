import { getNamesOfBlocks } from '@kubio/block-library';
import { getSectionSlugFromPattern } from '@kubio/block-patterns';
import {
	FOOTER_CATEGORY,
	FRONT_HEADERS_CATEGORY,
	INNER_HEADERS_CATEGORY,
} from '@kubio/constants';
import { applyFilters } from '@wordpress/hooks';
import { Log } from '@kubio/log';
import { refreshBlockStyleRefs } from '@kubio/utils';
import { __ } from '@wordpress/i18n';
import _, {
	cloneDeep,
	find,
	findLastIndex,
	get,
	isEmpty,
	map,
	merge,
	set,
} from 'lodash';

import shortid from 'shortid';

import {
	generatePageStructureApi as generatePageStructureBase,
	generateSectionContent,
	rephraseSectionContent,
} from './api';
import { getCustomContentSetter } from './block-transforms';
import {
	filterSections,
	findPattern,
	getExcludedTags,
	maybeAddDedicatedPageTags,
} from './section-filters';
import {
	allowedSections,
	pagesWithSortedContent,
	perPurposeSections,
} from './sections-by-purpose';
import { normalizeSection } from './template-to-prompt-json';
import { getSectionCloudCategory } from './utils';

const pageTypeRules = {
	general: [],
	services: [
		'Each service offered by the business will be placed in a separate "content" section.',
	],
};

const blockNames = getNamesOfBlocks();

const generatePageStructure = async ( {
	pageTitle,
	siteContext,
	pageContext,
	rules = [],
	isGuest = false,
} = {} ) => {
	// on free filter only categories that have patterns
	let pagePurpose = pageContext?.purpose || 'general';

	if ( pageContext?.isFrontPage ) {
		pagePurpose = 'homepage';
	}

	let sections = [];

	sections = ( perPurposeSections[ pagePurpose ] || allowedSections ).filter(
		( sectionCategory ) => {
			return !! findPattern( `kubio-content/${ sectionCategory }` );
		}
	);

	sections = sections.filter( ( section ) => {
		switch ( section ) {
			case 'clients':
				if (
					siteContext.clientType === 'people' ||
					siteContext.clientType === 'individual'
				) {
					return false;
				}
				break;
			case 'team':
				if ( siteContext.ownerType === 'individual' ) {
					return false;
				}
				break;
			default:
				return true;
		}

		return true;
	} );

	if ( ! rules.length ) {
		rules = pageTypeRules[ pagePurpose ] || [];
	}

	const generatedSections = await generatePageStructureBase( {
		pageTitle,
		siteContext,
		pageContext: {
			...pageContext,
			sortSections: pageContext.hasOwnProperty( 'sortSections' )
				? pageContext.sortSections
				: pagesWithSortedContent.includes( pagePurpose ),
		},
		allowedSections: sections,
		rules,
		isGuest,
	} );

	// the cta is required, but it is not available in the page structure
	if (
		sections.includes( 'cta' ) &&
		! find( generatedSections, { category: 'cta' } )
	) {
		let afterCategory = null;
		sections.forEach( ( sectionCategory, index ) => {
			if (
				index + 1 < sections.length &&
				sections[ index + 1 ] === 'cta'
			) {
				afterCategory = sectionCategory;
			}
		} );

		if ( afterCategory ) {
			const afterIndex = findLastIndex( generatedSections, {
				category: afterCategory,
			} );

			if ( afterIndex > -1 ) {
				generatedSections.splice( afterIndex + 1, 0, {
					category: 'cta',
					summaries: [ get( siteContext, 'cta.text', '' ) ],
				} );
			}
		}
	}

	return generatedSections;
};

const getPageHederTemplate = (
	nextTemplate = null,
	frontHeader = true,
	{ tag = [], skipSlugs = [] } = {}
) => {
	let template = nextTemplate;
	let colors = [];
	let bodyStyle = null;
	let pairCloudPresetId = null;
	let name = null;
	let overlappable = false;

	const category = frontHeader
		? FRONT_HEADERS_CATEGORY
		: INNER_HEADERS_CATEGORY;

	if ( ! template ) {
		const pattern = findPattern( category, {
			tag,
			skipSlugs,
		} );

		if ( ! pattern ) {
			return null;
		}

		name = pattern.name;

		overlappable = [
			...( pattern.publicTags || [] ),
			...( pattern.internalTags || [] ),
		].includes( 'overlappable' );

		pairCloudPresetId = pattern.pairCloudPresetId;
		template = get( pattern, [ 'content' ] );

		const templateColors = get(
			pattern,
			[ 'context', 'theme', 'colors' ],
			null
		);

		bodyStyle = cloneDeep(
			get(
				pattern,
				[
					'context',
					'theme',
					'globalStyle',
					'style',
					'descendants',
					'body',
				],
				null
			)
		);
		_.unset( bodyStyle, [ 'typography', 'holders', 'input' ] );

		colors = templateColors
			? map( templateColors, ( c ) => c )
			: templateColors;
	}

	const sections = template[ 2 ];
	const navigation = cloneDeep(
		sections.find( ( section ) => section[ 0 ] === blockNames.NAVIGATION )
	);
	const hero = cloneDeep(
		sections.find( ( section ) => section[ 0 ] === blockNames.HERO )
	);

	if ( navigation ) {
		set( navigation, [ 1, 'attrs', 'name' ], __( 'Navigation', 'kubio' ) );
		set( navigation, [ 1, 'anchor' ], 'navigation' );
	}

	if ( hero ) {
		set( hero, [ 1, 'attrs', 'name' ], __( 'Hero', 'kubio' ) );
		set( hero, [ 1, 'anchor' ], 'hero' );
	}

	let pairTemplate = null;

	if ( pairCloudPresetId ) {
		pairTemplate = findPattern(
			frontHeader ? INNER_HEADERS_CATEGORY : FRONT_HEADERS_CATEGORY,
			{
				findBy: {
					cloudPresetId: pairCloudPresetId,
				},
			}
		);

		pairTemplate = pairTemplate?.content || null;
	}

	return {
		category,
		navigation,
		hero,
		colors,
		bodyStyle,
		pairTemplate,
		pairCloudPresetId,
		name,
		overlappable,
	};
};
const getPageFooterTemplate = ( { tags = [] } = {} ) => {
	const pattern = findPattern( FOOTER_CATEGORY, { tags } );

	if ( ! pattern ) {
		return null;
	}

	return pattern.content;
};

const getPageContentSectionTemplatePatternMap = ( pattern, category ) => {
	return {
		cloudPresetId: pattern.cloudPresetId,
		category,
		template: pattern.content,
		title: pattern.title,
		slug: getSectionSlugFromPattern( pattern ),
		pairCloudPresetId: pattern.pairCloudPresetId,
		name: pattern.name,
		internalTags: pattern.internalTags,
		publicTags: pattern.publicTags,
	};
};

const getPageContentSectionTemplate = ( {
	category = 'section',
	siteContext = null,
	findBy = null,
	tags = [],
	skippableTags = [],
	excludeWithTags = [],
	skipIds = [],
	returnAll = false,
} ) => {
	const tag = [ ...tags, _.get( siteContext, 'sections_tag' ) ];
	const pattern = findPattern(
		category === 'section' ? '*' : `kubio-content/${ category }`,
		{ tag, findBy, skippableTags, excludeWithTags, skipIds, returnAll }
	);

	if ( returnAll ) {
		return pattern.map( ( p ) =>
			getPageContentSectionTemplatePatternMap( p, category )
		);
	}

	if ( ! pattern ) {
		return null;
	}

	return getPageContentSectionTemplatePatternMap( pattern, category );
};

const allowPairInsertion = ( section ) => {
	if ( section.category === 'content' ) {
		return true;
	}

	const tags = [ ...section.internalTags, ...section.publicTags ];

	if ( tags.includes( 'dedicated-page' ) ) {
		return true;
	}

	return false;
};

const categoriesToSectionsList = (
	categories,
	siteContext,
	pageContext = null
) => {
	const alreadyAdded = {};
	const sections = [];

	for ( let catIndex = 0; catIndex < categories.length; catIndex++ ) {
		const { category, summaries } = categories[ catIndex ];

		const previouslyAdded = get( alreadyAdded, [ category ], {
			count: 0,
			pair: null,
		} );

		let findBy = null;

		// a previous section from current category already was already added. So we will use the appropriate one from the pairs
		if ( previouslyAdded.pair !== null ) {
			const pairItemIndex =
				previouslyAdded.count % previouslyAdded.pair.length;

			findBy = {
				cloudPresetId: previouslyAdded.pair[ pairItemIndex ],
			};
		}

		const section = getPageContentSectionTemplate( {
			category,
			siteContext,
			findBy,
			tags: maybeAddDedicatedPageTags( [], category, pageContext ),
			skippableTags: maybeAddDedicatedPageTags(
				[],
				category,
				pageContext
			),
			excludeWithTags: getExcludedTags( category, pageContext ),
		} );

		if ( ! section ) {
			continue;
		}

		const categoryIds = categories.reduce( ( acc, item, index ) => {
			if ( item.category === category ) {
				acc.push( index );
			}
			return acc;
		}, [] );

		const categorySummary =
			summaries[ categoryIds.indexOf( catIndex ) % summaries.length ] ||
			'';

		// section has pair
		if ( section.pairCloudPresetId && allowPairInsertion( section ) ) {
			const isOne = categoryIds.length === 1;

			// push another category of the same type if just one was created. This will trigger only once as the isOne will be false on next iteration.
			if ( isOne ) {
				categories.splice( catIndex + 1, 0, {
					category,
					summaries: summaries.filter(
						( s ) => s !== categorySummary
					),
				} );
			}
		}

		sections.push( {
			...section,
			summaries: [ categorySummary ],
		} );

		let pair = previouslyAdded.pair;

		// add the pair if not available already and the current section already has one. So we will not generate multiple sections with the same unique style.
		if ( ! pair && section.pairCloudPresetId ) {
			pair = [ section.cloudPresetId, section.pairCloudPresetId ];
		}

		set( alreadyAdded, [ category ], {
			count: pair ? previouslyAdded.count + 1 : 0,
			pair,
		} );
	}

	return sections;
};

const getPageSectionsTemplates = async ( {
	pageTitle,
	siteContext,
	pageContext,
} ) => {
	const categories = await generatePageStructure( {
		pageTitle,
		siteContext,
		pageContext,
	} );

	const sections = categoriesToSectionsList(
		categories,
		siteContext,
		pageContext
	);

	const pageTemplate = filterSections(
		sections,
		siteContext,
		pageContext
	).filter( Boolean );

	return pageTemplate;
};

const fillElementContent = async (
	sectionTemplate,
	elementContent,
	elementStructure,
	contexts = {}
) => {
	const customSetter = getCustomContentSetter( elementStructure.name );

	if ( customSetter ) {
		await customSetter(
			sectionTemplate,
			elementContent,
			elementStructure,
			contexts
		);
	} else if ( elementContent ) {
		sectionTemplate = set(
			sectionTemplate,
			[ ...elementStructure.path, 1, ...elementStructure.attributePath ],
			elementContent
		);
	}

	const keysToStore = [ 'words', 'chars' ];

	for ( const key of keysToStore ) {
		if ( elementStructure.hasOwnProperty( key ) ) {
			sectionTemplate = set(
				sectionTemplate,
				[
					...elementStructure.path,
					1,
					'kubioAI',
					'meta',
					'initialValues',
					key,
				],
				elementStructure[ key ]
			);
		}
	}

	return elementContent;
	// return true;
};

const pickStructureElements = ( structure ) => {
	const elements = {};

	structure.forEach( ( column ) => {
		column.elements.forEach( ( element ) => {
			elements[ element.id ] = {
				...element,
				columnContext: column.context,
			};
		} );
	} );
	return elements;
};

const fillSectionContent = async ( {
	structure,
	label,
	anchor,
	data,
	sectionTemplate,
	category,
	summary = '',
	siteContext,
	pageContext,
} ) => {
	const promises = [];
	const elements = pickStructureElements( structure );

	const generatedElements = [];
	const sectionHash = shortid.generate();
	try {
		for ( let index = 0; index < data.length; index++ ) {
			const item = data[ index ];

			const element = elements[ item.id ];

			if ( element ) {
				promises.push(
					fillElementContent(
						sectionTemplate,
						item.content,
						element,
						{
							siteContext,
							pageContext,
							sectionCategory: category,
							sectionHash,
						}
					)
				);

				generatedElements.push( {
					name: element.name,
					structure: element,
					content: item.content,
				} );
			}
		}

		await Promise.all( promises );

		set(
			sectionTemplate,
			[ 1, 'kubioAI', 'meta', 'category' ],
			getSectionCloudCategory( category, true )
		);
		set( sectionTemplate, [ 1, 'kubioAI', 'meta', 'summary' ], summary );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		Log.error( 'Error in filling section with data', {
			category,
			template: sectionTemplate,
			elements,
		} );
		throw e;
	}

	set( sectionTemplate, [ 1, 'attrs', 'name' ], label );
	set( sectionTemplate, [ 1, 'anchor' ], anchor );

	return [ refreshBlockStyleRefs( sectionTemplate ), generatedElements ];
};

const getSectionRules = ( category, siteContext ) => {
	const rules = [];

	if ( category === 'cta' && siteContext?.cta?.text ) {
		rules.push(
			`For the main header in the section use the following content, translated in the site language: "${ siteContext?.cta?.text }"`
		);
	}

	return rules;
};

const fillSectionTemplate = async ( {
	template,
	category,
	pageTitle,
	siteContext,
	pageContext,
	summary = '',
	label = '',
	anchor = '',
	includeContent = false,
	isGuest,
	sectionParams,
	pregeneratedStructure,
} = {} ) => {
	const sectionTemplate = cloneDeep( template );

	let structure;
	if ( ! pregeneratedStructure ) {
		structure = normalizeSection( sectionTemplate, category, {
			includeContent,
		} );
	} else {
		structure = pregeneratedStructure;
	}
	if ( isEmpty( structure ) ) {
		return [ sectionTemplate, [] ];
	}

	let response = await generateSectionContent( {
		category,
		structure,
		pageTitle,
		siteContext,
		pageContext,
		summary,
		rules: getSectionRules( category, siteContext ),
		isGuest,
		sectionParams,
	} );
	response = applyFilters(
		'kubio.fillSectionTemplate.beforeFillSectionContent',
		response
	);
	return await fillSectionContent( {
		structure,
		label,
		anchor,
		data: response,
		sectionTemplate,
		category,
		summary,
		siteContext,
		pageContext,
		isGuest,
	} );
};

const rephraseSectionTemplate = async ( {
	template,
	category,
	pageTitle,
	siteContext,
	pageContext,
	summary = '',
	label = '',
	anchor = '',
	includeContent = false,
	isGuest,
	sectionParams,
	pregeneratedStructure,
} = {} ) => {
	const sectionTemplate = cloneDeep( template );
	let structure;
	if ( ! pregeneratedStructure ) {
		structure = normalizeSection( sectionTemplate, category, {
			includeContent,
		} );
	} else {
		structure = pregeneratedStructure;
	}

	let response = await rephraseSectionContent( {
		category,
		structure,
		pageTitle,
		siteContext,
		pageContext,
		summary,
		rules: getSectionRules( category, siteContext, pageContext ),
		isGuest,
		sectionParams,
	} );

	response = applyFilters(
		'kubio.rephraseSectionTemplate.beforeFillSectionContent',
		response
	);
	return await fillSectionContent( {
		structure,
		label,
		anchor,
		data: response,
		sectionTemplate,
		category,
		summary,
		siteContext,
		pageContext,
		isGuest,
	} );
};

export {
	categoriesToSectionsList,
	fillSectionTemplate,
	generatePageStructure,
	getPageContentSectionTemplate,
	getPageFooterTemplate,
	getPageHederTemplate,
	getPageSectionsTemplates,
	rephraseSectionTemplate,
};
