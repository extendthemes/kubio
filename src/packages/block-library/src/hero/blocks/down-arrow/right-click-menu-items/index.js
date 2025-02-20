import { addFilter } from '@wordpress/hooks';
import _ from 'lodash';
import NamesOfBlocks from '../../../../blocks-list';
import { generalMenuItems } from '../../../../common/filters/right-click-menu/config';

const downArrowBlockName = NamesOfBlocks.DOWN_ARROW;
const downArrowMenuItems = [
	..._.map( generalMenuItems, function ( items ) {
		return _.filter( items, function ( item ) {
			return item.label !== 'Duplicate';
		} );
	} ),
];

addFilter(
	'kubio.rightClickMenu.menuItems',
	downArrowBlockName,
	( menuItems, blockName ) => {
		if ( blockName === downArrowBlockName ) {
			return downArrowMenuItems;
		}

		return menuItems;
	}
);
