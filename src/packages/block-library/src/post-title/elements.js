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

				StylesEnum.TYPOGRAPHY_FOR_HEADING,
				StylesEnum.TEXT_SHADOW,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},
};

export { ElementsEnum, elementsByName };
