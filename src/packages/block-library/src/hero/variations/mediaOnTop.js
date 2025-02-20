import {
	mediaColumn,
	textColumn,
	frontPageTextColumn,
	rowAttributes,
} from './elements';

const mediaOnTop = {
	name: 'kubio/row',
	attributes: rowAttributes,
	innerBlocks: [ mediaColumn( 80 ), textColumn( 80 ) ],
};

const frontPageMediaOnTop = {
	name: 'kubio/row',
	attributes: rowAttributes,
	innerBlocks: [ mediaColumn( 80 ), frontPageTextColumn( 80 ) ],
};

export { mediaOnTop, frontPageMediaOnTop };
