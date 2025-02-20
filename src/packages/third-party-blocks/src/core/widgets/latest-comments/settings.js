import { extendBlockMeta } from '@kubio/colibri';
import { WIDGET_BOX_ELEMENT, WIDGET_BOX_ELEMENT_NAME } from '../const';
import { kubioSupport } from './support.json';
import { __ } from '@wordpress/i18n';
import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';

const { elementsEnum } = kubioSupport;

const support = extendBlockMeta( kubioSupport, {
	elementsByName: {
		[ WIDGET_BOX_ELEMENT_NAME ]: WIDGET_BOX_ELEMENT, // this element setting should be share between all the widgets,
		[ elementsEnum.WIDGET_AVATAR ]: {
			label: __( 'Widget avatar', 'kubio' ),
			supports: {
				styles: [ StylesEnum.BORDER, StylesEnum.SPACING ],
				states: StatesPresetsEnum.NONE,
				filters: {
					spacing: {
						supportsPadding: false,
					},
				},
			},
		},
		[ elementsEnum.WIDGET_DATE ]: {
			label: __( 'Widget date', 'kubio' ),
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
		[ elementsEnum.WIDGET_EXCERPT ]: {
			label: __( 'Widget excerpt', 'kubio' ),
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
		[ elementsEnum.WIDGET_LINK ]: {
			label: __( 'Widget links', 'kubio' ),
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
				},
			},
		},
	},
} );

export { support, elementsEnum };
