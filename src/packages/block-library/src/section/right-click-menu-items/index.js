import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../blocks-list';
import { generalMenuItems } from '../../common/filters/right-click-menu/config';
import { MENU_ITEMS } from '../components/section-options/menu-items';

const CHANGE_SECTION_BACKGROUND = MENU_ITEMS.CHANGE_BACKGROUND;
const CHANGE_SECTION_LAYOUT = {
	...MENU_ITEMS.EDIT_LAYOUT,
	label: __( 'Change layout', 'kubio' ),
};

const sectionMenuItems = [
	[
		MENU_ITEMS.CHANGE_IMAGE_VIDEO,
		CHANGE_SECTION_BACKGROUND,
		CHANGE_SECTION_LAYOUT,
	],
	...generalMenuItems,
];

addFilter(
	'kubio.rightClickMenu.menuItems',
	NamesOfBlocks.SECTION,
	( menuItems, blockName ) => {
		if ( blockName === NamesOfBlocks.SECTION ) {
			return sectionMenuItems;
		}

		return menuItems;
	}
);
