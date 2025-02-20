import {
	mediaColumn,
	textColumn,
	frontPageTextColumn,
	rowAttributes,
} from './elements';

const mediaOnLeft = {
	name: 'kubio/row',
	attributes: rowAttributes,
	innerBlocks: [ mediaColumn( 50 ), textColumn( 50, 80 ) ],
};

const frontPageMediaOnLeft = {
	name: 'kubio/row',
	attributes: rowAttributes,
	innerBlocks: [ mediaColumn( 50 ), frontPageTextColumn( 50, 80 ) ],
};

export { mediaOnLeft, frontPageMediaOnLeft };
