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
	[ ElementsEnum.HOVER_EFFECT_BORDER ]: {
		internal: true,
		selector: [ '::before', '::after' ]
			.map(
				( item ) =>
					`&.bordered-active-item .kubio-menu > ul > li > .kubio-menu-item-link > .kubio-menu-item-link-editor-before-after${ item }`
			)
			.join( ',' ),
	},
	[ ElementsEnum.HOVER_EFFECT_BACKGROUND ]: {
		internal: true,
		selector: [ '::before', '::after' ]
			.map(
				( item ) =>
					`&.solid-active-item .kubio-menu > ul > li > .kubio-menu-item-link > .kubio-menu-item-link-editor-before-after${ item }`
			)
			.join( ',' ),
	},
	...menuItemsElementsByName,
};

export { ElementsEnum, elementsByName };
