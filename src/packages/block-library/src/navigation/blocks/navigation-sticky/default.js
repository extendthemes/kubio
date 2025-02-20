import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';
import { generateSlug } from '@kubio/utils';
import { RowTemplates } from '../../../row/variations';

const itemFactory = ( title ) =>
	composeBlockWithStyle( NamesOfBlocks.TAB_ITEM, {
		attributes: {
			title,
			slug: generateSlug( title ),
		},
	} );

const ItemsFactory = () => {
	return [ RowTemplates.Default ];
};
export { ItemsFactory };
