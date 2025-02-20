import { StylesEnum } from '@kubio/style-manager';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';

const ElementsEnum = metadata.supports.kubio.elementsEnum;
const elementsByName = {
	[ ElementsEnum.CONTAINER ]: {
		label: __( 'Container', 'kubio' ),
		internal: true,
		supports: {
			styles: [ StylesEnum.BACKGROUND ],
			states: [ 'normal', 'hover' ],
		},
	},

	[ ElementsEnum.ICON_WRAPPER ]: {
		label: __( 'Icon Wrapper', 'kubio' ),
		internal: true,
		supports: {
			styles: [ StylesEnum.BACKGROUND ],
			states: [ 'normal', 'hover' ],
		},
	},

	[ ElementsEnum.OFFSCREEN ]: {
		label: __( 'Offscreen Panel', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.BORDER,
				StylesEnum.PADDING,
			],
			states: [ 'normal' ],
		},
	},

	[ ElementsEnum.OFFSCREEN_OVERLAY ]: {
		label: __( 'Offscreen Overlay', 'kubio' ),
		supports: {
			styles: [ StylesEnum.BACKGROUND ],
			states: [ 'normal' ],
		},
	},

	[ ElementsEnum.ICON ]: {
		label: __( 'Icon', 'kubio' ),
		supports: {
			styles: [ StylesEnum.BACKGROUND, StylesEnum.SPACING ],
			states: [ 'normal', 'hover' ],
		},
	},

	[ ElementsEnum.ALIGN ]: {
		internal: true,
	},
};

export { ElementsEnum, elementsByName };
