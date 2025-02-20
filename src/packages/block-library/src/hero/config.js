import { MENU_ITEMS as BASE_MENU_ITEMS } from '../section/components/section-options';
import _ from 'lodash';
import { __ } from '@wordpress/i18n';

const COLUMN_TYPE_VALUES = {
	TEXT: 'text',
	MEDIA: 'media',
};

const columnTypePath = 'internal.heroSection.type';

export { COLUMN_TYPE_VALUES, columnTypePath };

const EDIT_LAYOUT = _.merge( {}, BASE_MENU_ITEMS.EDIT_LAYOUT, {
	label: __( 'Change hero layout', 'kubio' ),
} );
const SELECT_BLOCK = _.merge( {}, BASE_MENU_ITEMS.SELECT_BLOCK, {
	label: __( 'Hero settings', 'kubio' ),
} );

const heroMenuItems = [
	[
		BASE_MENU_ITEMS.CHANGE_IMAGE_VIDEO,
		BASE_MENU_ITEMS.CHANGE_BACKGROUND,
		EDIT_LAYOUT,
	],
	// [ BASE_MENU_ITEMS.TOGGLE_ADVANCED_MODE ],
	[ SELECT_BLOCK ],
];

export {
	WidthTypesEnum,
	WidthTypesClasses,
	widthTypesOptions,
} from '../section/config';
export { heroMenuItems };
