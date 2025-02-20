import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from '../../../../blocks-list';
import { generalMenuItems } from '../../../../common/filters/right-click-menu/config';
import { topBarMenuItems as topBarMenuItemsConfig } from '../config';

const topBarBlockName = NamesOfBlocks.NAVIGATION_TOP_BAR;
const topBarMenuItems = [ ...topBarMenuItemsConfig, ...generalMenuItems ];

addFilter(
	'kubio.rightClickMenu.menuItems',
	topBarBlockName,
	( menuItems, blockName ) => {
		if ( blockName === topBarBlockName ) {
			return topBarMenuItems;
		}

		return menuItems;
	}
);
