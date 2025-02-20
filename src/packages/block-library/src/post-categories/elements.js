import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';

import metadata from './block.json';
import { __ } from '@wordpress/i18n';

const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.CONTAINER ]: {
		label: __( 'Categories container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.NONE,
			filters: {
				[ StylesEnum.BORDER ]: {
					supportsBoxShadow: false,
				},
			},
		},
	},
	[ ElementsEnum.LINK ]: {
		label: __( 'Category links', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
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
	[ ElementsEnum.SEPARATOR ]: {
		label: __( 'Separator', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.NONE,
			filters: {
				[ StylesEnum.BORDER ]: {
					supportsBoxShadow: false,
				},
			},
		},
	},
	[ ElementsEnum.PLACEHOLDER ]: {
		label: __( 'No category placeholder', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.NONE,
			filters: {
				[ StylesEnum.BORDER ]: {
					supportsBoxShadow: false,
				},
			},
		},
	},
	[ ElementsEnum.TAGS ]: {
		internal: true,
	},
};

export { ElementsEnum, elementsByName };
