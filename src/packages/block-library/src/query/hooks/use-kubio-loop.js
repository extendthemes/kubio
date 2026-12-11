import { useDeepCallback, useDeepMemo } from '@kubio/core';
import { useDispatch, useSelect } from '@wordpress/data';
import { useMemo, useState } from '@wordpress/element';
import { useLoopContent } from './use-loop-content';
import { usePostsPerPage } from './use-posts-per-page';
import { useSyncInnerBlocks } from './use-sync-inner-blocks';
import { useWrapWithQuery } from './use-wrap-with-query';

const useKubioLoop = ( blockProps, loopProps ) => {
	const { clientId, context } = blockProps;
	const { defaultQuery } = loopProps;
	const { query, useMainQuery, postId } = context;
	const postsPerPage = usePostsPerPage();

	// the query block saves no defaults ( a write on mount opened the page as edited ): an empty exclude means the
	// current post, an empty perPage the site's posts per page, like the PHP render ( QueryLoopBase )
	const currentQuery = useMemo( () => {
		if ( ! query ) {
			return query;
		}
		let exclude = query.exclude?.length ? query.exclude : [];
		if ( ! exclude.length && postId ) {
			exclude = [ postId ];
		}
		return {
			...query,
			exclude,
			perPage: query.perPage || postsPerPage,
		};
	}, [ query, postId, postsPerPage ] );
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
