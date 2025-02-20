import {
	mediaColumn,
	textColumn,
	frontPageTextColumn,
	rowAttributes,
} from './elements';

const mediaOnRight = {
	name: 'kubio/row',
	attributes: rowAttributes,
	innerBlocks: [ textColumn( 50, 80 ), mediaColumn( 50 ) ],
};

const frontPageMediaOnRight = {
	name: 'kubio/row',
	attributes: rowAttributes,
	innerBlocks: [ frontPageTextColumn( 50, 80 ), mediaColumn( 50 ) ],
};

export { mediaOnRight, frontPageMediaOnRight };
