import {
	fillSectionTemplate,
	getFromGenerationSession,
	rephraseSectionTemplate,
	setInGenerationSession,
} from '@kubio/ai';
import { sectionCategoryToLabel } from '@kubio/block-patterns';

import { applyFilters } from '@wordpress/hooks';

import { cleanFontFamilyFromBlocks, slugify, walkBlocks } from '@kubio/utils';
import { transformTemplateToBlocks } from '../utils/transform-template-to-block';
import { select } from '@wordpress/data';
import { upperFirst } from 'lodash';

const { getClientIdsWithDescendants, getBlock } = select( 'core/block-editor' );

export const getNextSectionNameAndId = ( nameRoot, skipIds = [] ) => {
	const cachedAnchors = getFromGenerationSession(
		'sectionsGeneratedAnchors',
		new Set()
	);

	const anchors = getClientIdsWithDescendants()
		.filter( ( id ) => ! skipIds.includes( id ) )
		.map(
			( descendantClientId ) =>
				getBlock( descendantClientId )?.attributes?.anchor
		)
		.filter( Boolean )
		.concat( [ ...cachedAnchors ] );

	const currentIdRoot = slugify( nameRoot );
	let currentSuffixIndex = 0;
	let anchor = currentIdRoot;

	while ( anchors.indexOf( anchor ) !== -1 ) {
		currentSuffixIndex++;
		anchor = `${ currentIdRoot }-${ currentSuffixIndex }`;
	}

	cachedAnchors.add( anchor );
	setInGenerationSession( 'sectionsGeneratedAnchors', cachedAnchors );

	let name = currentSuffixIndex
		? `${ nameRoot } ${ currentSuffixIndex }`
		: nameRoot;

	name = name.split( ' ' ).map( upperFirst ).join( ' ' );

	return {
		name,
		anchor,
	};
};

const generateSectionBlocks = async ( {
	section,
	pageTitle,
	siteContext,
	pageContext,
	generateAnchorAndName = true,
	isGuest,
	sectionParams,
	pregeneratedStructure,
	shouldUpdateAnchorAndName,
	keepStyles = false,
} ) => {
	const labelBase = sectionCategoryToLabel( section.category );

	let blocks, elements, template;

	const { name: label, anchor } = generateAnchorAndName
		? getNextSectionNameAndId( labelBase )
		: {};

	try {
		[ template, elements ] = await fillSectionTemplate( {
			...section,
			pageTitle,
			siteContext,
			pageContext,
			label,
			anchor,
			isGuest,
			sectionParams,
			pregeneratedStructure,
			shouldUpdateAnchorAndName,
		} );

		blocks = transformTemplateToBlocks( template );
		blocks = updateBlocksAfterAiGeneratedContent(
			blocks,
			siteContext,
			pageContext,
			{ keepStyles }
		);
	} catch ( e ) {
		throw e;
	}
	return [ blocks, elements ];
};

const rephraseSectionBlocks = async ( {
	section,
	pageTitle,
	siteContext,
	pageContext,
	includeContent = true,
	clientId,
	isGuest,
	sectionParams,
	pregeneratedStructure,
	shouldUpdateAnchorAndName,
	keepStyles = false,
} ) => {
	const labelBase = section.category.replaceAll( '.', '' );

	const { name: label, anchor } = getNextSectionNameAndId( labelBase, [
		clientId,
	] );

	const [ template ] = await rephraseSectionTemplate( {
		...section,
		pageTitle,
		siteContext,
		pageContext,
		label,
		anchor,
		includeContent,
		isGuest,
		sectionParams,
		pregeneratedStructure,
		shouldUpdateAnchorAndName,
	} );

	let blocks = transformTemplateToBlocks( template );
	blocks = updateBlocksAfterAiGeneratedContent(
		blocks,
		siteContext,
		pageContext,
		{ keepStyles }
	);
	return blocks;
};

/**
 * @param {Array}   blocks
 * @param {Object}  siteContext
 * @param {Object}  pageContext
 * @param {Object}  options
 * @param {boolean} options.keepStyles The template is the user's own section ( regenerate content ): keep its
 *                                     styling as is, fonts included. A pattern drops its fonts to follow the site's.
 */
const updateBlocksAfterAiGeneratedContent = (
	blocks,
	siteContext,
	pageContext,
	{ keepStyles = false } = {}
) => {
	if ( ! keepStyles ) {
		blocks = cleanFontFamilyFromBlocks( blocks );
	}
	walkBlocks( blocks, ( block ) => {
		block = applyFilters(
			'kubio.ai.generateSectionBlocks.afterBlockGenerated',
			block,
			siteContext,
			pageContext,
			blocks
		);
		return block;
	} );

	return blocks;
};

export {
	generateSectionBlocks,
	rephraseSectionBlocks,
	updateBlocksAfterAiGeneratedContent,
};
