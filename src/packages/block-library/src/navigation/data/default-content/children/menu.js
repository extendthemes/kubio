import { getBlockDefaultVariation } from '@kubio/core';
import NamesOfBlocks from '../../../../blocks-list';
import _ from 'lodash';

const menuDefault = () => {
	const defaultVariation =
		getBlockDefaultVariation( NamesOfBlocks.DROPDOWN_MENU ) || {};
	const defaultInnerBlocks = _.get( defaultVariation, 'innerBlocks', [] );
	defaultVariation.innerBlocks = defaultInnerBlocks.map(
		( [ name, attributes, innerBlocks ] ) => {
			if ( name === NamesOfBlocks.MENU_ITEMS ) {
				attributes = {
					...attributes,
					location: 'header-menu',
				};
			}

			return [ name, attributes, innerBlocks ];
		}
	);

	return [
		NamesOfBlocks.DROPDOWN_MENU,
		defaultVariation.attributes,
		defaultVariation.innerBlocks,
	];
};

export { menuDefault };
