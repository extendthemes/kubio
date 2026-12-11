import { __ } from '@wordpress/i18n';
import { types } from './types';

const StickyStartAtValues = types.StickyStartAtValues;

const stickyStartAtItemsOptions = [
	{
		label: __( 'Immediately', 'kubio' ),
		value: StickyStartAtValues.IMMEDIATELY,
	},
	{
		label: __( 'After hero section', 'kubio' ),
		value: StickyStartAtValues.AFTER_HERO,
	},
];

export { StickyStartAtValues, stickyStartAtItemsOptions };
