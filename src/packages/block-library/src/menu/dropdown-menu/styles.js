import { StatesPresetsEnum, StylesPresetsEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';

const StylesEnum = {
	DEFAULT: 'default',
};

const styles = [
	{
		label: __( 'Default', 'kubio' ),
		name: StylesEnum.DEFAULT,
		supports: {
			styles: StylesPresetsEnum.ALL,
			states: StatesPresetsEnum.BASIC,
		},
		default: true,
	},
];

export { StylesEnum, styles };
