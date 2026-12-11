import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';

const ElementsEnum = metadata.supports.kubio.elementsEnum;

// the Image first in the element list ( the order as written; block.json's elementsByName, which this merges into, the same )
const elementsByName = {
	[ ElementsEnum.IMAGE ]: {
		label: __( 'Image', 'kubio' ),
		// the Advanced panel opens on the Image ( the data's default element stays the Container, block.json )
		advancedDefault: true,
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.BASIC,
			filters: {
				[ StylesEnum.BORDER ]: {
					styleOthers: [
						ElementsEnum.FRAME_IMAGE,
						ElementsEnum.OVERLAY,
					],
				},
			},
		},
	},
	[ ElementsEnum.OUTER ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				// filters and the fade, on the whole block ( as feature/new-content )
				StylesEnum.EFFECTS,
			],
			states: StatesPresetsEnum.BASIC,
			filters: {
				// no glass: the image covers what is behind it, there is nothing to blur
				[ StylesEnum.EFFECTS ]: { parts: [ 'filters', 'fade' ] },
			},
		},
	},
	[ ElementsEnum.CAPTION ]: {
		// translators: the image caption: the text shown under the image
		label: __( 'Caption', 'kubio' ),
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
