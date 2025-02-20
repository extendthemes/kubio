import { __ } from '@wordpress/i18n';

const statesValues = {
	NORMAL: 'normal',
	HOVER: 'hover',
	// ACTIVE: 'customActive',
};
const statesOptions = [
	{ label: __( 'Normal', 'kubio' ), value: statesValues.NORMAL },
	{ label: __( 'Hover', 'kubio' ), value: statesValues.HOVER },
	// { label: __('Active', 'kubio'), value: titlesStatesValues.ACTIVE },
];
const states = {
	values: statesValues,
	options: statesOptions,
};

export { states, statesOptions, statesValues };
