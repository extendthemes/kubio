import { StatesEnum, StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';

const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.OUTER ]: {
		label: __( 'Main menu', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
			],
			states: [ StatesEnum.NORMAL, StatesEnum.HOVER ],
		},
	},
};

export { ElementsEnum, elementsByName };
