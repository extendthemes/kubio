import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../blocks-list';
import { variationsFilter as offscreenVariationsFilter } from '../offscreen/variations-filter';
import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Add your main web pages and products to a stylish dropdown menu with this Gutenberg block.',
	'kubio'
);

const variationsFilter = ( variation, asTemplate = false ) => {
	variation.innerBlocks = variation?.innerBlocks?.length
		? variation.innerBlocks
		: [
				composeBlockWithStyle(
					NamesOfBlocks.MENU_ITEMS,
					{},
					[],
					asTemplate
				),
				composeBlockWithStyle(
					NamesOfBlocks.MENU_OFFSCREEN,
					{},
					offscreenVariationsFilter( null, asTemplate ).innerBlocks,
					asTemplate
				),
		  ];

	variation.attributes = {
		...variation?.attributes,
		showOffscreenMenuOn: '', // make the showOffscreenMenuOn empty so it can be set properly depending on the area where the block is inserted
	};

	if ( variation?.isDefault ) {
		return {
			...variation,
			description: blockDescription,
		};
	}

	return variation;
};

export { variationsFilter };
