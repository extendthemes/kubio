import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';

import metadata from './block.json';
const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.CONTAINER ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
				StylesEnum.TYPOGRAPHY_FOR_CONTAINER,
			],
			states: StatesPresetsEnum.BASIC,
		},
		default: true,
	},
};

export { ElementsEnum, elementsByName };
