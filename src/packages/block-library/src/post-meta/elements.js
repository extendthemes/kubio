import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';

import metadata from './block.json';
import { __ } from '@wordpress/i18n';

const ElementsEnum = metadata.supports.kubio.elementsEnum;
const commonFilter = {
	filters: {
		border: {
			supportsBoxShadow: false,
		},
	},
};

const elementsByName = {
	[ ElementsEnum.METADATACONTAINER ]: {
		label: __( 'Metadata Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.NONE,
			...commonFilter,
		},
	},

	[ ElementsEnum.METADATALINKS ]: {
		label: __( 'Metadata Links', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
			...commonFilter,
		},
	},

	[ ElementsEnum.METADATAPREFIX ]: {
		label: __( 'Metadata Prefix', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
			...commonFilter,
		},
	},

	[ ElementsEnum.METADATASUFFIX ]: {
		label: __( 'Metadata Suffix', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.BASIC,
			...commonFilter,
		},
	},

	[ ElementsEnum.ICONS ]: {
		label: __( 'Icons', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: StatesPresetsEnum.NONE,
			...commonFilter,
		},
	},

	[ ElementsEnum.SEPARATORS ]: {
		label: __( 'Separators', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TYPOGRAPHY,
			],
			states: StatesPresetsEnum.NONE,
			...commonFilter,
		},
	},
};

export { ElementsEnum, elementsByName };
