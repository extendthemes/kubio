import {
	StatesPresetsEnum,
	StylesEnum,
	StylesPresetsEnum,
} from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';

import metadata from './block.json';

const SectionElementsEnum = metadata.supports.kubio.elementsEnum;

// no Filters and effects here: they are on the navigation block's Navigation element ( navigation/elements.js );
// saved values still render
const withoutEffects = StylesPresetsEnum.ALL.filter(
	( style ) => style !== StylesEnum.EFFECTS
);

const elementsByName = {
	[ SectionElementsEnum.NAVIGATION ]: {
		label: __( 'Navigation', 'kubio' ),
		supports: {
			styles: withoutEffects,
			states: StatesPresetsEnum.BASIC,
			separator: true,
		},
	},
	[ SectionElementsEnum.NAVIGATION_SECTION ]: {
		label: __( 'Section', 'kubio' ),
		internal: true,
		supports: {
			styles: withoutEffects,
			states: StatesPresetsEnum.BASIC,
		},
	},
};

export { SectionElementsEnum, elementsByName };
