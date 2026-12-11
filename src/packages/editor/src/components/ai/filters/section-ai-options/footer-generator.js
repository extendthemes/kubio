import { getPageFooterTemplate } from '@kubio/ai';
import { transformBlockToTemplate } from '@kubio/utils';

import { generateSectionBlocks } from '../../utils/generate-ai-blocks';
import { transformTemplateToBlocks } from '../../utils/transform-template-to-block';
import { Log } from '@kubio/log';
import { noop } from 'lodash';

const footerReplaceDesign = async (
	{
		clientId,
		pageContext,
		siteContext,
		pageTitle,
		replaceInnerBlocks,
		replaceBlocks,
		selectBlock = noop,
	},
	nextTemplate = null
) => {
	try {
		const sectionCategory = 'footer';
		const footerTemplate = nextTemplate
			? nextTemplate
			: getPageFooterTemplate( siteContext );
		const footerBlocks = transformTemplateToBlocks( footerTemplate )[ 0 ];
		const footerSections = footerBlocks.innerBlocks;
		const updatedFooterSections = [];

		for ( let i = 0; i < footerSections.length; i++ ) {
			const block = footerSections[ i ];

			const updateBlock = await footerInnerBlocksReplaceContent( {
				sectionCategory,
				pageContext,
				siteContext,
				pageTitle,
				replaceBlocks,
				block,
				includeContent: true,
				shouldReplaceBlock: true,
			} );
			updatedFooterSections.push( updateBlock );
		}
		await replaceInnerBlocks( clientId, updatedFooterSections );
		selectBlock( clientId );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		Log.error( 'footerReplaceDesign', e );
	}
};

const footerReplaceContent = async ( {
	sectionCategory,
	pageContext,
	siteContext,
	pageTitle,
	replaceBlocks,
	innerBlocks,
} ) => {
	for ( let i = 0; i < innerBlocks.length; i++ ) {
		const block = innerBlocks[ i ];

		await footerInnerBlocksReplaceContent( {
			sectionCategory,
			pageContext,
			siteContext,
			pageTitle,
			replaceBlocks,
			block,
			includeContent: false,
			// the user's own footer: keep its styling, fonts included
			keepStyles: true,
		} );
	}
};

const footerInnerBlocksReplaceContent = async ( {
	sectionCategory,
	pageContext,
	siteContext,
	pageTitle,
	replaceBlocks,
	block,
	includeContent = true,
	shouldReplaceBlock = true,
	keepStyles = false,
} ) => {
	try {
		const template = transformBlockToTemplate( block );
		const [ nextBlock ] = await generateSectionBlocks( {
			section: {
				category: sectionCategory,
				template,
			},
			pageContext,
			siteContext,
			pageTitle,
			includeContent,
			keepStyles,
		} );
		if ( shouldReplaceBlock ) {
			replaceBlocks( block.clientId, nextBlock, 0 );
		}
		return nextBlock[ 0 ];
	} catch ( e ) {
		Log.error( 'footerInnerBlocksReplaceContent', e );
	}
};

export { footerReplaceContent, footerReplaceDesign };
