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
		[ elementsEnum.WIDGET_IMAGE ]: {
			label: __( 'Widget featured image', 'kubio' ),
			supports: {
				styles: [
					StylesEnum.BACKGROUND,
					StylesEnum.BORDER,
					StylesEnum.SPACING,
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
		[ elementsEnum.WIDGET_AUTHOR_NAME ]: {
			label: __( 'Widget author name', 'kubio' ),
			supports: {
				styles: [
					StylesEnum.BACKGROUND,
					StylesEnum.BORDER,
					StylesEnum.SPACING,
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
		[ elementsEnum.WIDGET_DATE ]: {
			label: __( 'Widget date', 'kubio' ),
			supports: {
				styles: [
					StylesEnum.BACKGROUND,
					StylesEnum.BORDER,
					StylesEnum.SPACING,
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
		[ elementsEnum.WIDGET_CONTENT ]: {
			label: __( 'Widget post content', 'kubio' ),
			supports: {
				styles: [
					StylesEnum.BACKGROUND,
					StylesEnum.BORDER,
					StylesEnum.SPACING,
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
