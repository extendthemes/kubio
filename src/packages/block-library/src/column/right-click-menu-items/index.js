import { createBlock } from '@wordpress/blocks';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import NamesOfBlocks from '../../blocks-list';
import {
	preventDefault,
	generalMenuItems,
	generalItems,
} from '../../common/filters/right-click-menu/config';
import { addColumnFromColumn } from '../new-column';

const addNewColumn = ( {
	dataHelper,
	hooks,
	after = false,
	ownerDocument,
} = {} ) => {
	const { insertBlock } = hooks;

	const options = {
		after,
	};
	const data = {
		createBlock,
		insertBlock,
		ownerDocument,
	};

	addColumnFromColumn( dataHelper, data, options );
};

const CHANGE_IMAGE_VIDEO = generalItems.CHANGE_IMAGE_VIDEO;
const CHANGE_COLUMN_BACKGROUND = generalItems.CHANGE_BACKGROUND;

const ADD_COLUMN_BEFORE = {
	label: __( 'Add column before', 'kubio' ),
	action: ( { dataHelper, event, hooks, ownerDocument } ) => {
		preventDefault( event );
		addNewColumn( { dataHelper, hooks, after: false, ownerDocument } );
	},
};
const ADD_COLUMN_AFTER = {
	label: __( 'Add column after', 'kubio' ),
	action: ( { dataHelper, event, hooks, ownerDocument } ) => {
		preventDefault( event );
		addNewColumn( { dataHelper, hooks, after: true, ownerDocument } );
	},
};

const columnMenuItems = [
	[ CHANGE_IMAGE_VIDEO, CHANGE_COLUMN_BACKGROUND ],
	[ ADD_COLUMN_BEFORE, ADD_COLUMN_AFTER ],
	...generalMenuItems,
];

addFilter(
	'kubio.rightClickMenu.menuItems',
	NamesOfBlocks.COLUMN,
	( menuItems, blockName ) => {
		if ( blockName === NamesOfBlocks.COLUMN ) {
			return columnMenuItems;
		}

		return menuItems;
	}
);
