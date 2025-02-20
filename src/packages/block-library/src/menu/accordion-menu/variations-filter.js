import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../blocks-list';
import { __ } from '@wordpress/i18n';

const blockDescription = __(
	'Add your main web pages to a stylish accordion menu that will help your visitors find the content they need.',
	'kubio'
);

const variationsFilter = ( variation, asTemplate ) => {
	if ( variation ) {
		variation.innerBlocks = variation?.innerBlocks?.length
			? variation.innerBlocks
			: [
					composeBlockWithStyle(
						NamesOfBlocks.MENU_ITEMS,
						{},
						[],
						asTemplate
					),
			  ];
	}

	if ( variation?.isDefault ) {
		return {
			...variation,
			description: blockDescription,
		};
	}

	return variation;
};

export { variationsFilter };
