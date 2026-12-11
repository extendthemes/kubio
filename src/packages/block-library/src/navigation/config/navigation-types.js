import { types } from './types';
import _ from 'lodash';

import { layoutTypeSvgs } from './navigation-types-svgs';
import { __ } from '@wordpress/i18n';

const NavLayoutsEnum = types.NavLayoutsEnum;

const NavLayoutsOptions = [
	{
		label: __( 'logo / nav', 'kubio' ),
		value: NavLayoutsEnum.LOGO_SPACING_MENU,
		icon: layoutTypeSvgs.logoNav,
	},

	{
		label: __( 'logo above menu', 'kubio' ),
		value: NavLayoutsEnum.LOGO_ABOVE_MENU,
		icon: layoutTypeSvgs.logoAbove,
	},

	{
		label: __( 'Custom', 'kubio' ),
		value: NavLayoutsEnum.CUSTOM,
		icon: layoutTypeSvgs.custom,
	},
];

let NavLayoutsStickyOptions = [];

export { NavLayoutsOptions, NavLayoutsEnum, NavLayoutsStickyOptions };
