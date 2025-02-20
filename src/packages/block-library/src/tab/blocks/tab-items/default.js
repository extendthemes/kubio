import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';
import { generateSlug } from '@kubio/utils';

const tabItemFactory = ( title ) =>
	composeBlockWithStyle( NamesOfBlocks.TAB_ITEM, {
		attributes: {
			title,
			slug: generateSlug( title ),
		},
	} );
const TabItemsFactory = () => {
	return [
		tabItemFactory( 'Tab title 1' ),
		tabItemFactory( 'Tab title 2' ),
		tabItemFactory( 'Tab title 3' ),
	];
};
export { TabItemsFactory };
