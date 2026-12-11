import { BlockSettingsMenuControls } from '@wordpress/block-editor';
import { createBlocksFromInnerBlocksTemplate } from '@wordpress/blocks';
import { MenuGroup, MenuItem } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../blocks-list';
import { getRowDefault } from '../variations';
import {
	addMarkedItem,
	markedListOf,
	wrappedListOf,
} from '../../common/list-items';
import { ListToggleMenuItem } from '../../common/list-items/list-toggle-menu-item';

const BlockSettingsControls = ( { dataHelper } ) => {
	const { canInsertBlockType } = useSelect(
		( select ) => select( 'core/block-editor' ),
		[]
	);

	// a row in a marked list ( an item that is a row: a process step's picture and words ), inside one of its items, or
	// standing round one: the list's next item from its menu too, as a column's menu has it
	const inList = useSelect(
		( select ) =>
			!! markedListOf(
				dataHelper.clientId,
				select( 'core/block-editor' )
			) ||
			!! wrappedListOf(
				dataHelper.clientId,
				select( 'core/block-editor' )
			),
		[ dataHelper.clientId ]
	);

	const { clientId } = dataHelper;
	const { insertBlock } = useDispatch( 'core/block-editor' );

	const sectionClientId = dataHelper.getParentClientId();

	const { rowIndex } = useSelect( ( select ) => {
		if ( ! sectionClientId ) {
			return { rowIndex: -1 };
		}

		const index = select( 'core/block-editor' )
			.getBlockOrder( sectionClientId )
			?.indexOf( clientId );

		return {
			rowIndex: index,
		};
	} );

	const addNew = ( { after = false } = {} ) => {
		const block = createBlocksFromInnerBlocksTemplate( [
			getRowDefault(),
		] )[ 0 ];
		const index = after ? rowIndex + 1 : rowIndex;
		insertBlock( block, Math.max( index, 0 ), sectionClientId );
	};

	const canInsert = canInsertBlockType( NamesOfBlocks.ROW, sectionClientId );

	// ( a row inside a column, a list's item, takes no row beside it, yet its list takes another item )
	const showRows = canInsert && !! sectionClientId;
	if ( ! showRows && ! inList ) {
		return <></>;
	}

	return (
		<BlockSettingsMenuControls>
			<MenuGroup className={ 'kubio-block-settings-control' }>
				{ showRows && (
					<>
						<MenuItem onClick={ () => addNew() }>
							{ __( 'Add row of columns before', 'kubio' ) }
						</MenuItem>
						<MenuItem onClick={ () => addNew( { after: true } ) }>
							{ __( 'Add row of columns after', 'kubio' ) }
						</MenuItem>
					</>
				) }
				{ inList && (
					<MenuItem
						onClick={ () =>
							addMarkedItem(
								markedListOf( dataHelper.clientId ) ||
									wrappedListOf( dataHelper.clientId )
							)
						}
					>
						{ __( 'Add item', 'kubio' ) }
					</MenuItem>
				) }
				<ListToggleMenuItem rowId={ dataHelper.clientId } />
			</MenuGroup>
		</BlockSettingsMenuControls>
	);
};

export { BlockSettingsControls };
