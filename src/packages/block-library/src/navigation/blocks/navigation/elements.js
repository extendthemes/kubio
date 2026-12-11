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
			// no Filters and effects on this wrapper: they are on the Navigation element, the one the toolbar's
			// background edits
			styles: StylesPresetsEnum.CONTAINER_BASIC.filter(
				( style ) => style !== StylesEnum.EFFECTS
			),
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
				// glass, filters and the fade, on the bar that draws the background ( the navigation section block has
				// none, not two layers )
				StylesEnum.EFFECTS,
			],
			states: StatesPresetsEnum.NONE,
			separator: true,
		},
	},
};

export { NavigationElementsEnum };
export { elementsByName };
