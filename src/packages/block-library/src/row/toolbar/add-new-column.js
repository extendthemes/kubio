import { useOwnerDocumentContext } from '@kubio/core';
import { cloneBlock, createBlock } from '@wordpress/blocks';
import { ToolbarButton } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { plusCircle } from '@wordpress/icons';
import { last } from 'lodash';
import { addColumnFromRow } from '../../column/new-column';
import NamesOfBlocks from '../../blocks-list';
import {
	addMarkedItem,
	markedListOf,
	sectionListOf,
	wrappedListOf,
} from '../../common/list-items';

const { HERO } = NamesOfBlocks;

const AddNewColumn = ( { dataHelper, ownId } ) => {
	const { clientId } = dataHelper;
	// the selected block's list first: a column that is a list itself ( a zig-zag's ) shows its row's toolbar
	const listFrom = ownId || clientId;
	const isEqualWidth = dataHelper.getProp( 'layout.equalWidth' );
	const { ownerDocument } = useOwnerDocumentContext();
	const { insertBlock } = useDispatch( 'core/block-editor' );
	const { nextColumnIndex, lastBlock, inList, holdsLists } = useSelect(
		( select ) => {
			const index =
				select( 'core/block-editor' ).getBlockCount( clientId );
			const lastInnerBlockID = last(
				select( 'core/block-editor' ).getBlockOrder( clientId )
			);
			return {
				nextColumnIndex: index,
				lastBlock:
					select( 'core/block-editor' ).getBlock( lastInnerBlockID ),
				// a row in a marked list, or standing round one ( common/list-items ): its next item, not a column of this row
				inList:
					!! markedListOf(
						listFrom,
						select( 'core/block-editor' )
					) ||
					!! wrappedListOf( clientId, select( 'core/block-editor' ) ),
				// a row holding marked lists that aren't its own ( a column round Tabs, each tab a list ): a copy of its
				// column would copy all of them ( Adi's 06cbe8cbc, Cobalt's caseStudies/21: 78 → 154 blocks )
				holdsLists: sectionListOf(
					clientId,
					select( 'core/block-editor' )
				).marked,
			};
		}
	);

	const label =
		inList || isEqualWidth
			? __( 'Add list item', 'kubio' )
			: __( 'Add new column', 'kubio' );

	const addColumn = () => {
		const list =
			inList && ( markedListOf( listFrom ) || wrappedListOf( clientId ) );
		dataHelper.group( () => {
			if ( list ) {
				addMarkedItem( list );
			} else if ( isEqualWidth && ! holdsLists ) {
				const nextBlock = cloneBlock( lastBlock );
				insertBlock( nextBlock, nextColumnIndex, clientId, false );
			} else {
				const data = {
					createBlock,
					insertBlock,
					ownerDocument,
				};
				addColumnFromRow( dataHelper, data );
			}
		} );
	};
	// nothing such a row can add: no button
	if (
		HERO === dataHelper.blockName ||
		( ! inList && isEqualWidth && holdsLists )
	) {
		return null;
	}

	return (
		<>
			<ToolbarButton
				icon={ plusCircle }
				label={ label }
				onClick={ addColumn }
			/>
		</>
	);
};

export { AddNewColumn };
