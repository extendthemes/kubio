import { StylesEnum } from '@kubio/style-manager';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';
const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.OUTER ]: {
		label: __( 'Outer', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
			],
			states: [ 'normal', 'hover' ],
		},
	},
	[ ElementsEnum.WRAPPER ]: {
		// translators: a style element: the container that wraps the map, not packaging
		label: __( 'Wrapper', 'kubio' ),
		internal: true,
	},
	[ ElementsEnum.IFRAME ]: {
		label: __( 'Iframe', 'kubio' ),
		internal: true,
	},
};

export { ElementsEnum, elementsByName };
