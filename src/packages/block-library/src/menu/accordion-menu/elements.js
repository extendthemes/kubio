import { StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import { elementsByName as menuItemsElementsByName } from '../menu-items-elements';
import metadata from './block.json';

const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.OUTER ]: {
		label: __( 'Menu container', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
			],
			states: [ 'normal' ],
		},
	},
	...menuItemsElementsByName,
};

export { ElementsEnum, elementsByName };
