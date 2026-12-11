import { differenceBy } from 'lodash';

import {
	HorizontalAlignValues,
	HorizontalTextAlignValues,
	HorizontalAlignFlexValues,
	types,
} from '@kubio/style-manager';

import { __ } from '@wordpress/i18n';

// the same icons as the toolbar align control ( toolbar-controls/align-control ): text lines for text, justify left /
// center / right for objects and containers, justify top / middle / bottom for vertical
import {
	alignCenter,
	alignJustify,
	alignLeft,
	alignRight,
	justifyBottom,
	justifyCenterVertical,
	justifyTop,
	justifyCenter,
	justifyLeft,
	justifyRight,
} from '@wordpress/icons';

const GapValues = types.enums.gapValues;
const VerticalAlignValues = types.enums.verticalAlignValues;

const itemsPerRowOptions = [
	{ value: 1, label: '1' },
	{ value: 2, label: '2' },
	{ value: 3, label: '3' },
	{ value: 4, label: '4' },
	{ value: 6, label: '6' },
];

const verticalAlignOptions = [
	{
		value: VerticalAlignValues.TOP,
		label: __( 'Top', 'kubio' ),
		icon: justifyTop,
	},
	{
		value: VerticalAlignValues.MIDDLE,
		label: __( 'Middle', 'kubio' ),
		icon: justifyCenterVertical,
	},
	{
		value: VerticalAlignValues.BOTTOM,
		label: __( 'Bottom', 'kubio' ),
		icon: justifyBottom,
	},
];

const horizontalAlignFlexOptions = [
	{
		value: HorizontalAlignFlexValues.LEFT,
		label: __( 'Left', 'kubio' ),
		icon: justifyLeft,
	},
	{
		value: HorizontalAlignFlexValues.CENTER,
		label: __( 'Center', 'kubio' ),
		icon: justifyCenter,
	},
	{
		value: HorizontalAlignFlexValues.RIGHT,
		label: __( 'Right', 'kubio' ),
		icon: justifyRight,
	},
];

const horizontalAlignOptions = [
	{
		value: HorizontalAlignValues.LEFT,
		label: __( 'Left', 'kubio' ),
		icon: justifyLeft,
	},
	{
		value: HorizontalAlignValues.CENTER,
		label: __( 'Center', 'kubio' ),
		icon: justifyCenter,
	},
	{
		value: HorizontalAlignValues.RIGHT,
		label: __( 'Right', 'kubio' ),
		icon: justifyRight,
	},
];

const horizontalTextAlignOptions = [
	{
		value: HorizontalTextAlignValues.LEFT,
		label: __( 'Left', 'kubio' ),
		icon: alignLeft,
	},
	{
		value: HorizontalTextAlignValues.CENTER,
		label: __( 'Center', 'kubio' ),
		icon: alignCenter,
	},
	{
		value: HorizontalTextAlignValues.RIGHT,
		label: __( 'Right', 'kubio' ),
		icon: alignRight,
	},
	{
		value: HorizontalTextAlignValues.JUSTIFY,
		label: __( 'Justify', 'kubio' ),
		icon: alignJustify,
	},
];

const horizontalAlignFlexOptionsText = [
	{
		value: HorizontalAlignFlexValues.LEFT,
		label: __( 'Left', 'kubio' ),
		icon: alignLeft,
	},
	{
		value: HorizontalAlignFlexValues.CENTER,
		label: __( 'Center', 'kubio' ),
		icon: alignCenter,
	},
	{
		value: HorizontalAlignFlexValues.RIGHT,
		label: __( 'Right', 'kubio' ),
		icon: alignRight,
	},
];

const horizontalTextAlignOptionsSimple = differenceBy(
	horizontalTextAlignOptions,
	[ { value: HorizontalTextAlignValues.JUSTIFY } ],
	'value'
);

const columnGapTypesOptions = [
	{ value: GapValues.NONE, label: __( 'None', 'kubio' ) },
	{ value: GapValues.SMALL, label: 'S' },
	{ value: GapValues.MEDIUM, label: 'M' },
	{ value: GapValues.LARGE, label: 'L' },
];

const columnInnerGapTypesOptions = [
	...columnGapTypesOptions,
	{ value: 'inherit', label: __( 'Inherit', 'kubio' ) },
];

export {
	verticalAlignOptions,
	horizontalAlignOptions,
	horizontalTextAlignOptions,
	horizontalAlignFlexOptions,
	horizontalAlignFlexOptionsText,
	horizontalTextAlignOptionsSimple,
	columnGapTypesOptions,
	columnInnerGapTypesOptions,
	itemsPerRowOptions,
};
