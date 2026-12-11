// kubio: Kubio's block drop zone ( a rewrite of upstream's, the fork keeps it over the 7.2 one ): the nearest block
// index from the block elements, a pointer threshold, the drop overlay on the hovered container, the locked template
// parts, the inserter drags ( window.kubioDraggingData ), the groups that take only their own items
// ( innerBlocksAllowItemsDrop ) or no drops ( innerBlocksDisableInBetweenInserter ); no group / replace / before /
// after operations, no zoom out
import {
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalUseDropZone as useDropZone,
	useThrottle,
} from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useRef, useState } from '@wordpress/element';
import { isRTL } from '@wordpress/i18n';
import { store as blockEditorStore } from '../../store';
import { getDistanceToNearestEdge } from '../../utils/math';
import { __unstableUseBlockElement } from '../block-list/use-block-props/use-block-refs';

const DRAG_THRESHOLD = 10;

const isInsideThreshold = ( prevValue, currentValue ) => {
	return (
		currentValue >= prevValue - DRAG_THRESHOLD &&
		currentValue <= prevValue + DRAG_THRESHOLD
	);
};

const getInserterDraggedBlockNames = () => {
	const { type, blocks } = window.kubioDraggingData || {};
	if ( type !== 'inserter' || ! blocks ) {
		return [];
	}

	return ( Array.isArray( blocks ) ? blocks : [ blocks ] )
		.map( ( block ) => block?.name )
		.filter( Boolean );
};

const LOCKED_TEMPLATE_PART_CLASS = 'h-template-part-overlay__container';

const isInsideLockedTemplatePart = ( element ) => {
	if ( ! element ) {
		return false;
	}

	const templatePart = element.closest( `.${ LOCKED_TEMPLATE_PART_CLASS }` );

	if (
		templatePart ||
		element.classList.contains( LOCKED_TEMPLATE_PART_CLASS )
	) {
		return true;
	}

	return false;
};

/**
 * Internal dependencies
 */
import { unlock } from '../../lock-unlock';
import useOnBlockDrop from '../use-on-block-drop';
import { debounce } from 'lodash';
/** @typedef {import('../../utils/math').WPPoint} WPPoint */

/**
 * The orientation of a block list.
 *
 * @typedef {'horizontal'|'vertical'|undefined} WPBlockListOrientation
 */

/**
 * Given a list of block DOM elements finds the index that a block should be dropped
 * at.
 *
 * @param {Element[]}              elements    Array of DOM elements that represent each block in a block list.
 * @param {WPPoint}                position    The position of the item being dragged.
 * @param {WPBlockListOrientation} orientation The orientation of a block list.
 * @return {number|undefined} The block index that's closest to the drag position.
 */
export function getNearestBlockIndex( elements, position, orientation ) {
	const allowedEdges =
		orientation === 'horizontal'
			? [ 'left', 'right' ]
			: [ 'top', 'bottom' ];

	const isRightToLeft = isRTL();

	let candidateIndex;
	let candidateDistance;

	elements.forEach( ( element, index ) => {
		const rect = element.getBoundingClientRect();
		const [ distance, edge ] = getDistanceToNearestEdge(
			position,
			rect,
			allowedEdges
		);

		if ( candidateDistance === undefined || distance < candidateDistance ) {
			// If the user is dropping to the trailing edge of the block
			// add 1 to the index to represent dragging after.
			// Take RTL languages into account where the left edge is
			// the trailing edge.
			const isTrailingEdge =
				edge === 'bottom' ||
				( ! isRightToLeft && edge === 'right' ) ||
				( isRightToLeft && edge === 'left' );
			let offset = isTrailingEdge ? 1 : 0;

			// If the target is the dragged block itself and another 1 to
			// index as the dragged block is set to `display: none` and
			// should be skipped in the calculation.
			const isTargetDraggedBlock =
				isTrailingEdge &&
				elements[ index + 1 ] &&
				elements[ index + 1 ].classList.contains( 'is-dragging' );
			offset += isTargetDraggedBlock ? 1 : 0;

			// Update the currently known best candidate.
			candidateDistance = distance;
			candidateIndex = index + offset;
		}
	} );

	return candidateIndex;
}

