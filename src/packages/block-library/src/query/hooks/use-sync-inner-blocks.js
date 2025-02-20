import { asyncSilentDispatch, useDeepMemo } from '@kubio/core';
import {
	refreshBlockStyleRefs,
	transformBlockToTemplate,
	transformTemplateToBlock,
} from '@kubio/utils';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useState } from '@wordpress/element';
import isEqual from 'react-fast-compare';
import { DEFAULT_ITEM_TEMPLATE_SLUG, DEFAULT_LIST_DISPLAY } from './const';

const templateBlocksGroupBySlug = ( templateBlocks ) =>
	templateBlocks?.reduce(
		( obj, block ) => {
			const slug = block.attributes.slug || 'default';
			return {
				...obj,
				templateBlocksBySlug: {
					...obj.templateBlocksBySlug,
					[ slug ]: block,
				},
				templatesBySlug: {
					...obj.templatesBySlug,
					[ slug ]: transformBlockToTemplate( block ),
				},
			};
		},
		{ templateBlocksBySlug: {}, templatesBySlug: {} }
	);

const useSyncInnerBlocks = (
	blockProps,
	entities,
	defaultLoopTemplates,
	isEditingTemplate
) => {
	// this is hardcoded for the moment to allow space for other modes like odd /even templates,
	const currentDisplayType = DEFAULT_LIST_DISPLAY;

	const { clientId } = blockProps;

	const { replaceInnerBlocks } = useDispatch( 'core/block-editor' );
	const templateBlocks = useSelect( ( select ) =>
		select( 'core/block-editor' ).getBlocks( clientId )
	);

	const memoizedTemplateBlocks = useDeepMemo( () => {
		return templateBlocks;
	}, [ templateBlocks ] );

	const displayedItemsNo = useDeepMemo(
		() => entities?.length || 0,
		[ entities ]
	);
	const [ previewInnerBlocks, setPreviewInnerBlocks ] = useState( [] );

	// update blocks if the blocktemplates changes or the parent changes ( loop / row )
	const { templateBlocksBySlug, templatesBySlug } = useDeepMemo(
		() => templateBlocksGroupBySlug( memoizedTemplateBlocks ),
		[ memoizedTemplateBlocks, blockProps.attributes ]
	);

	const memoizedTemplatesBySlug = useDeepMemo( () => {
		return templatesBySlug;
	}, [ templatesBySlug ] );

	useEffect( () => {
		// do not update preview block when the loop is editing
		// if (isEditingTemplate) {
		// 	return;
		// }

		const blocks = [];

		for ( let i = 0; i < displayedItemsNo; i++ ) {
			if (
				currentDisplayType === DEFAULT_LIST_DISPLAY &&
				memoizedTemplatesBySlug[ DEFAULT_ITEM_TEMPLATE_SLUG ]
			) {
				const previousBlock = previewInnerBlocks[ i ];
				const currentBlockTemplate =
					memoizedTemplatesBySlug[ DEFAULT_ITEM_TEMPLATE_SLUG ];

				if ( previousBlock ) {
					const previousBlockTemplate =
						transformBlockToTemplate( previousBlock );

					if (
						isEqual( previousBlockTemplate, currentBlockTemplate )
					) {
						blocks.push( previewInnerBlocks[ i ] );
						continue;
					}
				}

				blocks.push( transformTemplateToBlock( currentBlockTemplate ) );
			}
		}

		setPreviewInnerBlocks( blocks );
	}, [ memoizedTemplatesBySlug, displayedItemsNo ] );

	useEffect( () => {
		if ( memoizedTemplateBlocks.length === 0 && ! isEditingTemplate ) {
			asyncSilentDispatch( () =>
				replaceInnerBlocks(
					clientId,
					defaultLoopTemplates
						.map( refreshBlockStyleRefs )
						.map( transformTemplateToBlock )
				)
			);
		}
	}, [ memoizedTemplateBlocks, clientId, isEditingTemplate ] );

	return { templateBlocksBySlug, previewInnerBlocks };
};

export { useSyncInnerBlocks };
