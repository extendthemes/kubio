/**
 * WordPress dependencies
 */
import {
	store as blocksStore,
	createBlock,
	serialize,
} from '@wordpress/blocks';
import { Draggable } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';

/**
 * Internal dependencies
 */
import { memo, useMemo } from '@wordpress/element';
import { unlock } from '../../lock-unlock';
import { store as blockEditorStore } from '../../store';
import BlockDraggableChip from '../block-draggable/draggable-chip';
// kubio: the chip's "can't drop here" indicator for the inserter drags
import { useInvalidDropIndicator } from '../block-draggable/use-invalid-drop-indicator';
import { INSERTER_PATTERN_TYPES } from '../inserter/block-patterns-tab/utils';

// kubio: fadeWhenDisabled, the indicator shown where the blocks can't be dropped ( useInvalidDropIndicator )
const DraggableChip = memo( ( { count, icon, isPattern } ) => {
	return (
		<BlockDraggableChip
			count={ count }
			icon={ icon }
			isPattern={ isPattern }
			fadeWhenDisabled
		/>
	);
} );

const InserterDraggableBlocks = ( {
	isEnabled,
	blocks,
	icon,
	children,
	pattern,
} ) => {
	const transferData = useMemo(
		() => ( {
			type: 'inserter',
			blocks,
		} ),
		[ blocks ]
	);

	const blockTypeIcon = useSelect(
		( select ) => {
			if ( ! blocks ) {
				return false;
			}

			const { getBlockType } = select( blocksStore );

			return (
				blocks.length === 1 && getBlockType( blocks[ 0 ].name )?.icon
			);
		},
		[ blocks ]
	);

	const { startDragging, stopDragging } = unlock(
		useDispatch( blockEditorStore )
	);
	// kubio: the chip's "can't drop here" indicator
	const [ startInvalidDropIndicator, stopInvalidDropIndicator ] =
		useInvalidDropIndicator();

	if ( ! isEnabled ) {
		return children( {
			draggable: false,
			onDragStart: undefined,
			onDragEnd: undefined,
		} );
	}

	return (
		<Draggable
			__experimentalTransferDataType="wp-blocks"
			transferData={ transferData }
			onDragStart={ ( event ) => {
				window.kubioDraggingData = transferData;
				startDragging();
				// kubio: the chip's "can't drop here" indicator
				startInvalidDropIndicator(
					( blocks || [] ).map( ( block ) => block.name )
				);
				const parsedBlocks =
					pattern?.type === INSERTER_PATTERN_TYPES.user &&
					pattern?.syncStatus !== 'unsynced'
						? [ createBlock( 'core/block', { ref: pattern.id } ) ]
						: blocks;
				event.dataTransfer.setData(
					'text/html',
					serialize( parsedBlocks )
				);
			} }
			onDragEnd={ () => {
				stopDragging();
				// kubio: the chip's "can't drop here" indicator
				stopInvalidDropIndicator();
				// the drop zones read the dragged blocks from it, a stale value would be read by the next drag
				window.kubioDraggingData = null;
			} }
			__experimentalDragComponent={
				<DraggableChip
					count={ blocks.length }
					icon={ icon || ( ! pattern && blockTypeIcon ) }
					isPattern={ !! pattern }
				/>
			}
		>
			{ ( { onDraggableStart, onDraggableEnd } ) => {
				return children( {
					draggable: true,
					onDragStart: onDraggableStart,
					onDragEnd: onDraggableEnd,
				} );
			} }
		</Draggable>
	);
};

export default InserterDraggableBlocks;
