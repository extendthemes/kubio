import { StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.OUTER ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY_FOR_CONTAINER,
			],
			states: [ 'normal' ],
		},
	},
	[ ElementsEnum.CONTENT ]: {
		label: __( 'Content', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: [ 'normal' ],
		},
	},
	[ ElementsEnum.TAB_BAR ]: {
		label: __( 'Tab Bar', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: [ 'normal' ],
		},
	},
	[ ElementsEnum.TAB_ITEM ]: {
		label: __( 'Tab Item', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: [ 'normal', 'hover', 'customActive' ],
		},
	},
	[ ElementsEnum.ICONS ]: {
		label: __( 'Icons', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: [ 'normal' ],
		},
	},
	[ ElementsEnum.TAB_ITEM_TEXT ]: {
		internal: true,
	},
	[ ElementsEnum.VSPACE ]: {
		internal: true,
	},
};

export { ElementsEnum, elementsByName };
