import { Media } from '@kubio/style-manager';
import _ from 'lodash';
import { __ } from '@wordpress/i18n';

const layoutValues = {
	HORIZONTAL: 'horizontal',
	VERTICAL: 'vertical',
};

const layoutOptions = [
	{ value: layoutValues.HORIZONTAL, label: __( 'Horizontal', 'kubio' ) },
	{ value: layoutValues.VERTICAL, label: __( 'Vertical', 'kubio' ) },
];
const tabsItemsStatesValues = {
	NORMAL: 'normal',
	HOVER: 'hover',
	ACTIVE: 'customActive',
};
const tabsItemsStatesOptions = [
	{ label: __( 'Normal', 'kubio' ), value: tabsItemsStatesValues.NORMAL },
	{ label: __( 'Hover', 'kubio' ), value: tabsItemsStatesValues.HOVER },
	{ label: __( 'Active', 'kubio' ), value: tabsItemsStatesValues.ACTIVE },
];
const iconSize = {
	px: {
		max: 30,
	},
};
const iconSpaceOptions = {
	min: 0,
	max: 50,
	step: 1,
};
const dimensionsUnits = [ { label: __( 'PX', 'kubio' ), value: 'px' } ];

const tabsItemsStates = {
	values: tabsItemsStatesValues,
	options: tabsItemsStatesOptions,
};
const tabItemsWidthValues = {
	AUTO: 'auto',
	STRETCH: 'stretch',
	FULL_WIDTH: 'full',
};
const tabsItemsWidthOptionsHorizontal = [
	{ label: __( 'Auto', 'kubio' ), value: tabItemsWidthValues.AUTO },
	{ label: __( 'Stretch', 'kubio' ), value: tabItemsWidthValues.STRETCH },
	{
		label: __( 'Full width', 'kubio' ),
		value: tabItemsWidthValues.FULL_WIDTH,
	},
];
const tabsItemsWidthOptionsVertical = tabsItemsWidthOptionsHorizontal.filter(
	( item ) => item.value !== tabItemsWidthValues.STRETCH
);

const tabsItemsWidth = {
	values: tabItemsWidthValues,
	options: {
		horizontal: tabsItemsWidthOptionsHorizontal,
		vertical: tabsItemsWidthOptionsVertical,
	},
	default: tabItemsWidthValues.AUTO,
};
const computeTabsItemsWidthClasses = ( valueByMedia, layout ) => {
	const classes = [];

	_.each( Media.mediasById, ( media, mediaId ) => {
		const itemWidth = _.get( valueByMedia, mediaId );
		const itemWidthForLayout = _.get( itemWidth, layout );
		const prefix = media.gridPrefix ? `-${ media.gridPrefix }` : '';
		const widthClass = `h-tabs--${ layout }--${ itemWidthForLayout }${ prefix }`;
		classes.push( widthClass );
	} );

	return classes;
};
const getLayoutClasses = ( layout ) => {
	const classes = [];

	switch ( layout ) {
		case 'horizontal':
			classes.push( 'h-tabs-horizontal' );
			break;
		case 'vertical':
			classes.push( 'h-tabs-vertical' );
			break;
	}

	return classes;
};
const properties = {
	layout: {
		options: layoutOptions,
		values: layoutValues,
	},
	iconSize,
	tabsItemsStates,
	tabsItemsWidth,
};

export {
	properties,
	iconSpaceOptions,
	dimensionsUnits,
	computeTabsItemsWidthClasses,
	getLayoutClasses,
};
