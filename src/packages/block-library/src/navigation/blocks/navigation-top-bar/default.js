import { COLUMN_TYPE_VALUES } from './config';
// eslint-disable-next-line no-unused-vars
import { ColumnContentDefault } from './data/default-content/children';
import { RowFactory } from '../../../row/default';
import { ColumnFactory } from '../../../column/generators/default';

const Column = ColumnFactory(
	{
		attributes: {
			heroType: COLUMN_TYPE_VALUES.TEXT,
		},
	},
	ColumnContentDefault
);

const Row = RowFactory(
	{
		props: {
			layout: { equalWidth: true },
		},
	},
	[ Column ]
);

export { Row as TopBarDefault, Column };
