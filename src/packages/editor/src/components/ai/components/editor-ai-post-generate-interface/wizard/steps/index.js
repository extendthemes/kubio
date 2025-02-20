import { ColorSchemeStep } from './color-scheme-step';
import { getImageStep, IMAGE_TYPES } from './image-step';
import { TypographyStep } from './typography-step';
import { __ } from '@wordpress/i18n';

const steps = [
	{
		value: IMAGE_TYPES.BG_IMAGE,
		Component: getImageStep( IMAGE_TYPES.BG_IMAGE ),
		nextButtonLabel: __( 'Continue', 'kubio' ),
	},
	{
		value: IMAGE_TYPES.BG_SLIDESHOW,
		Component: getImageStep( IMAGE_TYPES.BG_SLIDESHOW ),
		nextButtonLabel: __( 'Continue', 'kubio' ),
	},
	{
		value: IMAGE_TYPES.COLUMN_BG_IMG,
		Component: getImageStep( IMAGE_TYPES.COLUMN_BG_IMG ),
		nextButtonLabel: __( 'Continue', 'kubio' ),
	},
	{
		value: IMAGE_TYPES.IMAGE_BLOCK,
		Component: getImageStep( IMAGE_TYPES.IMAGE_BLOCK ),
		nextButtonLabel: __( 'Continue', 'kubio' ),
	},
	{
		value: 'colorScheme',
		Component: ColorSchemeStep,
		nextButtonLabel: __( 'Continue', 'kubio' ),
	},
	{
		value: 'typography',
		Component: TypographyStep,
		nextButtonLabel: __( 'Finish', 'kubio' ),
	},
];

export { steps };
