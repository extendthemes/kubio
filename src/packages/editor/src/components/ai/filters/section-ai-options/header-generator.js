import { findPattern, getPageHederTemplate } from '@kubio/ai';
import { getNamesOfBlocks } from '@kubio/block-library';
import { transformBlockToTemplate, kubioCloneDeep } from '@kubio/utils';
import _, { noop } from 'lodash';

import {
	generateSectionBlocks,
	updateBlocksAfterAiGeneratedContent,
} from '../../utils/generate-ai-blocks';
import { transformTemplateToBlocks } from '../../utils/transform-template-to-block';

import { walkBlockTree } from '@kubio/core';
import { Log } from '@kubio/log';
import { cloneBlock } from '@wordpress/blocks';

const {
	NAVIGATION,
	NAVIGATION_TOP_BAR,
	NAVIGATION_ITEMS,
	NAVIGATION_STICKY_ITEMS,
} = getNamesOfBlocks();

export const generateNavigationSectionBlocks = async (
	blocks,
	{ pageContext, siteContext, pageTitle, skipNavigationGeneration } = {}
) => {
	blocks = blocks.map( ( block ) => cloneBlock( block ) );
	if ( skipNavigationGeneration ) {
		//without these transformation from block to template and back again changes done to the blocks by the updateBlocksAfterAiGeneratedContent
		//are not seen until page refresh. This force refresh the rerender
		const template = transformBlockToTemplate( blocks[ 0 ] );
		let newBlocks = transformTemplateToBlocks( template );
		newBlocks = updateBlocksAfterAiGeneratedContent(
			newBlocks,
			siteContext,
			pageContext
		);

		return newBlocks;
	}
	const promises = [];
	walkBlockTree( blocks, async ( block ) => {
		const isNavigationSection = [
			NAVIGATION_TOP_BAR,
			NAVIGATION_ITEMS,
			NAVIGATION_STICKY_ITEMS,
		].includes( block.name );
		if ( isNavigationSection && ! skipNavigationGeneration ) {
			promises.push( async () => {
				try {
					const [ generatedBlockTemplate ] =
						await generateSectionBlocks( {
							section: {
								category:
									NAVIGATION_TOP_BAR === block.name
										? 'navigation-top-bar'
										: 'navigation',
								template: transformBlockToTemplate( block ),
							},
							pageTitle,
							siteContext,
							pageContext,
						} );

					const { attributes, innerBlocks } =
						generatedBlockTemplate[ 0 ];

					_.set( block, 'attributes', attributes );
					_.set( block, 'innerBlocks', innerBlocks );
				} catch ( e ) {
					Log.error(
						`Kubio AI section generation error - navigation section: ${ block.name }`,
						e,
						block
					);
				}
			} );
		}
	} );

	await Promise.allSettled( promises.map( ( p ) => p() ) );

	return blocks;
};

