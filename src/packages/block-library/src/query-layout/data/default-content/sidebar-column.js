import { COLUMN_TYPE_VALUES, columnTypePath } from '../../config';
import { ColumnFactory } from '../../../column/generators/default';
import { applyColumnWidth, getPercentageColumn } from '../../../column/utils';
import _ from 'lodash';
import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';

const columnProps = {};
_.set( columnProps, columnTypePath, COLUMN_TYPE_VALUES.SIDEBAR );

const getSidebarBlock = ( currentTheme ) => {
	return composeBlockWithStyle( NamesOfBlocks.SIDEBAR, {
		attributes: {
			slug: null,
			theme: currentTheme,
		},
	} );
};

const sidebarColumnFactory = ( currentTheme ) => {
	const sidebarBlock = getSidebarBlock( currentTheme );
	return ColumnFactory(
		{
			_style: applyColumnWidth(
				{},
				getPercentageColumn( 25 ),
				getPercentageColumn( 100 ),
				getPercentageColumn( 33 )
			),
			props: columnProps,
		},
		[ sidebarBlock ]
	);
};

const SidebarColumn = sidebarColumnFactory();

export { SidebarColumn, sidebarColumnFactory };
