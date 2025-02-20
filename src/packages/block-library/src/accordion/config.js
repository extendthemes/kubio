import { __ } from '@wordpress/i18n';

const titlesStatesValues = {
	NORMAL: 'normal',
	HOVER: 'hover',
	ACTIVE: 'customActive',
};
const titlesStatesOptions = [
	{ label: __( 'Normal', 'kubio' ), value: titlesStatesValues.NORMAL },
	{ label: __( 'Hover', 'kubio' ), value: titlesStatesValues.HOVER },
	{ label: __( 'Active', 'kubio' ), value: titlesStatesValues.ACTIVE },
];
const titlesStates = {
	values: titlesStatesValues,
	options: titlesStatesOptions,
};

const iconPositionValues = {
	LEFT: 'left',
	RIGHT: 'right',
};

const iconPositionOptions = [
	{ label: __( 'Left', 'kubio' ), value: iconPositionValues.LEFT },
	{ label: __( 'Right', 'kubio' ), value: iconPositionValues.RIGHT },
];

const iconPosition = {
	values: iconPositionValues,
	options: iconPositionOptions,
};
const properties = {
	titlesStates,
	iconPosition,
};

export { properties };
