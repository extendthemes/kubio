import { StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
const ElementsEnum = metadata.supports.kubio.elementsEnum;

const commonStyles = [
	StylesEnum.BACKGROUND,
	StylesEnum.BORDER,
	StylesEnum.SPACING,
	StylesEnum.TYPOGRAPHY,
];

const noticesStyles = [ ...commonStyles, StylesEnum.TEXT_SHADOW ];

const elementsByName = {
	[ ElementsEnum.FORM_CONTAINER ]: {
		label: __( 'Form container', 'kubio' ),
		supports: {
			styles: commonStyles,
			states: [ 'normal', 'hover' ],
		},
	},
	[ ElementsEnum.FORM_TYPOGRAPHY ]: {
		internal: true,
	},
	[ ElementsEnum.LABELS ]: {
		// translators: a style element: the labels, the texts shown with the form fields ( e.g. Name, Email )
		label: __( 'Labels', 'kubio' ),
		supports: {
			styles: [ StylesEnum.TYPOGRAPHY, StylesEnum.SPACING ],
			states: [ 'normal' ],
		},
	},
	[ ElementsEnum.FIELDS ]: {
		label: __( 'Fields', 'kubio' ),
		supports: {
			styles: commonStyles,
			states: [ 'normal', 'hover', 'focus' ],
			filters: {
				[ StylesEnum.TYPOGRAPHY ]: {
					openedSidebar: [ 'general-style', 'form-elements' ],
				},
			},
		},
	},
	[ ElementsEnum.SUBMIT_BUTTON ]: {
		label: __( 'Submit button', 'kubio' ),
		supports: {
			styles: commonStyles,
			states: [ 'normal', 'hover' ],
			filters: {
				[ StylesEnum.TYPOGRAPHY ]: {
					openedSidebar: [ 'general-style', 'form-elements' ],
				},
			},
		},
	},
	[ ElementsEnum.ERROR_NOTICE ]: {
		label: __( 'Error notice', 'kubio' ),
		supports: {
			styles: noticesStyles,
			states: [ 'normal' ],
		},
	},
	[ ElementsEnum.INFO_NOTICE ]: {
		label: __( 'Info notice', 'kubio' ),
		supports: {
			styles: noticesStyles,
			states: [ 'normal' ],
		},
	},
	[ ElementsEnum.SUCCESS_NOTICE ]: {
		label: __( 'Success notice', 'kubio' ),
		supports: {
			styles: noticesStyles,
			states: [ 'normal' ],
		},
	},
	[ ElementsEnum.VALIDATION_ERRORS ]: {
		internal: true,
	},
	[ ElementsEnum.FORM_WRAPPER ]: {
		internal: true,
	},
	[ ElementsEnum.PLACEHOLDER ]: {
		internal: true,
	},
};

export { ElementsEnum, elementsByName };
