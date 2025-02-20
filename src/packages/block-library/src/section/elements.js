import { BackgroundUiUtils } from '@kubio/controls';
import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';

const SectionElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ SectionElementsEnum.OUTER ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.TRANSITION,
				StylesEnum.BACKGROUND,
				StylesEnum.SEPARATORS,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
				StylesEnum.TYPOGRAPHY_FOR_CONTAINER_ADVANCED,
				StylesEnum.TRANSFORM,
			],
			states: StatesPresetsEnum.BASIC,
			separator: true,
			filters: {
				...BackgroundUiUtils.FiltersPreset.CONTAINER,
				transition: {
					manuallyEnabled: true,
				},
			},
		},
	},
};

export { SectionElementsEnum, elementsByName };
