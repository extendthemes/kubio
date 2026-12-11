import {
	ToolbarBackgroundControl,
	toolbarFactory,
	ToolbarRegion,
} from '@kubio/controls';
import { useOwnerDocumentContext } from '@kubio/core';
import { BlockSettingsMenuControls } from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { MenuGroup, MenuItem } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { ProMoreOptions } from '@kubio/pro';
import { get } from 'lodash';
import NamesOfBlocks from '../../blocks-list';
import { ToolbarColumnsControl } from '../../row/toolbar';
import { ReorderBlocksControls } from '../../row/toolbar/reorder-blocks-controls';
import { ColumnElementsEnum, elementsByName } from '../elements';
import { addColumnFromColumn } from '../new-column';
import { addMarkedItem, markedListOf } from '../../common/list-items';
import { ListToggleMenuItem } from '../../common/list-items/list-toggle-menu-item';

const BlockSettingsControls = ( { dataHelper } ) => {
	const { canInsertBlockType } = useSelect(
		( select ) => select( 'core/block-editor' ),
		[]
	);

	// a column in a marked list ( an item, or inside one: a zig-zag's words beside its picture ): the list's next item
	const inList = useSelect(
		( select ) =>
			!! markedListOf(
				dataHelper.clientId,
				select( 'core/block-editor' )
			),
		[ dataHelper.clientId ]
	);

	const rowClientId = dataHelper.getParentClientId();
	const { ownerDocument } = useOwnerDocumentContext();
	const { insertBlock } = useDispatch( 'core/block-editor' );

	const addNew = useCallback(
		( { after = false } = {} ) => {
			const options = {
				after,
			};
			const data = {
				createBlock,
				insertBlock,
				ownerDocument,
			};
			addColumnFromColumn( dataHelper, data, options );
		},
		[ dataHelper, insertBlock, ownerDocument ]
	);

	const canInsert = canInsertBlockType( NamesOfBlocks.COLUMN, rowClientId );

	// ( the list's Add item shows even when no column fits beside this one )
	const showColumns = canInsert;
	if ( ! showColumns && ! inList ) {
		return <></>;
	}

	return (
		<BlockSettingsMenuControls>
			<MenuGroup className={ 'kubio-block-settings-control' }>
				{ showColumns && (
					<>
						<MenuItem onClick={ () => addNew() }>
							{ __( 'Add column before', 'kubio' ) }
						</MenuItem>
						<MenuItem onClick={ () => addNew( { after: true } ) }>
							{ __( 'Add column after', 'kubio' ) }
						</MenuItem>
					</>
				) }
				{ inList && (
					<MenuItem
						onClick={ () =>
							addMarkedItem( markedListOf( dataHelper.clientId ) )
						}
					>
						{ __( 'Add item', 'kubio' ) }
					</MenuItem>
				) }
				<ListToggleMenuItem rowId={ rowClientId } />
			</MenuGroup>
		</BlockSettingsMenuControls>
	);
};

export { BlockSettingsControls };

export const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const bgStyledElement = get( elementsByName, ColumnElementsEnum.INNER );

	return (
		<>
			<ToolbarRegion name="lead">
				<ReorderBlocksControls dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="alignLayout">
				<ToolbarColumnsControl
					dataHelper={ dataHelper.withParent() }
					ownId={ dataHelper.clientId }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarBackgroundControl
					dataHelper={ dataHelper }
					styledElement={ bgStyledElement }
					footer={
						<ProMoreOptions
							label={ __(
								'More background options available in PRO',
								'kubio'
							) }
							urlArgs={ {
								source: 'background',
								content: 'column-toolbar',
							} }
						/>
					}
				/>
			</ToolbarRegion>
			{ /* the add column before / after items of the block settings menu */ }
			<BlockSettingsControls dataHelper={ dataHelper } />
		</>
	);
} );
