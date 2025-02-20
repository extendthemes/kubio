import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.IMAGE ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.SPACING,
				StylesEnum.TRANSITION,
			],
			states: StatesPresetsEnum.BASIC,
			filters: {
				[ StylesEnum.RESPONSIVE ]: {
					isDisabled: true,
				},
				[ StylesEnum.MISC ]: {
					isDisabled: true,
				},
			},
		},
	},
};

export { ElementsEnum, elementsByName };
