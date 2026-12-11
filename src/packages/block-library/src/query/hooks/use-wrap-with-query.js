import { useUndoTrapDispatch } from '@kubio/core';
import { cloneBlock, createBlock } from '@wordpress/blocks';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import { isUndefined, merge } from 'lodash';

const defaultQueryAttributes = {
	perPage: null,
	pages: 1,
	offset: 0,
	postType: 'post',
	categoryIds: [],
	tagIds: [],
	order: 'desc',
	orderBy: 'date',
	author: '',
	search: '',
	exclude: [],
	sticky: '',
};

const useWrapWithQuery = ( {
	loopClientId,
	queryBlockType,
	queryAttributes,
} ) => {
	const { getBlock, getBlockRootClientId, getBlockIndex } = useSelect(
		( select ) => select( 'core/block-editor' )
	);

	const { replaceBlock } = useDispatch( 'core/block-editor' );

	const applyUndoTrap = useUndoTrapDispatch();

	useEffect( () => {
		if ( ! loopClientId ) {
			return;
		}

		// the block can be already removed from the store ( e.g. the section preview blocks were replaced )
		const loopBlock = getBlock( loopClientId );
		if ( ! loopBlock ) {
			return;
		}

		const closestParent = getBlock( getBlockRootClientId( loopClientId ) );
		// if directly on the document root the closestParent is null
		const shoulWrap = closestParent
			? closestParent && closestParent?.name !== queryBlockType
			: true;

		if ( shoulWrap ) {
			let index = closestParent?.innerBlocks
				.map(
					( { clientId: parentInnerClientId } ) => parentInnerClientId
				)
				.indexOf( loopClientId );

			if ( isUndefined( index ) ) {
				index = getBlockIndex( loopClientId );
			}
			const queryBlockInstance = createBlock(
				queryBlockType,
				{
					query: merge( defaultQueryAttributes, queryAttributes ),
				},
				[ cloneBlock( loopBlock ) ]
			);

			applyUndoTrap( () =>
				replaceBlock( loopClientId, queryBlockInstance )
			);
		}
	}, [ loopClientId ] );
};

export { useWrapWithQuery };
