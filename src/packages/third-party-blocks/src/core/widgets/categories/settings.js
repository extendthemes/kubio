import { extendBlockMeta } from '@kubio/colibri';
import { WIDGET_BOX_ELEMENT, WIDGET_BOX_ELEMENT_NAME } from '../const';
import { kubioSupport } from './support.json';
import { __ } from '@wordpress/i18n';
import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';

const { elementsEnum } = kubioSupport;

const support = extendBlockMeta( kubioSupport, {
	elementsByName: {
		[ WIDGET_BOX_ELEMENT_NAME ]: WIDGET_BOX_ELEMENT, // this element setting should be share between all the widgets,
		[ elementsEnum.WIDGET_LIST_ITEM ]: {
			label: __( 'Widget list item', 'kubio' ),
			supports: {
				styles: [
					StylesEnum.BACKGROUND,
					StylesEnum.SPACING,
					StylesEnum.BORDER,
				],
				states: StatesPresetsEnum.BASIC,
				filters: {
					background: {
						types: [ 'none', 'image', 'gradient' ],
						showOverlayOptions: false,
					},
				},
			},
		},
		[ elementsEnum.WIDGET_DROPDOWN ]: {
			label: __( 'Widget dropdown', 'kubio' ),
			supports: {
				styles: [
					StylesEnum.BACKGROUND,
					StylesEnum.SPACING,
					StylesEnum.BORDER,
					StylesEnum.TYPOGRAPHY,
				],
				states: StatesPresetsEnum.BASIC,
				filters: {
					background: {
						types: [ 'none', 'image', 'gradient' ],
						showOverlayOptions: false,
					},
					[ StylesEnum.SPACING ]: {
						supportsMargin: false,
					},
				},
			},
		},
		[ elementsEnum.WIDGET_ALIGN_HOLDER ]: {
			label: __( 'Widget align', 'kubio' ),
			internal: true,
		},
		[ elementsEnum.WIDGET_LINK ]: {
			label: __( 'Link', 'kubio' ),
			internal: true,
			supports: {
				states: StatesPresetsEnum.BASIC,
			},
		},
		[ elementsEnum.WIDGET_LIST ]: {
			selector: 'ul',
		},
	},
} );

export { support, elementsEnum };
