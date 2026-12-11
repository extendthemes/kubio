import {
	StatesPresetsEnum,
	StylesEnum as AdvancedStylesEnum,
} from '@kubio/style-manager';

import metadata from './block.json';
import { BackgroundUiUtils } from '@kubio/controls';
import { __ } from '@wordpress/i18n';

const StylesEnum = metadata.supports.kubio.elementsEnum;
const elementsByName = {
	[ StylesEnum.CONTAINER ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				AdvancedStylesEnum.BACKGROUND,
				AdvancedStylesEnum.SEPARATORS,
				AdvancedStylesEnum.SPACING,
				AdvancedStylesEnum.BORDER,
				AdvancedStylesEnum.TYPOGRAPHY_FOR_CONTAINER_ADVANCED,
				AdvancedStylesEnum.TRANSFORM,
				AdvancedStylesEnum.TRANSITION,
				AdvancedStylesEnum.EFFECTS,
			],
			states: StatesPresetsEnum.BASIC,
			filters: BackgroundUiUtils.FiltersPreset.CONTAINER,
		},
	},
};

export { StylesEnum, elementsByName };
