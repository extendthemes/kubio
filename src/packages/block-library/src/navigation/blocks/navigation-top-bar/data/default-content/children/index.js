import {
	convertTemplateFormatToBlock,
	createBlockWithDataHelper,
} from '@kubio/core';
import { COLUMN_TYPE_VALUES } from '../../../config';

const ColumnContentDefault = [];

const ColumnComponent = () => {
	const column = createBlockWithDataHelper(
		'kubio/column',
		( dataHelper ) => {}
	);
	column.innerBlocks = convertTemplateFormatToBlock( ColumnContentDefault );
	return column;
};

export { ColumnContentDefault, ColumnComponent };