const removeDropOverlay = ( targetEl ) => {
	targetEl.classList.remove( 'kubio-is-hovered-on-drop' );
};

let prevRemoveIdleId = null;
const removeDropOverlayForAll = ( document, skipped = null ) => {
	if ( prevRemoveIdleId ) {
		document.defaultView.cancelIdleCallback( prevRemoveIdleId );
		prevRemoveIdleId = null;
	}

	prevRemoveIdleId = document.defaultView.requestIdleCallback( () => {
		document
			.querySelectorAll( '.kubio-is-hovered-on-drop' )
			.forEach( ( element ) => {
				if ( skipped && element.isSameNode( skipped ) ) {
					return;
				}
				removeDropOverlay( element );
			} );
	} );
};

const addDropOverlay = ( targetEl ) => {
	removeDropOverlayForAll( targetEl.ownerDocument, targetEl );
	targetEl.classList.add( 'kubio-is-hovered-on-drop' );
};

const addTemplatePartLockedDropOverlay = ( targetEl ) => {
	removeTemplatePartLockedDropOverlay.cancel();
	const templateOverlay = targetEl?.closest(
		'.h-template-part-overlay__container:not(.kubio-is-locked-on-drop-template-part)'
	);

	if ( ! templateOverlay ) {
		return;
	}

	templateOverlay.classList.add( 'kubio-is-locked-on-drop-template-part' );
};

const removeTemplatePartLockedDropOverlay = debounce( ( targetEl ) => {
	const templateOverlay = targetEl?.closest(
		'.h-template-part-overlay__container.kubio-is-locked-on-drop-template-part'
	);

	if ( ! templateOverlay ) {
		return;
	}

	templateOverlay.classList.remove( 'kubio-is-locked-on-drop-template-part' );
}, 500 );

/**
 * Check if the dragged blocks can be dropped on the target.
 * @param {Function} getBlockType
 * @param {Object[]} allowedBlocks
 * @param {string[]} draggedBlockNames
 * @param {string}   targetBlockName
 * @return {boolean} Whether the dragged blocks can be dropped on the target.
 */
export function isDropTargetValid(
	getBlockType,
	allowedBlocks,
	draggedBlockNames,
	targetBlockName
) {
	// At root level allowedBlocks is undefined and all blocks are allowed.
	// Otherwise, check if all dragged blocks are allowed.
	let areBlocksAllowed = true;
	if ( allowedBlocks ) {
		const allowedBlockNames = allowedBlocks?.map( ( { name } ) => name );

		areBlocksAllowed = draggedBlockNames.every( ( name ) =>
			allowedBlockNames?.includes( name )
		);
	}

	// Work out if dragged blocks have an allowed parent and if so
	// check target block matches the allowed parent.
	const draggedBlockTypes = draggedBlockNames.map( ( name ) =>
		getBlockType( name )
	);
	const targetMatchesDraggedBlockParents = draggedBlockTypes.every(
		( block ) => {
			const [ allowedParentName ] = block?.parent || [];
			if ( ! allowedParentName ) {
				return true;
			}

			return allowedParentName === targetBlockName;
		}
	);

	return areBlocksAllowed && targetMatchesDraggedBlockParents;
}

/**
 * @typedef  {Object} WPBlockDropZoneConfig
 * @property {string} rootClientId The root client id for the block list.
 */
/**
 * A React hook that can be used to make a block list handle drag and drop.
 *
 * @param {WPBlockDropZoneConfig} dropZoneConfig configuration data for the drop zone.
 */
