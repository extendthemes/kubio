import { StatesPresetsEnum, StylesPresetsEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';

import metadata from './block.json';

const SectionElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ SectionElementsEnum.NAVIGATION ]: {
		label: __( 'Navigation', 'kubio' ),
		supports: {
			styles: StylesPresetsEnum.ALL,
			states: StatesPresetsEnum.BASIC,
			separator: true,
		},
	},
	[ SectionElementsEnum.NAVIGATION_SECTION ]: {
		label: __( 'Section', 'kubio' ),
		internal: true,
		supports: {
			styles: StylesPresetsEnum.ALL,
			states: StatesPresetsEnum.BASIC,
		},
	},
};

export { SectionElementsEnum, elementsByName };
