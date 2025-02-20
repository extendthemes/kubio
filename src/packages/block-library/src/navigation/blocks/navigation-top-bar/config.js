import { MENU_ITEMS as BASE_MENU_ITEMS } from '../../../section/components/section-options';
import _ from 'lodash';
import { __ } from '@wordpress/i18n';

const COLUMN_TYPE_VALUES = {
	TEXT: 'text',
	MEDIA: 'media',
};

const EDIT_LAYOUT = _.merge( {}, BASE_MENU_ITEMS.EDIT_LAYOUT, {
	label: __( 'Change top bar layout', 'kubio' ),
} );

const SELECT_BLOCK = _.merge( {}, BASE_MENU_ITEMS.SELECT_BLOCK, {
	label: __( 'Top bar settings', 'kubio' ),
} );

const topBarMenuItems = [
	[ BASE_MENU_ITEMS.CHANGE_BACKGROUND, EDIT_LAYOUT ],
	[ SELECT_BLOCK ],
];

export { COLUMN_TYPE_VALUES };

export {
	WidthTypesEnum,
	WidthTypesClasses,
	widthTypesOptions,
} from '../../../section/config';

export { topBarMenuItems };
