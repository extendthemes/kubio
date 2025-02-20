import { textColumn, frontPageTextColumn, rowAttributes } from './elements';

const textOnly = {
	name: 'kubio/row',
	attributes: rowAttributes,
	innerBlocks: [ textColumn( 100 ) ],
};

const frontPageTextOnly = {
	name: 'kubio/row',
	attributes: rowAttributes,
	innerBlocks: [ frontPageTextColumn( 100 ) ],
};

export { textOnly, frontPageTextOnly };
