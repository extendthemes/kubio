import { useDeepCallback, useDeepMemo } from '@kubio/core';
import { useDispatch, useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { useLoopContent } from './use-loop-content';
import { useSyncInnerBlocks } from './use-sync-inner-blocks';
import { useWrapWithQuery } from './use-wrap-with-query';

const useKubioLoop = ( blockProps, loopProps ) => {
	const { clientId, context } = blockProps;
	const { defaultQuery } = loopProps;
	const { query: currentQuery, useMainQuery } = context;
	const [ isEditingTemplate, setIsEditingTemplate ] = useState( false );

	// wrap with query block if necessary
	useWrapWithQuery( {
		loopClientId: clientId,
		queryBlockType: defaultQuery.blockType,
		queryAttributes: defaultQuery.attributes,
	} );

	const { entities, isLoading, kind } = useLoopContent( {
		currentQuery,
		useMainQuery,
	} );

	const hasNoPost = useDeepMemo(
		() => ! isLoading && ! entities?.length,
		[ isLoading, entities ]
	);

	const { templateBlocksBySlug, previewInnerBlocks } = useSyncInnerBlocks(
		blockProps,
		entities,
		loopProps.defaultLoopTemplates,
		isEditingTemplate
	);

	const { selectBlock, clearSelectedBlock } =
		useDispatch( 'core/block-editor' );

	const selectedBlockIsChildOrSelf = useSelect(
		( select ) => {
			const { getSelectedBlockClientId, getBlockParents } =
				select( 'core/block-editor' );

			return (
				getBlockParents( getSelectedBlockClientId() ).includes(
					clientId
				) || getSelectedBlockClientId() === clientId
			);
		},
		[ clientId ]
	);

	const toggleIsEditingTemplate = useDeepCallback(
		( nextEditing, clearSelection ) => {
			if (
				nextEditing &&
				templateBlocksBySlug[ nextEditing ]?.clientId
			) {
				selectBlock( templateBlocksBySlug[ nextEditing ]?.clientId );
			}

			if ( ! nextEditing && selectedBlockIsChildOrSelf ) {
				selectBlock( clientId );
			}

			if ( clearSelection ) {
				clearSelectedBlock();
			}

			setIsEditingTemplate( nextEditing );
		},
		[
			setIsEditingTemplate,
			templateBlocksBySlug,
			selectBlock,
			selectedBlockIsChildOrSelf,
		]
	);

	return {
		isLoading,
		isEmpty: hasNoPost,
		previewInnerBlocks,
		entities,
		isEditingTemplate,
		toggleIsEditingTemplate,
		kind,
	};
};

export { useKubioLoop };
