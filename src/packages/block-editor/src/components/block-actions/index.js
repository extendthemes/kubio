import { useDispatch, useSelect } from '@wordpress/data';
import { hasBlockSupport, store as blocksStore } from '@wordpress/blocks';
import usePasteStyles from '../use-paste-styles';
import { store as blockEditorStore } from '../../store';
import { groupBlocks } from '../../utils/group-blocks';

export default function BlockActions( {
	clientIds,
	children,
	__experimentalUpdateSelection: updateSelection,
} ) {
	const { getDefaultBlockName, getGroupingBlockName } =
		useSelect( blocksStore );
	const selected = useSelect(
		( select ) => {
			const {
				canInsertBlockType,
				getBlockRootClientId,
				getBlocksByClientId,
				getDirectInsertBlock,
				canRemoveBlocks,
			} = select( blockEditorStore );

			const blocks = getBlocksByClientId( clientIds );
			const rootClientId = getBlockRootClientId( clientIds[ 0 ] );
			const canInsertDefaultBlock = canInsertBlockType(
				getDefaultBlockName(),
				rootClientId
			);
			const directInsertBlock = rootClientId
				? getDirectInsertBlock( rootClientId )
				: null;

			return {
				// kubio start: the blocks and their root for the Kubio block settings menu
				blocks,
				rootClientId,
				// kubio end
				canRemove: canRemoveBlocks( clientIds ),
				canInsertBlock: blocks.every( ( block ) => {
					return (
						( canInsertDefaultBlock || !! directInsertBlock ) &&
						canInsertBlockType( block.name, rootClientId )
					);
				} ),
				canCopyStyles: blocks.every( ( block ) => {
					return (
						!! block &&
						( hasBlockSupport( block.name, 'color' ) ||
							hasBlockSupport( block.name, 'typography' ) )
					);
				} ),
				canDuplicate: blocks.every( ( block ) => {
					return (
						!! block &&
						hasBlockSupport( block.name, 'multiple', true ) &&
						canInsertBlockType( block.name, rootClientId )
					);
				} ),
			};
		},
		[ clientIds, getDefaultBlockName ]
	);
	const { getBlocksByClientId, getBlocks } = useSelect( blockEditorStore );

	const {
		canRemove,
		canInsertBlock,
		canCopyStyles,
		canDuplicate,
		// kubio: the blocks and their root for the Kubio block settings menu
		blocks,
		rootClientId,
	} = selected;

	const {
		removeBlocks,
		replaceBlocks,
		duplicateBlocks,
		insertAfterBlock,
		insertBeforeBlock,
		flashBlock,
	} = useDispatch( blockEditorStore );

	const pasteStyles = usePasteStyles();

	return children( {
		canCopyStyles,
		canDuplicate,
		canInsertBlock,
		canRemove,
		// kubio start: the Kubio block settings menu reads these ( canInsertDefaultBlock is the old name of canInsertBlock )
		canInsertDefaultBlock: canInsertBlock,
		rootClientId,
		blocks,
		// kubio end
		onDuplicate() {
			return duplicateBlocks( clientIds, updateSelection );
		},
		onRemove() {
			return removeBlocks( clientIds, updateSelection );
		},
		onInsertBefore() {
			// kubio start: clientIds can be a single client id
			const clientId = Array.isArray( clientIds )
				? clientIds[ 0 ]
				: clientIds;
			insertBeforeBlock( clientId );
			// kubio end
		},
		onInsertAfter() {
			// kubio start: clientIds can be a single client id
			const clientId = Array.isArray( clientIds )
				? clientIds[ clientIds.length - 1 ]
				: clientIds;
			insertAfterBlock( clientId );
			// kubio end
		},
		onGroup() {
			if ( ! clientIds.length ) {
				return;
			}

			const groupingBlockName = getGroupingBlockName();

			const newBlocks = groupBlocks(
				getBlocksByClientId( clientIds ),
				groupingBlockName
			);

			if ( ! newBlocks ) {
				return;
			}
			replaceBlocks( clientIds, newBlocks );
		},
		onUngroup() {
			if ( ! clientIds.length ) {
				return;
			}

			const innerBlocks = getBlocks( clientIds[ 0 ] );
			if ( ! innerBlocks.length ) {
				return;
			}

			replaceBlocks( clientIds, innerBlocks );
		},
		onCopy() {
			if ( clientIds.length === 1 ) {
				flashBlock( clientIds[ 0 ] );
			}
		},
		async onPasteStyles() {
			await pasteStyles( getBlocksByClientId( clientIds ) );
		},
	} );
}
