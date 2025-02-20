import { StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.TEXT ]: {
		label: __( 'Author', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
				StylesEnum.TEXT_SHADOW,
				StylesEnum.TRANSITION,
			],
			states: [ 'normal', 'hover' ],
		},
	},
	[ ElementsEnum.LINK ]: {
		internal: true,
		supports: {
			states: [ 'normal', 'hover' ],
		},
	},
};

export { ElementsEnum, elementsByName };
