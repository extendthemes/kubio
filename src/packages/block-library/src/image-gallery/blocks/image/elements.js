import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';
const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.IMAGE_CONTAINER ]: {
		label: __( 'Image Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},
	[ ElementsEnum.IMAGE ]: {
		label: __( 'Image', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},
	[ ElementsEnum.CAPTION ]: {
		label: __( 'Caption', 'kubio' ),
		tag: 'figcaption',
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},
	[ ElementsEnum.IMAGE_OVERLAY ]: {
		label: __( 'Image Overlay', 'kubio' ),
		internal: true,
	},
};

export { ElementsEnum, elementsByName };
