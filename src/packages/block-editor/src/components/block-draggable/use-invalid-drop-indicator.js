// kubio: file added by Kubio ( the drag chip's "can't drop here" indicator for the inserter drags: the check
// BlockDraggable does for the block drags, which core's inserter doesn't have )
import { store as blocksStore } from '@wordpress/blocks';
import { throttle } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useCallback, useRef } from '@wordpress/element';
import { store as blockEditorStore } from '../../store';
import { isDropTargetValid } from '../use-block-drop-zone';

const INVALID_CLASS = 'block-draggable-invalid-drag-token';
// how long the pointer stays over a place that can't take the blocks before the chip shows it: passing over a gap
// between blocks ( e.g. from text to text in a column, over the row ) doesn't flicker it
const INVALID_DELAY = 250;

// the flag goes on the drag clone, the wrapper of the chip that follows the pointer ( the chip's rule only needs an
// ancestor; the chips rendered ahead of the drag are hidden ): on the page body it restyles the whole editor ( about
// 20ms a switch, a drag stutter )
const setInvalid = ( isInvalid ) => {
	const clone =
		document.querySelector( '.components-draggable__clone' ) ||
		document.body;
	clone.classList.toggle( INVALID_CLASS, isInvalid );
};

// the canvas body, where the dragover targets are blocks: the document that renders the editor's own blocks ( block
// previews, e.g. the inserter's, render copies with other client ids )
const getEditorRoot = ( clientId ) => {
	const selector = `[data-block="${ clientId }"]`;
	if ( document.querySelector( selector ) ) {
		return document.body;
	}
	for ( const iframe of document.querySelectorAll( 'iframe' ) ) {
		try {
			if ( iframe.contentDocument?.querySelector( selector ) ) {
				return iframe.contentDocument.body;
			}
		} catch ( e ) {}
	}
	return null;
};

/**
 * While blocks are dragged ( the toolbar drag handle, the inserter ), flags the drag chip ( fadeWhenDisabled ) when the
 * block under the pointer can't take them and no insertion point shows, so the chip shows its disabled indicator. The
 * flag waits INVALID_DELAY and goes away as soon as the place takes the blocks.
 *
 * @return {Array} [ start( draggedBlockNames ), stop() ]
 */
export function useInvalidDropIndicator() {
	const {
		getAllowedBlocks,
		getBlockNamesByClientId,
		getBlockRootClientId,
		getBlockOrder,
		isBlockInsertionPointVisible,
	} = useSelect( blockEditorStore );
	const { getBlockType } = useSelect( blocksStore );
	const stopRef = useRef();

	const stop = useCallback( () => {
		stopRef.current?.();
		stopRef.current = null;
		setInvalid( false );
	}, [] );

	const start = useCallback(
		( draggedBlockNames ) => {
			stop();
			const editorRoot = getEditorRoot( getBlockOrder()[ 0 ] );
			if ( ! editorRoot ) {
				return;
			}
			let invalidTimer = null;
			// the blocks don't change during a drag: one check per block under the pointer ( getAllowedBlocks is heavy )
			const validByBlock = new Map();
			const isValidOn = ( clientId ) => {
				if ( ! validByBlock.has( clientId ) ) {
					// the block under the pointer, or its parent when it takes no blocks ( the BlockDraggable check )
					let targetClientId = clientId;
					let allowedBlocks = getAllowedBlocks( targetClientId );
					if ( allowedBlocks?.length === 0 ) {
						targetClientId = getBlockRootClientId( targetClientId );
						allowedBlocks = getAllowedBlocks( targetClientId );
					}
					validByBlock.set(
						clientId,
						isDropTargetValid(
							getBlockType,
							allowedBlocks,
							draggedBlockNames,
							getBlockNamesByClientId( [ targetClientId ] )[ 0 ]
						)
					);
				}
				return validByBlock.get( clientId );
			};

			const onDragOver = ( event ) => {
				const targetEl = event.target?.closest?.( '[data-block]' );
				if ( ! targetEl ) {
					return;
				}
				const isValid = isValidOn(
					targetEl.getAttribute( 'data-block' )
				);
				if ( isValid || isBlockInsertionPointVisible() ) {
					clearTimeout( invalidTimer );
					invalidTimer = null;
					setInvalid( false );
				} else if ( ! invalidTimer ) {
					invalidTimer = setTimeout( () => {
						setInvalid( true );
					}, INVALID_DELAY );
				}
			};
			const throttledOnDragOver = throttle( onDragOver, 200 );

			editorRoot.addEventListener( 'dragover', throttledOnDragOver );
			stopRef.current = () => {
				throttledOnDragOver.cancel();
				clearTimeout( invalidTimer );
				editorRoot.removeEventListener(
					'dragover',
					throttledOnDragOver
				);
			};
		},
		[
			stop,
			getAllowedBlocks,
			getBlockNamesByClientId,
			getBlockRootClientId,
			getBlockOrder,
			getBlockType,
			isBlockInsertionPointVisible,
		]
	);

	return [ start, stop ];
}