export default function useBlockDropZone( {
	// An undefined value represents a top-level block. Default to an empty
	// string for this so that `targetRootClientId` can be easily compared to
	// values returned by the `getRootBlockClientId` selector, which also uses
	// an empty string to represent top-level blocks.
	rootClientId = '',
} = {} ) {
	const [ targetBlockIndex, setTargetBlockIndex ] = useState( null );

	const {
		isLockedAll,
		orientation,
		noDragInside,
		getAllowedBlocks,
		getDraggedBlockClientIds,
		getBlockNamesByClientId,
		getBlockType,
		isBlockInsertionPointVisible,
	} = useSelect(
		( select ) => {
			const {
				getBlockListSettings,
				getTemplateLock,
				getBlock,
				getAllowedBlocks: getAllowed,
				getDraggedBlockClientIds: getDraggedClientIds,
				getBlockNamesByClientId: getNamesByClientId,
				isBlockInsertionPointVisible: isInserterVisible,
				canInsertBlockType,
			} = select( blockEditorStore );

			const { getBlockType: getType } = select( 'core/blocks' );

			const targetBlock = getBlock( rootClientId );
			const targetBlockType = getType( targetBlock?.name );

			// a group that takes no drops can take its own items ( innerBlocksAllowItemsDrop, e.g. a button dragged to
			// another button group ): the zone is on only while such items are dragged, other blocks still drop around it
			let takesDraggedItems = false;
			if ( targetBlockType?.innerBlocksAllowItemsDrop ) {
				const draggedNames = getNamesByClientId(
					getDraggedClientIds()
				);
				takesDraggedItems =
					!! draggedNames.length &&
					draggedNames.every(
						( name ) =>
							getType( name )?.parent?.includes(
								targetBlock.name
							) && canInsertBlockType( name, rootClientId )
					);
			}

			return {
				isLockedAll: getTemplateLock( rootClientId ) === 'all',
				orientation: getBlockListSettings( rootClientId )?.orientation,
				noDragInside: rootClientId
					? targetBlockType?.innerBlocksDisableInBetweenInserter &&
					  ! takesDraggedItems
					: false,
				getAllowedBlocks: getAllowed,
				getDraggedBlockClientIds: getDraggedClientIds,
				getBlockNamesByClientId: getNamesByClientId,
				getBlockType: getType,
				isBlockInsertionPointVisible: isInserterVisible,
			};
		},
		[ rootClientId ]
	);

	const {
		showInsertionPoint: showInsertionPointBase,
		hideInsertionPoint: hideInsertionPointBase,
	} = useDispatch( blockEditorStore );

	const { isDragging } = unlock( useSelect( blockEditorStore ) );

	const { startDragging, stopDragging } = unlock(
		useDispatch( blockEditorStore )
	);

	const shownTargetIndex = useRef( null );

	const showInsertionPoint = useCallback(
		( nextTargetIndex ) => {
			const show = isBlockInsertionPointVisible()
				? nextTargetIndex !== shownTargetIndex.current
				: true;

			if ( show ) {
				showInsertionPointBase( rootClientId, nextTargetIndex );
				setTargetBlockIndex( nextTargetIndex );
				shownTargetIndex.current = nextTargetIndex;
			}
		},
		[ isBlockInsertionPointVisible, rootClientId, showInsertionPointBase ]
	);

	const hideInsertionPoint = useCallback( () => {
		shownTargetIndex.current = null;
		setTargetBlockIndex( null );
		hideInsertionPointBase();
	}, [ hideInsertionPointBase ] );

	const rootNodeElement = __unstableUseBlockElement( rootClientId );
	const dropZoneElement =
		rootNodeElement?.closest( '[data-block]' ) || rootNodeElement;

	const onBlockDrop = useOnBlockDrop( rootClientId, targetBlockIndex );

	const prevMousePos = useRef( { x: -1, y: -1 } );

	const onDrop = useCallback(
		( event ) => {
			removeDropOverlayForAll( event.target.ownerDocument );
			onBlockDrop( event );
		},
		[ onBlockDrop ]
	);

	const onDragEnter = ( event ) => {
		hideInsertionPoint();
		setTargetBlockIndex( null );
		removeDropOverlayForAll( event.target?.ownerDocument );
		if ( isInsideLockedTemplatePart( dropZoneElement ) ) {
			addTemplatePartLockedDropOverlay( dropZoneElement );
		}
	};

	const throttle = useThrottle(
		useCallback(
			( event ) => {
				if ( ! rootNodeElement ) {
					return;
				}

				if ( ! isDragging() ) {
					// When dragging from the desktop, no drag start event is fired.
					// So, ensure that the drag state is set when the user drags over a drop zone.
					startDragging();
				}

				const isInsideXThreshold = isInsideThreshold(
					prevMousePos.current.x,
					event.clientX
				);
				const isInsideYThreshold = isInsideThreshold(
					prevMousePos.current.y,
					event.clientY
				);
				const outsideThreshold =
					! isInsideXThreshold || ! isInsideYThreshold;

				if ( outsideThreshold ) {
					prevMousePos.current = {
						x: event.clientX,
						y: event.clientY,
					};
					return;
				}

				if ( isInsideLockedTemplatePart( rootNodeElement ) ) {
					addTemplatePartLockedDropOverlay( rootNodeElement );
					hideInsertionPoint();
					return;
				}

				const draggedBlockClientIds = getDraggedBlockClientIds();
				const allowedBlocks = getAllowedBlocks( rootClientId );
				const targetBlockName = getBlockNamesByClientId( [
					rootClientId,
				] )[ 0 ];

				// a drag from the inserter ( the add blocks panel, the library ) starts with no block ids: take the names
				// from the dragged blocks, or an empty list passes the allowed blocks check of every zone
				const draggedBlockNames = draggedBlockClientIds.length
					? getBlockNamesByClientId( draggedBlockClientIds )
					: getInserterDraggedBlockNames();

				const isBlockDroppingAllowed = isDropTargetValid(
					getBlockType,
					allowedBlocks,
					draggedBlockNames,
					targetBlockName
				);

				if ( ! isBlockDroppingAllowed ) {
					// hide what this zone showed before, the drop would be refused here
					removeDropOverlay( rootNodeElement );
					hideInsertionPoint();
					return;
				}

				const innerBlocksRoot = rootNodeElement.classList?.contains(
					'block-editor-block-list__layout'
				)
					? rootNodeElement
					: rootNodeElement.querySelector(
							':scope .block-editor-block-list__layout'
					  );

				const blockElements = Array.from(
					innerBlocksRoot.children
				).filter(
					( element ) =>
						element.classList.contains( 'wp-block' ) ||
						element.querySelector( '.wp-block' )
				);

				const nearestTargetIndex = getNearestBlockIndex(
					blockElements,
					{ x: event.clientX, y: event.clientY },
					orientation
				);

				const targetIndex = nearestTargetIndex ? nearestTargetIndex : 0;

				if ( rootNodeElement ) {
					showInsertionPoint( targetIndex );
					addDropOverlay( rootNodeElement );
				}
			},
			[
				rootNodeElement,
				isDragging,
				getDraggedBlockClientIds,
				getAllowedBlocks,
				rootClientId,
				getBlockNamesByClientId,
				getBlockType,
				orientation,
				hideInsertionPoint,
				startDragging,
				showInsertionPoint,
			]
		),
		100
	);

	const onDragLeave = () => {
		if ( dropZoneElement ) {
			removeDropOverlay( dropZoneElement );
			removeTemplatePartLockedDropOverlay( dropZoneElement );
		}
		hideInsertionPoint();
		throttle.cancel();
		shownTargetIndex.current = null;
		prevMousePos.current = { x: -1, y: -1 };
	};

	const onDragEnd = () => {
		stopDragging();
		onDragLeave();
	};

	return useDropZone( {
		dropZoneElement,
		isDisabled: isLockedAll || noDragInside,
		onDragEnter,
		onDragOver: ( event ) => throttle( event ),
		onDrop,
		onDragEnd,
		onDragLeave,
	} );
}
