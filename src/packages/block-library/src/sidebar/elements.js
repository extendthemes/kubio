import {
	StatesPresetsEnum,
	StylesEnum,
	StylesPresetsEnum,
} from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';

import metadata from './block.json';
const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.CONTAINER ]: {
		label: __( 'Container', 'kubio' ),
		supports: {
			styles: [
				...StylesPresetsEnum.CONTAINER_BASIC,
				StylesEnum.TEXT_SHADOW,
			],
			states: StatesPresetsEnum.BASIC,
			separator: true,
		},
		default: true,
	},
};

export { ElementsEnum, elementsByName };
