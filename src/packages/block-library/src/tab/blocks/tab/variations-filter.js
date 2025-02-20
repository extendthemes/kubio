import { __ } from '@wordpress/i18n';
import { isEmpty } from 'lodash';
import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';

const blockDescription = __(
	'Make use of tabs to improve navigation and user experience. Style your tabs in the normal, hover, and active state.',
	'kubio'
);

const variationsFilter = ( variation ) => {
	// if the tab does not have navigation items by default add one
	if (
		variation?.innerBlocks?.[ 0 ]?.[ 2 ] &&
		isEmpty( variation?.innerBlocks?.[ 0 ]?.[ 2 ] )
	) {
		variation.innerBlocks[ 0 ][ 2 ] = [
			composeBlockWithStyle( NamesOfBlocks.TAB_NAVIGATION_ITEM ),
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
