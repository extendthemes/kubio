import { __ } from '@wordpress/i18n';
import { addProTagToItems } from '@kubio/pro';

const HOVER_EFFECT_TYPE_VALUES = {
	NONE: 'none',
	BOTTOM_LINE: 'bordered-active-item bordered-active-item--bottom',
	TOP_LINE: 'bordered-active-item bordered-active-item--top',
	DOUBLE_LINE: 'bordered-active-item bordered-active-item--top-and-bottom',
	BACKGROUND: 'solid-active-item',
};

const LINES_EFFECTS = [
	HOVER_EFFECT_TYPE_VALUES.BOTTOM_LINE,
	HOVER_EFFECT_TYPE_VALUES.TOP_LINE,
	HOVER_EFFECT_TYPE_VALUES.DOUBLE_LINE,
];

const BACKGROUNDS_EFFECTS = [ HOVER_EFFECT_TYPE_VALUES.BACKGROUND ];

let HOVER_EFFECT_TYPE_OPTIONS = [
	{ label: __( 'None', 'kubio' ), value: HOVER_EFFECT_TYPE_VALUES.NONE },
	{
		label: __( 'Bottom line', 'kubio' ),
		value: HOVER_EFFECT_TYPE_VALUES.BOTTOM_LINE,
	},
	{
		label: __( 'Top line', 'kubio' ),
		value: HOVER_EFFECT_TYPE_VALUES.TOP_LINE,
	},
	{
		label: __( 'Double line', 'kubio' ),
		value: HOVER_EFFECT_TYPE_VALUES.DOUBLE_LINE,
	},
	{
		label: __( 'Background', 'kubio' ),
		value: HOVER_EFFECT_TYPE_VALUES.BACKGROUND,
	},
];

const HOVER_EFFECT_TYPE_FREE_VALUES = [
	HOVER_EFFECT_TYPE_VALUES.NONE,
	HOVER_EFFECT_TYPE_VALUES.BOTTOM_LINE,
];

HOVER_EFFECT_TYPE_OPTIONS = addProTagToItems(
	HOVER_EFFECT_TYPE_OPTIONS,
	HOVER_EFFECT_TYPE_FREE_VALUES
);

const HOVER_EFFECT_BORDER_TRANSITION_VALUES = {
	DROP_IN: 'effect-borders-in',
	DROP_OUT: 'effect-borders-out',
	GROW_FROM_LEFT: 'effect-borders-grow grow-from-left',
	GROW_FROM_RIGHT: 'effect-borders-grow grow-from-right',
	GROW_FROM_CENTER: 'effect-borders-grow grow-from-center',
	NONE: 'effect-none',
};
const HOVER_EFFECT_BORDER_TRANSITION_OPTIONS = [
	{
		label: __( 'Drop in', 'kubio' ),
		value: HOVER_EFFECT_BORDER_TRANSITION_VALUES.DROP_IN,
	},
	{
		label: __( 'Drop out', 'kubio' ),
		value: HOVER_EFFECT_BORDER_TRANSITION_VALUES.DROP_OUT,
	},
	{
		label: __( 'Grow from left', 'kubio' ),
		value: HOVER_EFFECT_BORDER_TRANSITION_VALUES.GROW_FROM_LEFT,
	},
	{
		label: __( 'Grow from right', 'kubio' ),
		value: HOVER_EFFECT_BORDER_TRANSITION_VALUES.GROW_FROM_RIGHT,
	},
	{
		label: __( 'Grow from center', 'kubio' ),
		value: HOVER_EFFECT_BORDER_TRANSITION_VALUES.GROW_FROM_CENTER,
	},
	{
		label: __( 'None', 'kubio' ),
		value: HOVER_EFFECT_BORDER_TRANSITION_VALUES.NONE,
	},
];

const HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES = {
	FADE: '1',
	GROW_UP: 'solid-active-item effect-pull-up',
	GROW_DOWN: 'solid-active-item effect-pull-down',
	GROW_LEFT: 'effect-pull-left',
	GROW_RIGHT: 'effect-pull-right',
	SHUTTER_IN_HORIZONTAL: 'solid-active-item effect-pull-up-down',
	SHUTTER_OUT_HORIZONTAL: 'solid-active-item effect-pull-up-down-reverse',
	SHUTTER_IN_VERTICAL: 'solid-active-item effect-pull-left-right',
	SHUTTER_OUT_VERTICAL: 'solid-active-item effect-pull-left-right-reverse',
	NONE: 'solid-active-item effect-none',
};

const HOVER_EFFECT_BACKGROUND_TRANSITION_OPTIONS = [
	{
		label: __( 'Grow up', 'kubio' ),
		value: HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES.GROW_UP,
	},
	{
		label: __( 'Grow down', 'kubio' ),
		value: HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES.GROW_DOWN,
	},
	{
		label: __( 'Grow left', 'kubio' ),
		value: HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES.GROW_LEFT,
	},
	{
		label: __( 'Grow right', 'kubio' ),
		value: HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES.GROW_RIGHT,
	},
	{
		label: __( 'Shutter in horizontal', 'kubio' ),
		value: HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES.SHUTTER_IN_HORIZONTAL,
	},
	{
		label: __( 'Shutter out horizontal', 'kubio' ),
		value: HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES.SHUTTER_OUT_HORIZONTAL,
	},
	{
		label: __( 'Shutter in vertical', 'kubio' ),
		value: HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES.SHUTTER_IN_VERTICAL,
	},
	{
		label: __( 'Shutter out vertical', 'kubio' ),
		value: HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES.SHUTTER_OUT_VERTICAL,
	},
	{
		label: __( 'None', 'kubio' ),
		value: HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES.NONE,
	},
];

export {
	HOVER_EFFECT_TYPE_VALUES,
	HOVER_EFFECT_TYPE_OPTIONS,
	LINES_EFFECTS,
	BACKGROUNDS_EFFECTS,
	HOVER_EFFECT_BORDER_TRANSITION_OPTIONS,
	HOVER_EFFECT_BORDER_TRANSITION_VALUES,
	HOVER_EFFECT_BACKGROUND_TRANSITION_OPTIONS,
	HOVER_EFFECT_BACKGROUND_TRANSITION_VALUES,
};
