import { extendBlockMeta } from '@kubio/colibri';
import { WIDGET_BOX_ELEMENT, WIDGET_BOX_ELEMENT_NAME } from '../const';
import { kubioSupport } from './support.json';
import { __ } from '@wordpress/i18n';
import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';

const { elementsEnum } = kubioSupport;

const support = extendBlockMeta( kubioSupport, {
	elementsByName: {
		[ WIDGET_BOX_ELEMENT_NAME ]: WIDGET_BOX_ELEMENT, // this element setting should be share between all the widgets,
		[ elementsEnum.WIDGET_ALIGN_HOLDER ]: {
			label: __( 'Align', 'kubio' ),
			internal: true,
		},
		[ elementsEnum.WIDGET_ICON ]: {
			label: __( 'Icon', 'kubio' ),
			supports: {
				styles: [
					StylesEnum.BACKGROUND,
					StylesEnum.SPACING,
					StylesEnum.BORDER,
					StylesEnum.TYPOGRAPHY,
				],
				states: StatesPresetsEnum.NONE,
				filters: {
					background: {
						types: [ 'none', 'image', 'gradient' ],
						showOverlayOptions: false,
					},
				},
			},
		},
		[ elementsEnum.WIDGET_ICON_SVG ]: {
			label: __( 'SVG', 'kubio' ),
			internal: true,
		},
		[ elementsEnum.WIDGET_ICON_LINK ]: {
			label: __( 'Link', 'kubio' ),
			internal: true,
		},
	},
} );

export { support, elementsEnum };
