import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';

const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.CONTAINER ]: {
		label: __( 'Comments container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY_FOR_CONTAINER,
			],
			states: StatesPresetsEnum.BASIC,
			filters: {
				background: {
					types: [ 'none', 'image', 'gradient' ],
				},
			},
		},
	},
	[ ElementsEnum.NUMBER ]: {
		label: __( 'Comments number', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.NONE,
		},
	},

	[ ElementsEnum.CLOSED ]: {
		label: __( 'Closed comments message', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.NONE,
		},
	},

	[ ElementsEnum.EVEN ]: {
		// translators: a style element of the comments list: the even-numbered comments ( 2nd, 4th... ), as opposed to odd; parity, not "even if"
		label: __( 'Even comment', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},

	[ ElementsEnum.ODD ]: {
		// translators: a style element of the comments list: the odd-numbered comments ( 1st, 3rd... ), as opposed to even; parity, not "strange"
		label: __( 'Odd comment', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},

	// author
	[ ElementsEnum.AVATAR ]: {
		label: __( 'Avatar', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},

	[ ElementsEnum.AUTHOR_NAME ]: {
		label: __( 'Name', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},

	[ ElementsEnum.AUTHOR_LINK ]: {
		label: __( 'Link', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},

	/// metadata

	[ ElementsEnum.DATE ]: {
		label: __( 'Date', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},
	[ ElementsEnum.EDIT ]: {
		label: __( 'Edit link', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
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
			states: StatesPresetsEnum.NONE,
		},
	},
	[ ElementsEnum.REPLY_LINK ]: {
		label: __( 'Reply link', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},

	[ ElementsEnum.REPLY_FORM ]: {
		label: __( 'Reply form', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY_FOR_CONTAINER,
			],
			states: StatesPresetsEnum.BASIC,
		},
	},

	[ ElementsEnum.REPLIES ]: {
		internal: true,
	},

	// made internal as it was deprecated
	[ ElementsEnum.COMMENT_META ]: {
		internal: true,
	},
	// made internal as it was deprecated
	[ ElementsEnum.COMMENT_META_CONTAINER ]: {
		internal: true,
	},
};

const elementsGroups = [
	{
		label: __( 'General', 'kubio' ),
		items: [
			ElementsEnum.CONTAINER,
			ElementsEnum.NUMBER,
			ElementsEnum.CLOSED,
			ElementsEnum.EVEN,
			ElementsEnum.ODD,
			ElementsEnum.CONTENT,
		],
	},
	{
		label: __( 'Author', 'kubio' ),
		items: [
			ElementsEnum.AVATAR,
			ElementsEnum.AUTHOR_NAME,
			ElementsEnum.AUTHOR_LINK,
		],
	},
	{
		label: __( 'Metadata', 'kubio' ),
		items: [ ElementsEnum.DATE, ElementsEnum.EDIT ],
	},
	{
		label: __( 'Reply', 'kubio' ),
		items: [ ElementsEnum.REPLY_LINK, ElementsEnum.REPLY_FORM ],
	},
];

export { ElementsEnum, elementsByName, elementsGroups };
