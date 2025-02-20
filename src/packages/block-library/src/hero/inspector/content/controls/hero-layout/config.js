import _ from 'lodash';
import { __ } from '@wordpress/i18n';
import { addProTagToItems } from '@kubio/pro';
import { createBlockWithDataHelper } from '@kubio/core';
import {
	HERO_LAYOUT_VALUES,
	HERO_TYPES_FREE_VALUES,
	HERO_LAYOUT_OPTIONS,
} from '@kubio/constants';

import { ColumnComponent } from '../../../../data/default-content/children';
import { COLUMN_TYPE_VALUES, columnTypePath } from '../../../../config';
import { getPercentageColumn } from '../../../../../column/utils';
import NamesOfBlocks from '../../../../../blocks-list';

const layoutOptions = addProTagToItems(
	HERO_LAYOUT_OPTIONS,
	HERO_TYPES_FREE_VALUES
);

const dummyItem = {
	icon: null,
	label: '',
	value: '',
	isDummy: true,
	visibilityByMedia: {
		desktop: true,
		tablet: true,
		mobile: true,
	},
};

const insertDummyItems = ( items ) => {
	const newItems = _.cloneDeep( items );
	const itemsOnLastRow = items.length % 3;
	let missingItems = 0;
	if ( itemsOnLastRow ) {
		missingItems = 3 - itemsOnLastRow;
	}
	for ( let i = 0; i < missingItems; i++ ) {
		newItems.push( { ...dummyItem, value: Math.random() } );
	}
	return newItems;
};
const MEDIA_TYPE_VALUES = {
	IMAGE: NamesOfBlocks.IMAGE,
	VIDEO: NamesOfBlocks.VIDEO,
	IMAGE_SET: NamesOfBlocks.MULTIPLE_IMAGES,
	CUSTOM: 'custom',
};
const MEDIA_TYPE_FREE_VALUES = [
	MEDIA_TYPE_VALUES.IMAGE,
	MEDIA_TYPE_VALUES.VIDEO,
	MEDIA_TYPE_VALUES.CUSTOM,
];
let MEDIA_TYPE_OPTIONS = [
	{ label: __( 'Image', 'kubio' ), value: MEDIA_TYPE_VALUES.IMAGE },
	{ label: __( 'Video', 'kubio' ), value: MEDIA_TYPE_VALUES.VIDEO },
	{
		label: __( 'Image Collage', 'kubio' ),
		value: MEDIA_TYPE_VALUES.IMAGE_SET,
	},
	{ label: __( 'Custom', 'kubio' ), value: MEDIA_TYPE_VALUES.CUSTOM },
];

MEDIA_TYPE_OPTIONS = addProTagToItems(
	MEDIA_TYPE_OPTIONS,
	MEDIA_TYPE_FREE_VALUES
);

const layout = {
	options: layoutOptions,
	values: HERO_LAYOUT_VALUES,
};

const mediaType = {
	options: MEDIA_TYPE_OPTIONS,
	values: MEDIA_TYPE_VALUES,
};

const mediaColumnFactory = ( width = 100 ) => {
	const column = createBlockWithDataHelper(
		'kubio/column',
		( dataHelper ) => {
			dataHelper.setProp( columnTypePath, COLUMN_TYPE_VALUES.MEDIA );

			dataHelper.setLocalStyle(
				'columnWidth',
				getPercentageColumn( width ),
				{
					styledComponent: 'container',
				}
			);
		}
	);
	const image = createBlockWithDataHelper( NamesOfBlocks.IMAGE, _.noop );

	column.innerBlocks = [ image ];

	return column;
};

const videoFactory = () => {
	return createBlockWithDataHelper( NamesOfBlocks.VIDEO );
};

const imageFactory = () => {
	return createBlockWithDataHelper( NamesOfBlocks.IMAGE );
};

const multipleImagesFactory = () => {
	return createBlockWithDataHelper( NamesOfBlocks.MULTIPLE_IMAGES );
};

const layoutDefaults = {
	getMediaColumnTopBottom: () => mediaColumnFactory( 80 ),
	getMediaColumnLeftRight: () => mediaColumnFactory( 50 ),
	getTextColumn: ColumnComponent,
	getMediaColumnVideo: videoFactory,
	getMediaColumnImage: imageFactory,
	getMediaColumnMultipleImages: multipleImagesFactory,
};

const properties = {
	layout,
	mediaType,
};

export { properties, layoutDefaults, insertDummyItems };
