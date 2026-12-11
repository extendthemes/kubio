import { __ } from '@wordpress/i18n';

import {
	justifyBottom,
	justifyCenterVertical,
	justifyTop,
	justifyCenter,
	justifyLeft,
	justifyRight,
} from '@wordpress/icons';

const listLayoutValues = {
	HORIZONTAL: 'row',
	VERTICAL: 'column',
};

// text labels: the control spans the panel, the dot icons said less than the words
const listLayoutOptions = [
	{
		value: listLayoutValues.VERTICAL,
		label: __( 'Vertical', 'kubio' ),
	},
	{
		value: listLayoutValues.HORIZONTAL,
		label: __( 'Horizontal', 'kubio' ),
	},
];

const dividerTypeOptions = [
	{ label: __( 'None', 'kubio' ), value: 'none' },
	{ label: __( 'Solid', 'kubio' ), value: 'solid' },
	{ label: __( 'Dashed', 'kubio' ), value: 'dashed' },
	{ label: __( 'Dotted', 'kubio' ), value: 'dotted' },
	{ label: __( 'Double', 'kubio' ), value: 'double' },
	{ label: __( 'Groove', 'kubio' ), value: 'groove' },
	{ label: __( 'Ridge', 'kubio' ), value: 'ridge' },
	{ label: __( 'Inset', 'kubio' ), value: 'inset' },
	{ label: __( 'Outset', 'kubio' ), value: 'outset' },
];

const verticalAlignOptions = [
	{
		value: 'flex-start',
		label: __( 'Top', 'kubio' ),
		icon: justifyTop,
	},
	{
		value: 'center',
		label: __( 'Middle', 'kubio' ),
		icon: justifyCenterVertical,
	},
	{
		value: 'flex-end',
		label: __( 'Bottom', 'kubio' ),
		icon: justifyBottom,
	},
];

const horizontalAlignOptions = [
	{
		value: 'flex-start',
		label: __( 'Left', 'kubio' ),
		icon: justifyLeft,
	},
	{
		value: 'center',
		label: __( 'Middle', 'kubio' ),
		icon: justifyCenter,
	},
	{
		value: 'flex-end',
		label: __( 'Right', 'kubio' ),
		icon: justifyRight,
	},
];

export {
	listLayoutValues,
	listLayoutOptions,
	dividerTypeOptions,
	verticalAlignOptions,
	horizontalAlignOptions,
};
