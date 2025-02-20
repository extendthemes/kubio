import {
	createBlock,
	createBlocksFromInnerBlocksTemplate,
} from '@wordpress/blocks';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import NamesOfBlocks from '../../blocks-list';
import { addColumnFromRow } from '../../column/new-column';
import {
	preventDefault,
	generalMenuItems,
	generalItems,
} from '../../common/filters/right-click-menu/config';
import { getRowDefault } from '../variations';

const columnBlockName = NamesOfBlocks.COLUMN;

const getNewBlock = ( blockName ) => {
	const block = createBlock( blockName, {} );
	block.innerBlocks = [];
	return block;
};

const addNewRow = ( { dataHelper, hooks, after = false } = {} ) => {
	const { getBlockIndex, insertBlock, getBlockRootClientId } = hooks;
	const clientId = dataHelper?.clientId;
	const parentClientId = getBlockRootClientId( clientId );
	const rowIndex = getBlockIndex( clientId, parentClientId );
	const block = createBlocksFromInnerBlocksTemplate( [
		getRowDefault(),
	] )[ 0 ];
	const index = after ? rowIndex + 1 : rowIndex;

	insertBlock( block, Math.max( index, 0 ), parentClientId );
};

const addNewColumn = ( {
	dataHelper,
	hooks,
	after = false,
	ownerDocument,
} = {} ) => {
	const { getBlockIndex, insertBlock, getBlockRootClientId } = hooks;
	const clientId = dataHelper?.clientId;
	const isEqualWidth = dataHelper.getProp( 'layout.equalWidth' );

	const parentClientId = getBlockRootClientId( clientId );
	const currentIndex = getBlockIndex( clientId, parentClientId );

	if ( isEqualWidth ) {
		const newIndex = after ? currentIndex + 1 : currentIndex;
		const newBlock = getNewBlock( columnBlockName );
		insertBlock( newBlock, Math.max( newIndex, 0 ), parentClientId );
	} else {
		const data = {
			createBlock,
			insertBlock,
			ownerDocument,
		};
		addColumnFromRow( dataHelper, data );
	}
};

const addNewItem = ( { dataHelper } = {} ) => {
	const isEqualWidth = dataHelper.getProp( 'layout.equalWidth' );

	if ( isEqualWidth ) {
		const columns = dataHelper.withChildren();

		const lastColumn = _.last( columns );
		lastColumn.duplicate( {
			unlink: false,
		} );
	}
};

const ADD_COLUMN = {
	label: __( 'Add column', 'kubio' ),
	enabled: ( dataHelper ) => {
		return ! dataHelper?.getProp( 'layout.equalWidth' );
	},
	action: ( { dataHelper, event, hooks, ownerDocument } ) => {
		preventDefault( event );
		addNewColumn( { dataHelper, hooks, after: false, ownerDocument } );
	},
};
const ADD_ITEM = {
	label: __( 'Add item', 'kubio' ),
	enabled: ( dataHelper ) => {
		return dataHelper?.getProp( 'layout.equalWidth' );
	},
	action: ( { dataHelper, event } ) => {
		preventDefault( event );
		addNewItem( { dataHelper } );
	},
};

const ADD_ROW_BEFORE = {
	label: __( 'Add row before', 'kubio' ),
	action: ( { dataHelper, event, hooks } ) => {
		preventDefault( event );
		addNewRow( { dataHelper, hooks, after: false } );
	},
};
const ADD_ROW_AFTER = {
	label: __( 'Add row after', 'kubio' ),
	action: ( { dataHelper, event, hooks } ) => {
		preventDefault( event );
		addNewRow( { dataHelper, hooks, after: true } );
	},
};

const rowMenuItems = [
	[ generalItems.CHANGE_IMAGE_VIDEO, generalItems.CHANGE_BACKGROUND ],
	[ ADD_COLUMN, ADD_ITEM ],
	[ ADD_ROW_BEFORE, ADD_ROW_AFTER ],
	...generalMenuItems,
];

addFilter(
	'kubio.rightClickMenu.menuItems',
	NamesOfBlocks.ROW,
	( menuItems, filterBlockName ) => {
		if ( filterBlockName === NamesOfBlocks.ROW ) {
			return rowMenuItems;
		}

		return menuItems;
	}
);
