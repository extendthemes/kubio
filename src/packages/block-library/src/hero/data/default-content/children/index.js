import { getButtonGroupDefault } from './button-group';
import { textDefault } from './text';
import { headingDefault } from './heading';
import {
	convertTemplateFormatToBlock,
	createBlockWithDataHelper,
} from '@kubio/core';
import { COLUMN_TYPE_VALUES, columnTypePath } from '../../../config';

const ColumnContentDefault = [
	headingDefault,
	textDefault,
	getButtonGroupDefault,
];

const ColumnComponent = () => {
	const column = createBlockWithDataHelper(
		'kubio/column',
		( dataHelper ) => {
			dataHelper.setProp( columnTypePath, COLUMN_TYPE_VALUES.TEXT );
		}
	);
	const innerBlocks = ColumnContentDefault.map( ( defaultItem ) => {
		if ( typeof defaultItem === 'function' ) {
			return defaultItem();
		}
		return defaultItem;
	} );
	column.innerBlocks = convertTemplateFormatToBlock( innerBlocks );
	return column;
};

export { ColumnContentDefault, ColumnComponent };
