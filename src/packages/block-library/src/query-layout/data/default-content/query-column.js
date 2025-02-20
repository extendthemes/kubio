import { COLUMN_TYPE_VALUES, columnTypePath } from '../../config';
import { ColumnFactory } from '../../../column/generators/default';
import {
	applyColumnWidth,
	getAutoColumn,
	getPercentageColumn,
} from '../../../column/utils';
import _ from 'lodash';
import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';

const columnProps = {};

_.set( columnProps, columnTypePath, COLUMN_TYPE_VALUES.QUERY );

const loopBlock = composeBlockWithStyle( NamesOfBlocks.LOOP, {} );
const queryBlock = composeBlockWithStyle(
	NamesOfBlocks.QUERY,
	{
		attributes: {
			useMainQuery: true,
		},
	},
	[ loopBlock ]
);

const QueryColumn = ColumnFactory(
	{
		_style: applyColumnWidth(
			{},
			getAutoColumn(),
			getPercentageColumn( 100 )
		),
		props: columnProps,
	},
	[ queryBlock ]
);

export { QueryColumn };
