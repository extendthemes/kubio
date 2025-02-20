import { __ } from '@wordpress/i18n';
import { types } from './types';
import { addProTagToItems } from '@kubio/pro';

const StickyStartAtValues = types.StickyStartAtValues;

const StickyStartAtFreeValues = [ StickyStartAtValues.IMMEDIATELY ];

let stickyStartAtItemsOptions = [
	{
		label: __( 'Immediately', 'kubio' ),
		value: StickyStartAtValues.IMMEDIATELY,
	},
	{
		label: __( 'After hero section', 'kubio' ),
		value: StickyStartAtValues.AFTER_HERO,
	},
];

stickyStartAtItemsOptions = addProTagToItems(
	stickyStartAtItemsOptions,
	StickyStartAtFreeValues
);

export {
	StickyStartAtValues,
	StickyStartAtFreeValues,
	stickyStartAtItemsOptions,
};
