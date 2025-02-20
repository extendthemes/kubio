import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';

import metadata from './block.json';
import { __ } from '@wordpress/i18n';

const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.CONTAINER ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
			],
			states: StatesPresetsEnum.BASIC,
			filters: {
				spacing: {
					supportsPadding: false,
				},
			},
		},
	},
};

export { ElementsEnum, elementsByName };
