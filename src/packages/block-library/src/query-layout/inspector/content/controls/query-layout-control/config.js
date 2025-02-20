import LayoutTypeSvg from './layout-type-svg';
import { __ } from '@wordpress/i18n';
import {
	applyColumnWidth,
	getAutoColumn,
	getPercentageColumn,
} from '../../../../../column/utils';
const LAYOUT_VALUES = {
	NO_SIDEBAR: 'noSidebar',
	SIDEBAR_LEFT: 'sidebarLeft',
	SIDEBAR_RIGHT: 'sidebarRight',
};

const LAYOUT_OPTIONS = [
	{
		label: __( 'No sidebar', 'kubio' ),
		value: LAYOUT_VALUES.NO_SIDEBAR,
		icon: LayoutTypeSvg.NO_SIDEBAR,
	},
	{
		label: __( 'Left sidebar', 'kubio' ),
		value: LAYOUT_VALUES.SIDEBAR_LEFT,
		icon: LayoutTypeSvg.SIDEBAR_LEFT,
	},
	{
		label: __( 'Right sidebar', 'kubio' ),
		value: LAYOUT_VALUES.SIDEBAR_RIGHT,
		icon: LayoutTypeSvg.SIDEBAR_RIGHT,
	},
];

const queryLayout = {
	options: LAYOUT_OPTIONS,
	values: LAYOUT_VALUES,
};

const queryColumnSizes = {
	desktop: getAutoColumn(),
	tablet: getAutoColumn(),
	mobile: getPercentageColumn( 100 ),
};

const properties = {
	queryLayout,
	queryColumnSizes,
};

export { properties };
