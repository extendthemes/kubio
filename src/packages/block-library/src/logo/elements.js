import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';

import metadata from './block.json';
import { __ } from '@wordpress/i18n';

const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.CONTAINER ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},

	[ ElementsEnum.TEXT ]: {
		label: __( 'Text', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
			filters: {
				[ StylesEnum.BORDER ]: {
					supportsBoxShadow: false,
				},
			},
		},
	},
	[ ElementsEnum.GENERAL_IMAGE_STYLE ]: {
		label: __( 'Image', 'kubio' ),
		supports: {
			styles: [ StylesEnum.SPACING, StylesEnum.BORDER ],
			states: StatesPresetsEnum.NONE,
			filters: {
				[ StylesEnum.BORDER ]: {
					supportsBoxShadow: false,
				},
				[ StylesEnum.SPACING ]: {
					supportsPadding: false,
				},
			},
		},
	},
};

export { ElementsEnum, elementsByName };
