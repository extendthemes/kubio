import { RowFactory } from '../../../row/default';
import { QueryColumn } from './query-column';
import { SidebarColumn } from './sidebar-column';

const Row = RowFactory(
	{
		props: {
			layout: { equalWidth: false },
		},
		attributes: {
			templateLock: 'all',
		},
	},
	[ QueryColumn, SidebarColumn ]
);

export { Row };
