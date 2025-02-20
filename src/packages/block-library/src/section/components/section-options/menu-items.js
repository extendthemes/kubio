import { UIUtils } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import _, { last } from 'lodash';
import { generalItems } from '../../../common/filters/right-click-menu/config';
import { saveCustomBlock } from './save-custom-section';
import { isKubioEditor } from '@kubio/core';

import { isAdvancedMode, toggleAdvancedMode } from '@kubio/utils';

const preventDefault = ( e ) => {
	if ( ! e ) {
		return;
	}
	e.preventDefault();
	e.stopPropagation();
};

const CHANGE_IMAGE_VIDEO = generalItems.CHANGE_IMAGE_VIDEO;
const CHANGE_BACKGROUND = generalItems.CHANGE_BACKGROUND;

const EDIT_LAYOUT = {
	label: __( 'Edit section layout', 'kubio' ),
	action: async ( { dataHelper, hooks, event } ) => {
		preventDefault( event );
		const { selectBlock = _.noop, onSelectPanel = _.noop } = hooks;
		await selectBlock( dataHelper?.clientId );
		onSelectPanel( 'content', '.kubio-section-layout-panel' );
	},
};
const DUPLICATE_BLOCK = {
	label: __( 'Duplicate section', 'kubio' ),
	action: async ( { dataHelper, event } ) => {
		preventDefault( event );
		dataHelper.duplicate( {
			unlink: true,
		} );
	},
};
const SAVE_BLOCK = {
	label: __( 'Save as custom section', 'kubio' ),
	action: async ( { dataHelper, event } ) => {
		preventDefault( event );
		saveCustomBlock( dataHelper );
	},
};
const REMOVE_BLOCK = {
	label: __( 'Delete section', 'kubio' ),
	enabled: ( dataHelper, { canRemoveBlock } ) => {
		return !! canRemoveBlock( dataHelper.clientId );
	},
	action: async ( { dataHelper, hooks, event } ) => {
		preventDefault( event );
		const { removeBlock = _.noop, selectBlock = _.noop } = hooks;
		await selectBlock();
		removeBlock( dataHelper?.clientId, false );
	},
};
const SELECT_BLOCK = {
	label: __( 'Section settings', 'kubio' ),
	action: async ( { dataHelper, hooks, event } ) => {
		preventDefault( event );
		const { selectBlock = _.noop, onSelectPanel = _.noop } = hooks;
		await selectBlock( dataHelper?.clientId );
		onSelectPanel( 'content', '.kubio-section-layout-panel' );
	},
};

function getGridLayout( dataHelper ) {
	const rows = dataHelper.withChildren();
	return rows.find( ( rowDataHelper ) => {
		return rowDataHelper.getProp( 'layout.equalWidth' );
	} );
}
const ADD_LIST_ITEM = {
	label: __( 'Add list item', 'kubio' ),
	enabled: ( dataHelper ) => {
		return !! getGridLayout( dataHelper );
	},
	action: ( { dataHelper, event } ) => {
		preventDefault( event );
		const mainRowDataHelper = getGridLayout( dataHelper );
		if ( ! mainRowDataHelper ) {
			return;
		}
		const columns = mainRowDataHelper.withChildren();

		//TODO in colibri we duplicated the first child and inserted it at the end
		const firstChildDataHelper = last( columns );
		firstChildDataHelper.duplicate( {
			unlink: false,
		} );
	},
};
const itemsPerRowOptions = UIUtils.itemsPerRowOptions;
const itemsPerRowSubItems = itemsPerRowOptions.map( ( item ) => {
	return {
		label: `${ item.value } item${ item.value > 1 ? 's' : '' }`,
		action: ( { dataHelper, hooks, event, activeMedia } ) => {
			preventDefault( event );
			const { selectBlock = _.noop } = hooks;
			const mainRowDataHelper = getGridLayout( dataHelper );
			if ( ! mainRowDataHelper ) {
				return;
			}
			selectBlock( mainRowDataHelper?.clientId );
			//TODO this does not work per media. We should add the active media to the action
			mainRowDataHelper.setPropInMedia(
				'layout.itemsPerRow',
				item.value,
				{
					media: activeMedia,
				}
			);
		},
	};
} );

const ITEMS_PER_ROW = {
	label: __( 'Items per row', 'kubio' ),
	subItems: itemsPerRowSubItems,
	enabled: ( dataHelper ) => {
		return !! getGridLayout( dataHelper );
	},
	action: async ( dataHelper, hooks, e ) => {
		preventDefault( e );
	},
};

const TOGGLE_ADVANCED_MODE = {
	label: () => {
		return isAdvancedMode()
			? __( 'Switch to quick mode', 'kubio' )
			: __( 'Switch to advanced mode', 'kubio' );
	},
	enabled: ( dataHelper ) => {
		return isKubioEditor();
	},
	action: async ( dataHelper, hooks, e ) => {
		preventDefault( e );
		toggleAdvancedMode();
	},
};
const MENU_ITEMS = {
	CHANGE_IMAGE_VIDEO,
	CHANGE_BACKGROUND,
	EDIT_LAYOUT,
	DUPLICATE_BLOCK,
	SAVE_BLOCK,
	REMOVE_BLOCK,
	SELECT_BLOCK,
	ADD_LIST_ITEM,
	ITEMS_PER_ROW,
	// TOGGLE_ADVANCED_MODE,
};

export { MENU_ITEMS };
