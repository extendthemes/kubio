import _ from 'lodash';
import { __ } from '@wordpress/i18n';
import { createBlockWithDataHelper } from '@kubio/core';
import { defaultAssetURL } from '@kubio/utils';
import {
	HERO_LAYOUT_VALUES,
	HERO_TYPES_FREE_VALUES,
	HERO_LAYOUT_OPTIONS,
} from '@kubio/constants';

import { ColumnComponent } from '../../../../data/default-content/children';
import { COLUMN_TYPE_VALUES, columnTypePath } from '../../../../config';
import { getPercentageColumn } from '../../../../../column/utils';
import NamesOfBlocks from '../../../../../blocks-list';

// the layouts offered, ( the layout a hero already has is added to them, hero-layout/index.js )
let layoutOptions = HERO_LAYOUT_OPTIONS.filter( ( option ) =>
	HERO_TYPES_FREE_VALUES.includes( option.value )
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

// fills the last row of tiles ( `columns` per row ) with empty ones
const insertDummyItems = ( items, columns = 3 ) => {
	const newItems = _.cloneDeep( items );
	const itemsOnLastRow = items.length % columns;
	let missingItems = 0;
	if ( itemsOnLastRow ) {
		missingItems = columns - itemsOnLastRow;
	}
	for ( let i = 0; i < missingItems; i++ ) {
		// eslint-disable-next-line no-restricted-syntax -- a throwaway value for the filler items, not a DOM id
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
let MEDIA_TYPE_OPTIONS = [
	{ label: __( 'Image', 'kubio' ), value: MEDIA_TYPE_VALUES.IMAGE },
	{ label: __( 'Video', 'kubio' ), value: MEDIA_TYPE_VALUES.VIDEO },
	{ label: __( 'Custom', 'kubio' ), value: MEDIA_TYPE_VALUES.CUSTOM },
];

const layout = {
	options: layoutOptions,
	allOptions: HERO_LAYOUT_OPTIONS,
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
	const image = imageFactory();

	column.innerBlocks = [ image ];

	return column;
};

const videoFactory = () => {
	return createBlockWithDataHelper( NamesOfBlocks.VIDEO );
};

// a picture to show (Kubio's default one), not an empty image block asking for one: what a layout chosen adds draws
// as a hero
function imageFactory() {
	return createBlockWithDataHelper( NamesOfBlocks.IMAGE, ( dataHelper ) => {
		dataHelper.setAttribute(
			'url',
			defaultAssetURL( 'default-image.png' )
		);
	} );
}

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
