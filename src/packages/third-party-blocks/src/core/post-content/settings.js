import { __ } from '@wordpress/i18n';
import { extendBlockMeta } from '@kubio/colibri';
import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';
import { kubioSupport } from './support.json';

const { elementsEnum } = kubioSupport;

const support = extendBlockMeta( kubioSupport, {
	elementsByName: {
		[ elementsEnum.CONTAINER ]: {
			label: __( 'Container', 'kubio' ),
			supports: {
				styles: [
					StylesEnum.BACKGROUND,
					StylesEnum.SPACING,
					StylesEnum.BORDER,
					StylesEnum.TYPOGRAPHY_FOR_HEADING,
				],
				states: StatesPresetsEnum.BASIC,
				separator: true,
			},
		},
	},
} );

export { support, elementsEnum };
