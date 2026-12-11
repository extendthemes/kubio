import { __experimentalUseSlotFills as useSlotFills } from '@wordpress/components';
// kubio: keep the deprecated `__experimentalGroup` prop working ( upstream removed it in 7.2, #83171; Kubio keeps it for code that still passes it )
import deprecated from '@wordpress/deprecated';
import { forwardRef } from '@wordpress/element';
import warning from '@wordpress/warning';
import type {
	ForwardedRef,
	ForwardRefExoticComponent,
	RefAttributes,
} from 'react';
import BlockSupportToolsPanel from './block-support-tools-panel';
import BlockSupportSlotContainer from './block-support-slot-container';
import groups from './groups';
import type { InspectorControlsSlotProps } from './types';

function InspectorControlsSlot(
	{
		// kubio: keep the deprecated `__experimentalGroup` prop ( upstream removed it in 7.2, #83171; Kubio keeps it for code that still passes it )
		__experimentalGroup,
		group = 'default',
		label,
		fillProps,
		...props
	}: InspectorControlsSlotProps & { __experimentalGroup?: string },
	ref: ForwardedRef< unknown >
) {
	// kubio start: keep the deprecated `__experimentalGroup` prop ( upstream removed it in 7.2, #83171; Kubio keeps it for code that still passes it )
	if ( __experimentalGroup ) {
		deprecated(
			'`__experimentalGroup` property in `InspectorControlsSlot`',
			{
				since: '6.2',
				version: '6.4',
				alternative: '`group`',
			}
		);
		group = __experimentalGroup;
	}
	// kubio end
	const slotFill = groups[ group ];
	const fills = useSlotFills( slotFill?.name );

	if ( ! slotFill ) {
		warning( `Unknown InspectorControls group "${ group }" provided.` );
		return null;
	}

	if ( ! fills?.length ) {
		return null;
	}

	const { Slot } = slotFill;

	if ( label ) {
		return (
			<BlockSupportToolsPanel group={ group } label={ label }>
				<BlockSupportSlotContainer
					{ ...props }
					fillProps={ fillProps }
					Slot={ Slot }
				/>
			</BlockSupportToolsPanel>
		);
	}

	return (
		<Slot
			{ ...props }
			ref={ ref }
			fillProps={ fillProps }
			bubblesVirtually
		/>
	);
}

// `forwardRef` drops the named props of a type with an index signature.
export default forwardRef( InspectorControlsSlot ) as ForwardRefExoticComponent<
	InspectorControlsSlotProps & RefAttributes< unknown >
>;
