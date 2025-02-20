import {
	mediaColumn,
	textColumn,
	frontPageTextColumn,
	rowAttributes,
} from './elements';

const mediaOnBottom = {
	name: 'kubio/row',
	attributes: rowAttributes,
	innerBlocks: [ textColumn( 80 ), mediaColumn( 80 ) ],
};

const frontPageMediaOnBottom = {
	name: 'kubio/row',
	attributes: rowAttributes,
	innerBlocks: [ frontPageTextColumn( 80 ), mediaColumn( 80 ) ],
};

export { mediaOnBottom, frontPageMediaOnBottom };
