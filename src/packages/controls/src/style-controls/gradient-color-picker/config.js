import { __ } from '@wordpress/i18n';

const pickerValues = {
	COLOR: 'none',
	GRADIENT: 'gradient',
};

const pickerOptions = [
	{ value: pickerValues.COLOR, label: __( 'Color', 'kubio' ) },
	{ value: pickerValues.GRADIENT, label: __( 'Gradient', 'kubio' ) },
];

const picker = {
	values: pickerValues,
	options: pickerOptions,
	defaultValue: pickerValues.COLOR,
};

export { picker };

const properties = {
	picker,
};
export default properties;
