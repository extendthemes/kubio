import { StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.OUTER ]: {
		label: __( 'Accordion', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: [ 'normal' ],
		},
	},
	[ ElementsEnum.TITLE ]: {
		label: __( 'Title', 'kubio' ),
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
	[ ElementsEnum.CONTENT ]: {
		label: __( 'Content', 'kubio' ),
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
	[ ElementsEnum.ICON ]: {
		label: __( 'Icon', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: [ 'normal', 'hover', 'customActive' ],
		},
	},
	[ ElementsEnum.VSPACE ]: {
		internal: true,
	},
};

export { ElementsEnum, elementsByName };
