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
				// filters and the fade ( a band fading out into the next one ); the hero and the query layout share it
				StylesEnum.EFFECTS,
			],
			states: StatesPresetsEnum.BASIC,
			separator: true,
			filters: {
				...BackgroundUiUtils.FiltersPreset.CONTAINER,
				// no glass: a section fills the page width, there is nothing behind it to blur
				[ StylesEnum.EFFECTS ]: { parts: [ 'filters', 'fade' ] },
				transition: {
					manuallyEnabled: true,
				},
			},
		},
	},
};

export { SectionElementsEnum, elementsByName };
