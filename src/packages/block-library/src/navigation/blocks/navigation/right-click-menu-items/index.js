import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from '../../../../blocks-list';
import { generalMenuItems } from '../../../../common/filters/right-click-menu/config';
import { navMenuItems as navMenuItemsConfig } from '../../../config';

const navBlockName = NamesOfBlocks.NAVIGATION;
const navMenuItems = [ ...navMenuItemsConfig, ...generalMenuItems ];

addFilter(
	'kubio.rightClickMenu.menuItems',
	navBlockName,
	( menuItems, blockName ) => {
		if ( blockName === navBlockName ) {
			return navMenuItems;
		}

		return menuItems;
	}
);
