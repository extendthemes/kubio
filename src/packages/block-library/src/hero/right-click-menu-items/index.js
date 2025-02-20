import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from '../../blocks-list';
import { generalMenuItems } from '../../common/filters/right-click-menu/config';
import { heroMenuItems as heroMenuItemsConfig } from '../config';

const heroBlockName = NamesOfBlocks.HERO;
const heroMenuItems = [ ...heroMenuItemsConfig, ...generalMenuItems ];

addFilter(
	'kubio.rightClickMenu.menuItems',
	heroBlockName,
	( menuItems, blockName ) => {
		if ( blockName === heroBlockName ) {
			return heroMenuItems;
		}

		return menuItems;
	}
);
