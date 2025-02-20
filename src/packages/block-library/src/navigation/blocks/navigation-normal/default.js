import { composeBlockWithStyle, getBlockDefaultVariation } from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';
import { RowTemplates } from '../../../row/variations';
import { RowFactory } from '../../../row/default';
import { ColumnFactory } from '../../../column/generators/default';
import {
	applyColumnWidth,
	getAutoColumn,
	getFitToContentColumn,
} from '../../../column/utils';
import _ from 'lodash';

const markColumnType = ( options, type ) => {
	return _.merge( options, {
		props: {
			internal: { navContent: { type } },
		},
	} );
};

const NavigationColumnFactory = ( type, options, children ) => {
	return ColumnFactory( markColumnType( options, type ), children );
};

const NavColumnsTypes = {
	LOGO: 'logo',
	SPACING: 'spacing',
	CUSTOM: 'custom',
	MENU: 'menu',
};

const withColumnWidth = ( options, width, mobileWidth ) => {
	return _.merge( options, {
		_style: applyColumnWidth( {}, width, mobileWidth ),
	} );
};

const NavigationRow = ( menu ) => {
	return RowFactory(
		{
			props: {
				layout: { equalWidth: false },
			},
		},
		[
			NavigationColumnFactory(
				NavColumnsTypes.LOGO,
				withColumnWidth( {}, getFitToContentColumn() ),
				[ logo() ]
			),
			NavigationColumnFactory(
				NavColumnsTypes.SPACING,
				withColumnWidth( {}, getAutoColumn(), getAutoColumn() ),
				[]
			),
			NavigationColumnFactory(
				NavColumnsTypes.MENU,
				withColumnWidth( {}, getFitToContentColumn() ),
				[ menu ]
			),
		]
	);
};

const logo = () => {
	return composeBlockWithStyle( NamesOfBlocks.LOGO, {
		attributes: {},
	} );
};

const menuFactory = () => {
	const defaultVariation = getBlockDefaultVariation(
		NamesOfBlocks.DROPDOWN_MENU
	);
	if ( defaultVariation ) {
		return [
			defaultVariation?.name,
			defaultVariation?.attributes,
			defaultVariation?.innerBlocks,
		];
	}
	return null;
};

const ItemsFactory = () => {
	const menu = menuFactory();
	let items = null;
	if ( menu ) {
		items = [ NavigationRow( menu ) ];
	}
	return items;
};

export { ItemsFactory };
