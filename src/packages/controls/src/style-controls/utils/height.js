import { HeightTypesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';

const heightTypesOptions = [
	{ value: HeightTypesEnum.FIT_TO_CONTENT, label: __( 'Auto', 'kubio' ) },
	{
		value: HeightTypesEnum.FULL_SCREEN,
		label: __( 'Full screen (100%)', 'kubio' ),
	},
	// the screen as seen less the navigation above (svh): a hero under a bar that fits a phone's screen. Only the hero
	// offers it ( CustomHeightControl withScreenHeight )
	{
		value: HeightTypesEnum.SCREEN_BELOW_NAVIGATION,
		label: __( 'Full screen (available space)', 'kubio' ),
	},
	{
		value: HeightTypesEnum.MIN_HEIGHT,
		label: __( 'Min height', 'kubio' ),
	},
];

// the other blocks: no screen height below the navigation
const heightTypesOptionsWithoutScreen = heightTypesOptions.filter(
	( option ) => option.value !== HeightTypesEnum.SCREEN_BELOW_NAVIGATION
);

const heightUnitsOptions = [
	{ label: 'PX', value: 'px' },
	{ label: 'VH', value: 'vh' },
];

const heightUnitsConfig = {
	px: {
		min: 0,
		max: 1000,
		step: 1,
	},
	vh: {
		min: 0,
		max: 100,
		step: 1,
	},
};

export {
	heightTypesOptions,
	heightTypesOptionsWithoutScreen,
	heightUnitsConfig,
	heightUnitsOptions,
};
