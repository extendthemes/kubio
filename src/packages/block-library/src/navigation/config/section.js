import { __ } from '@wordpress/i18n';
import Types from './types.json';

const WidthTypesEnum = Types.WidthTypes;

const WidthTypesClasses = {
	[ WidthTypesEnum.FULL_WIDTH ]: 'h-section-fluid-container',
	[ WidthTypesEnum.BOXED ]: 'h-section-boxed-container',
};

const widthTypesOptions = [
	{ value: WidthTypesEnum.BOXED, label: __( 'Container', 'kubio' ) },
	{ value: WidthTypesEnum.FULL_WIDTH, label: __( 'Full', 'kubio' ) },
];

export { WidthTypesClasses, WidthTypesEnum, widthTypesOptions };
