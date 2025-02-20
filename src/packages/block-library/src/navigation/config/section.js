import { __ } from '@wordpress/i18n';
import Types from './types.json';
import _ from 'lodash';
import { MENU_ITEMS as BASE_MENU_ITEMS } from '../../section/components/section-options';

const WidthTypesEnum = Types.WidthTypes;

const WidthTypesClasses = {
	[ WidthTypesEnum.FULL_WIDTH ]: 'h-section-fluid-container',
	[ WidthTypesEnum.BOXED ]: 'h-section-boxed-container',
};

const widthTypesOptions = [
	{ value: WidthTypesEnum.BOXED, label: __( 'Container', 'kubio' ) },
	{ value: WidthTypesEnum.FULL_WIDTH, label: __( 'Full', 'kubio' ) },
];

const EDIT_LAYOUT = _.merge( {}, BASE_MENU_ITEMS.EDIT_LAYOUT, {
	label: __( 'Change nav layout', 'kubio' ),
} );
const SELECT_BLOCK = _.merge( {}, BASE_MENU_ITEMS.SELECT_BLOCK, {
	label: __( 'Nav settings', 'kubio' ),
} );

const navMenuItems = [
	[ BASE_MENU_ITEMS.CHANGE_BACKGROUND, EDIT_LAYOUT ],
	[ SELECT_BLOCK ],
];

export { WidthTypesEnum, WidthTypesClasses, widthTypesOptions, navMenuItems };
