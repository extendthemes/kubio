import { StatesEnum, StylesEnum } from '@kubio/style-manager';
import { __ } from '@wordpress/i18n';
import metadata from './menu-items-block-json-partial.json';
import { BackgroundUiUtils } from '@kubio/controls';

const ElementsEnum = metadata.supports.kubio.elementsEnum;

const elementsByName = {
	[ ElementsEnum.MAIN_MENU_UL ]: {
		label: __( 'Main menu', 'kubio' ),
		group: {
			key: 'main-menu',
			label: __( 'Main menu ', 'kubio' ),
		},
		supports: {
			styles: [ StylesEnum.BACKGROUND, StylesEnum.BORDER ],
			states: [ StatesEnum.NORMAL ],
		},
	},

	[ ElementsEnum.MAIN_MENU_LI ]: {
		label: __( 'Menu item', 'kubio' ),
		selector: {
			[ StatesEnum.NORMAL ]: '> .kubio-menu > ul > li',
		},
		supports: {
			styles: [ StylesEnum.BACKGROUND, StylesEnum.BORDER ],
			states: [ StatesEnum.NORMAL ],
		},
	},

	[ ElementsEnum.MAIN_MENU_A ]: {
		label: __( 'Menu item link', 'kubio' ),
		selector: {
			[ StatesEnum.NORMAL ]:
				'> .kubio-menu > ul > li > .kubio-menu-item-link',
			[ StatesEnum.HOVER ]:
				'> .kubio-menu > ul > li:hover > .kubio-menu-item-link',
			[ StatesEnum.MENU_BUTTON_ACTIVE ]: [
				'> .kubio-menu > ul > li.current-menu-item > .kubio-menu-item-link',
				'> .kubio-menu > ul > li.current_page_item > .kubio-menu-item-link',
			].join( ',' ),
		},
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.TYPOGRAPHY,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
			],
			states: [
				StatesEnum.NORMAL,
				StatesEnum.HOVER,
				StatesEnum.MENU_BUTTON_ACTIVE,
			],
		},
	},

	[ ElementsEnum.MAIN_MENU_ICON ]: {
		label: __( 'Menu icon', 'kubio' ),
		selector:
			'> .kubio-menu > ul > li > .kubio-menu-item-link > .kubio-menu-item-icon',
		supports: {
			styles: [ StylesEnum.SPACING ],
			states: [ 'normal' ],
		},
	},

	[ ElementsEnum.SUB_MENU_UL ]: {
		label: __( 'Submenu', 'kubio' ),
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
			],
			states: [ StatesEnum.NORMAL ],
			filters: {
				[ StylesEnum.SPACING ]: {
					supportsMargin: false,
				},
			},
		},
	},

	[ ElementsEnum.SUB_MENU_LI ]: {
		label: __( 'Submenu item', 'kubio' ),

		selector: {
			[ StatesEnum.NORMAL ]: '> .kubio-menu li > ul > li',
		},
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
			],
			filters: {
				[ StylesEnum.SPACING ]:
					BackgroundUiUtils.FiltersPreset.MARGINLESS_SPACING,
			},
			states: [ StatesEnum.NORMAL ],
		},
	},

	[ ElementsEnum.SUB_MENU_A ]: {
		label: __( 'Submenu item link', 'kubio' ),
		selector: {
			[ StatesEnum.NORMAL ]:
				'> .kubio-menu li > ul > li> .kubio-menu-item-link',
			[ StatesEnum.HOVER ]:
				'> .kubio-menu  li > ul > li > .kubio-menu-item-link:hover',
			[ StatesEnum.MENU_BUTTON_ACTIVE ]: [
				'> .kubio-menu li > ul > li.current-menu-item > .kubio-menu-item-link',
				'> .kubio-menu  li > ul > li.current_page_item > .kubio-menu-item-link',
			].join( ',' ),
		},
		supports: {
			styles: [
				StylesEnum.BACKGROUND,
				StylesEnum.TYPOGRAPHY,
				StylesEnum.SPACING,
				StylesEnum.BORDER,
			],
			states: [
				StatesEnum.NORMAL,
				StatesEnum.HOVER,
				StatesEnum.MENU_BUTTON_ACTIVE,
			],
		},
	},

	[ ElementsEnum.SUB_MENU_ICON ]: {
		label: __( 'Submenu icon', 'kubio' ),
		selector:
			'> .kubio-menu li > ul > li > .kubio-menu-item-link > svg.kubio-menu-item-icon',
		supports: {
			styles: [ StylesEnum.SPACING ],
			states: [ 'normal' ],
		},
	},

	[ ElementsEnum.FIRST_SUB_MENU_UL_BEFORE ]: {
		internal: true,
	},

	[ ElementsEnum.FIRST_SUB_MENU_UL ]: {
		internal: true,
	},
};

const elementsGroups = [
	{
		label: __( 'Main menu', 'kubio' ),
		items: [
			ElementsEnum.MAIN_MENU_UL,
			ElementsEnum.MAIN_MENU_LI,
			ElementsEnum.MAIN_MENU_A,
			ElementsEnum.MAIN_MENU_ICON,
		],
	},
	{
		label: __( 'Submenu', 'kubio' ),
		items: [
			ElementsEnum.SUB_MENU_UL,
			ElementsEnum.SUB_MENU_LI,
			ElementsEnum.SUB_MENU_A,
			ElementsEnum.SUB_MENU_ICON,
		],
	},
];

export { ElementsEnum, elementsByName, elementsGroups };
