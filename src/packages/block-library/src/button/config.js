import { buttonSize } from './inspector/content/button-size/config';
import { __ } from '@wordpress/i18n';

const iconPositionValues = {
	AFTER: 'after',
	BEFORE: 'before',
};

const iconPositionOptions = [
	// translators: icon position relative to the button text: the icon is placed after the text
	{ label: __( 'After', 'kubio' ), value: iconPositionValues.AFTER },
	// translators: icon position relative to the button text: the icon is placed before the text
	{ label: __( 'Before', 'kubio' ), value: iconPositionValues.BEFORE },
];
const horizontalPaddingOptions = {
	min: 0,
	max: 100,
	step: 1,
	capMax: false,
};

const verticalPaddingOptions = {
	min: 0,
	max: 30,
	step: 1,
	capMax: false,
};

const iconPosition = {
	values: iconPositionValues,
	options: iconPositionOptions,
};

const properties = {
	iconPosition,
	buttonSize,
	horizontalPaddingOptions,
	verticalPaddingOptions,
};

export { properties };
