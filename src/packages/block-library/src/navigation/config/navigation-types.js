import { types } from './types';
import _ from 'lodash';

import { layoutTypeSvgs } from './navigation-types-svgs';
import { addProTagToItems } from '@kubio/pro';
import { __ } from '@wordpress/i18n';

const NavLayoutsEnum = types.NavLayoutsEnum;

let NavLayoutsOptions = [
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
		label: __( 'logo / nav / CTA', 'kubio' ),
		value: NavLayoutsEnum.LOGO_MENU_CUSTOM,
		icon: layoutTypeSvgs.logoNavCta,
	},

	{
		label: __( 'nav / logo / CTA', 'kubio' ),
		value: NavLayoutsEnum.MENU_LOGO_CUSTOM,
		icon: layoutTypeSvgs.navLogoCta,
	},

	{
		label: __( 'nav under logo and CTA', 'kubio' ),
		value: NavLayoutsEnum.LOGO_CUSTOM_MENU_BELLOW,
		icon: layoutTypeSvgs.logoNavCta2,
	},

	{
		label: __( 'Custom', 'kubio' ),
		value: NavLayoutsEnum.CUSTOM,
		icon: layoutTypeSvgs.custom,
	},
];

const NavLayoutsFreeEnum = [
	NavLayoutsEnum.LOGO_SPACING_MENU,
	NavLayoutsEnum.LOGO_ABOVE_MENU,
	NavLayoutsEnum.CUSTOM,
];

NavLayoutsOptions = addProTagToItems( NavLayoutsOptions, NavLayoutsFreeEnum );

const NavStickyLayouts = [
	NavLayoutsEnum.LOGO_SPACING_MENU,
	NavLayoutsEnum.LOGO_MENU_CUSTOM,
	NavLayoutsEnum.MENU_LOGO_CUSTOM,
];

const NavLayoutsStickyOptions = _.filter(
	_.clone( NavLayoutsOptions ),
	( item ) => {
		return _.indexOf( NavStickyLayouts, item.value ) !== -1;
	}
);

NavLayoutsStickyOptions.push( {
	label: __( 'Same layout', 'kubio' ),
	value: NavLayoutsEnum.SAME,
} );

export { NavLayoutsOptions, NavLayoutsEnum, NavLayoutsStickyOptions };
