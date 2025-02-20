import { extendBlockMeta } from '@kubio/colibri';
import { WIDGET_BOX_ELEMENT, WIDGET_BOX_ELEMENT_NAME } from '../const';
import { kubioSupport } from './support.json';
import { __ } from '@wordpress/i18n';
import { StylesEnum } from '@kubio/style-manager';

const { elementsEnum } = kubioSupport;

const support = extendBlockMeta( kubioSupport, {
	elementsByName: {
		[ WIDGET_BOX_ELEMENT_NAME ]: WIDGET_BOX_ELEMENT, // this element setting should be share between all the widgets,
		[ elementsEnum.WIDGET_INPUT ]: {
			label: __( 'Input', 'kubio' ),
			supports: {
				styles: [
					StylesEnum.BACKGROUND,
					StylesEnum.BORDER,
					StylesEnum.SPACING,
					StylesEnum.TYPOGRAPHY,
				],
				states: [ 'normal', 'hover', 'focus' ],
			},
		},
		[ elementsEnum.WIDGET_BUTTON ]: {
			label: __( 'Button', 'kubio' ),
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
		[ elementsEnum.WIDGET_ALIGN_HOLDER ]: {
			label: __( 'Widget align', 'kubio' ),
			internal: true,
		},
	},
} );

export { support, elementsEnum };
