import { StatesPresetsEnum, StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';

export const WIDGET_BOX_ELEMENT_NAME = 'widget-box';
export const WIDGET_BOX_ELEMENT = {
	label: __( 'Widget box', 'kubio' ),
	supports: {
		styles: [
			StylesEnum.BACKGROUND,
			StylesEnum.SPACING,
			StylesEnum.BORDER,
			StylesEnum.TYPOGRAPHY,
		],
		states: StatesPresetsEnum.NONE,
		filters: {
			background: {
				types: [ 'none', 'image', 'gradient' ],
				showOverlayOptions: false,
			},
		},
	},
};
