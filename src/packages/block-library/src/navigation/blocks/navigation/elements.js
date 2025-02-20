import {
	StatesPresetsEnum,
	StylesEnum,
	StylesPresetsEnum,
} from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';

import metadata from './block.json';

const NavigationElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ NavigationElementsEnum.NAVIGATION_CONTAINER ]: {
		label: __( 'Container', 'kubio' ),
		internal: true,
		supports: {
			styles: StylesPresetsEnum.CONTAINER_BASIC,
			states: StatesPresetsEnum.NONE,
		},
		states: [ 'normal', 'hover' ],
	},
	[ NavigationElementsEnum.NAVIGATION_SECTION ]: {
		label: __( 'Navigation', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
				StylesEnum.TYPOGRAPHY_FOR_CONTAINER_ADVANCED,
			],
			states: StatesPresetsEnum.NONE,
			separator: true,
		},
	},
};

export { NavigationElementsEnum };
export { elementsByName };