const headerReplaceDesign = async (
	{
		clientId,
		pageContext,
		siteContext,
		pageTitle,
		replaceInnerBlocks,
		clearSelectedBlock = noop,
		isFrontPage = true,
		pairPattern: nextTemplatePairTemplate,
		usedSections = null,
	},
	nextTemplate = null
) => {
	let pair = null;

	const skipSlugs = usedSections
		? usedSections.items.get( clientId ) || []
		: [];

	try {
		const { navigation, hero, pairCloudPresetId, name, overlappable } =
			getPageHederTemplate( nextTemplate, isFrontPage, { skipSlugs } );

		Log.info( `Skipping headers: ${ skipSlugs.join() || 'N/A' }` );

		if ( ! skipSlugs.includes( name ) ) {
			skipSlugs.push( name );
		}

		const pairPattern = pairCloudPresetId
			? findPattern( '*', {
					findBy: {
						cloudPresetId: pairCloudPresetId,
					},
					skipSlugs,
			  } )
			: null;

		pair = nextTemplatePairTemplate || pairPattern;

		let navigationBlock = [];

		if ( navigation ) {
			const navigationCloned = kubioCloneDeep( navigation );
			navigationBlock = await generateNavigationSectionBlocks(
				transformTemplateToBlocks( navigationCloned ),
				{ pageTitle, siteContext, pageContext }
			);
		}

		const [ heroBlock ] = await generateSectionBlocks( {
			section: {
				category: 'hero',
				template: hero,
			},
			pageTitle,
			siteContext,
			pageContext,
		} );
		navigationBlock = updateBlocksAfterAiGeneratedContent(
			navigationBlock,
			siteContext,
			pageContext
		);
		await replaceInnerBlocks(
			clientId,
			[ ...navigationBlock, ...heroBlock ].filter( Boolean )
		);

		if ( usedSections ) {
			usedSections.items.set( clientId, skipSlugs );
			usedSections.setItems( new Map( usedSections.items ) );
		}

		clearSelectedBlock();

		return { pair, overlappable };
	} catch ( e ) {
		// eslint-disable-next-line no-console
		Log.error( 'headerReplaceDesign', e );
	}

	return { pair };
};

const headerReplaceContent = async ( {
	sectionCategory,
	pageContext,
	siteContext,
	pageTitle,
	replaceBlocks,
	innerBlocks,
	clearSelectedBlock = noop,
	isGuest,
	sectionParams,
	pregeneratedStructure,
	skipNavigationGeneration = false,
	shouldUpdateAnchorAndName,
} ) => {
	const filteredInnerBlocks = innerBlocks.filter(
		( block ) => block.name !== NAVIGATION
	);

	const navigationSections = innerBlocks.filter( ( block ) =>
		[ NAVIGATION ].includes( block.name )
	);

	for ( let i = 0; i < filteredInnerBlocks.length; i++ ) {
		const block = filteredInnerBlocks[ i ];

		await headerInnerBlocksReplaceContent( {
			sectionCategory,
			pageContext,
			siteContext,
			pageTitle,
			replaceBlocks,
			block,
			isGuest,
			sectionParams,
			pregeneratedStructure,
			shouldUpdateAnchorAndName,
		} );
	}

	for ( let i = 0; i < navigationSections.length; i++ ) {
		const block = navigationSections[ i ];

		await headerInnerBlocksReplaceContent( {
			sectionCategory,
			pageContext,
			siteContext,
			pageTitle,
			replaceBlocks,
			block,
			isGuest,
			sectionParams,
			pregeneratedStructure,
			skipNavigationGeneration,
			shouldUpdateAnchorAndName,
		} );
	}

	clearSelectedBlock();
};

const headerInnerBlocksReplaceContent = async ( {
	sectionCategory,
	pageContext,
	siteContext,
	pageTitle,
	replaceBlocks,
	block,
	isGuest,
	sectionParams,
	pregeneratedStructure,
	skipNavigationGeneration,
	shouldUpdateAnchorAndName,
} ) => {
	try {
		const template = transformBlockToTemplate( block );

		if ( block.name === NAVIGATION ) {
			const [ navigationNextBlock ] =
				await generateNavigationSectionBlocks( [ block ], {
					pageTitle,
					siteContext,
					pageContext,
					skipNavigationGeneration,
				} );

			replaceBlocks( block.clientId, navigationNextBlock, 0 );

			return;
		}

		const [ nextBlock ] = await generateSectionBlocks( {
			section: {
				category: sectionCategory,
				template,
			},
			pageContext,
			siteContext,
			pageTitle,
			includeContent: false,
			isGuest,
			sectionParams,
			pregeneratedStructure,
			shouldUpdateAnchorAndName,
			// the user's own section: keep its styling, fonts included
			keepStyles: true,
		} );
		replaceBlocks( block.clientId, nextBlock, 0 );
	} catch ( e ) {
		Log.error( 'headerInnerBlocksReplaceContent', e );
	}
};

export { headerReplaceContent, headerReplaceDesign };
