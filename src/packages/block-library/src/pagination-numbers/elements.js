import { StylesEnum } from '@kubio/style-manager';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';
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
			states: [ 'normal', 'hover' ],
		},
	},
	[ ElementsEnum.PAGE_NUMBERS ]: {
		label: __( 'Page Number', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: [ 'normal', 'hover' ],
		},
	},
	[ ElementsEnum.CURRENT_PAGE ]: {
		label: __( 'Current Page Number', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: [ 'normal', 'hover' ],
		},
	},
	[ ElementsEnum.DOTS ]: {
		label: __( 'Dots', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: [ 'normal', 'hover' ],
		},
	},
	[ ElementsEnum.GENERAL ]: {
		internal: true,
	},
};

export { ElementsEnum, elementsByName };
