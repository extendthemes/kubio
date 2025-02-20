import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';

import metadata from './block.json';

import { __ } from '@wordpress/i18n';

const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.CONTAINER ]: {
		label: __( 'Gallery', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.NONE,
		},
	},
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
};

export { ElementsEnum, elementsByName };
