import {
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalUseSlot as useSlot,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalUseSlotFills as useSlotFills,
} from '@wordpress/components';
import { isFunction } from 'lodash';

const useSlotHasFills = ( slotName ) => {
	const slot = useSlot( slotName );

	let hasFills = !! slot.fills?.length;

	if ( isFunction( useSlotFills ) ) {
		// eslint-disable-next-line react-hooks/rules-of-hooks
		hasFills = !! useSlotFills( slotName )?.length;
	}

	return hasFills;
};

export { useSlotHasFills };
