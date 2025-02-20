import { COLUMN_TYPE_VALUES, columnTypePath } from './config';
// eslint-disable-next-line no-unused-vars
import { ColumnContentDefault } from './data/default-content/children';
import { RowFactory } from '../row/default';
import { ColumnFactory } from '../column/generators/default';
import _ from 'lodash';
import { applyColumnWidth, getPercentageColumn } from '../column/utils';
const columnProps = {};
_.set( columnProps, columnTypePath, COLUMN_TYPE_VALUES.TEXT );

const Column = ColumnFactory(
	{
		props: columnProps,
		_style: applyColumnWidth(
			{},
			getPercentageColumn( 80 ),
			getPercentageColumn( 100 )
		),
	},
	ColumnContentDefault
);

const Row = RowFactory(
	{
		props: {
			layout: { equalWidth: false },
		},
	},
	[ Column ]
);

const template = [ Row ];
export { template };
