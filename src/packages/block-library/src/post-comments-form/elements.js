import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';

import metadata from './block.json';
import { __ } from '@wordpress/i18n';
import { BackgroundUiUtils } from '@kubio/controls';

const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.COMMENT_FORM_CONTAINER ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.BASIC,
			filters: {
				[ StylesEnum.SPACING ]:
					BackgroundUiUtils.FiltersPreset.MARGINLESS_SPACING,
			},
		},
	},
	[ ElementsEnum.COMMENT_FORM_TITLE ]: {
		label: __( 'Title', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.NONE,
			filters: {
				[ StylesEnum.SPACING ]:
					BackgroundUiUtils.FiltersPreset.MARGINLESS_SPACING,
			},
		},
	},
	[ ElementsEnum.COMMENT_FORM_LABELS ]: {
		label: __( 'Labels', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.NONE,
			filters: {
				[ StylesEnum.SPACING ]:
					BackgroundUiUtils.FiltersPreset.MARGINLESS_SPACING,
			},
		},
	},
	[ ElementsEnum.COMMENT_FORM_INPUTS ]: {
		// translators: a style element of the comment form: the input fields ( name, email, website ), form inputs, not electrical inputs
		label: __( 'Inputs', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BUTTON,
			filters: {
				[ StylesEnum.SPACING ]:
					BackgroundUiUtils.FiltersPreset.MARGINLESS_SPACING,
			},
		},
	},
	[ ElementsEnum.COMMENT_FORM_BUTTON_WRAPPER ]: {
		label: __( 'Button wrapper', 'kubio' ),
		internal: true,
	},
	[ ElementsEnum.COMMENT_FORM_BUTTON ]: {
		label: __( 'Button', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BUTTON,
			filters: {
				[ StylesEnum.SPACING ]:
					BackgroundUiUtils.FiltersPreset.MARGINLESS_SPACING,
			},
		},
	},
	[ ElementsEnum.COMMENT_FORM_NOTES ]: {
		// translators: a style element of the comment form: the notes ( the intro and help texts ) shown around the form, e.g. "Your email address will not be published"
		label: __( 'Notes', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.NONE,
			filters: {
				[ StylesEnum.SPACING ]:
					BackgroundUiUtils.FiltersPreset.MARGINLESS_SPACING,
				border: {
					supportsBoxShadow: false,
				},
			},
		},
	},
};

export { ElementsEnum, elementsByName };
