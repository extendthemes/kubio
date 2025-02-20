import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';

const ElementsEnum = metadata.supports.kubio.elementsEnum;
const elementsByName = {
	[ ElementsEnum.OUTER ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.TRANSITION,
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.NONE,
		},
	},
	[ ElementsEnum.INPUT ]: {
		label: __( 'Input', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.TRANSITION,
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BUTTON,
		},
	},
	[ ElementsEnum.BUTTON ]: {
		label: __( 'Button', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.TRANSITION,
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},
	[ ElementsEnum.PLACEHOLDER ]: {
		label: __( 'Placeholder', 'kubio' ),
		supports: {
			styles: [ StylesEnum.TYPOGRAPHY ],
			states: StatesPresetsEnum.BASIC,
		},
	},
	[ ElementsEnum.FORM ]: {
		label: __( 'Form', 'kubio' ),
		internal: true,
	},
	[ ElementsEnum.ICON ]: {
		label: __( 'Icon', 'kubio' ),
		internal: true,
		supports: {
			states: StatesPresetsEnum.BASIC,
		},
	},
};

export { ElementsEnum, elementsByName };
