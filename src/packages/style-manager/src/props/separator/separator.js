import config from './config.json';

// the divider picker options ( labels, the PRO tags ) are built in the dividers control ( controls
// style-controls/dividers ): `@kubio/pro` can not be imported here, style-manager loads in the styles worker

const defaultValue = config.definitions.separator.default;
const separators = config.enums.separators;

const heightUnitsOptions = [
	{ label: 'PX', value: 'px' },
	{ label: '%', value: '%' },
];

const heightUnitsSettings = {
	px: {
		min: 0,
		max: 300,
		step: 1,
	},
	'%': {
		min: 0,
		max: 100,
		step: 1,
	},
};

const separator = {
	name: 'separator',
	separators,
	heightUnitsOptions,
	heightUnitsSettings,
	default: defaultValue,
};

export default separator;
