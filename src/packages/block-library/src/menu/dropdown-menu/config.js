import { __ } from '@wordpress/i18n';

const SHOW_OFFSCREEN_MENU_ON_VALUES = {
	MOBILE: 'has-offcanvas-mobile',
	MOBILE_TABLET: 'has-offcanvas-tablet',
	MOBILE_TABLET_DESKTOP: 'has-offcanvas-desktop',
	NONE: 'has-offcanvas-none',
};

const SHOW_OFFSCREEN_MENU_ON_OPTIONS = [
	{
		label: __( 'Mobile', 'kubio' ),
		value: SHOW_OFFSCREEN_MENU_ON_VALUES.MOBILE,
	},
	{
		label: __( 'Mobile & tablet', 'kubio' ),
		value: SHOW_OFFSCREEN_MENU_ON_VALUES.MOBILE_TABLET,
	},
	{
		label: __( 'Mobile, tablet & desktop', 'kubio' ),
		value: SHOW_OFFSCREEN_MENU_ON_VALUES.MOBILE_TABLET_DESKTOP,
	},
	{
		label: __( 'None', 'kubio' ),
		value: SHOW_OFFSCREEN_MENU_ON_VALUES.NONE,
	},
];

export { SHOW_OFFSCREEN_MENU_ON_OPTIONS, SHOW_OFFSCREEN_MENU_ON_VALUES };
