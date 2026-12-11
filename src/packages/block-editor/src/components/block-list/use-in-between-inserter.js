// kubio: Kubio's in-between inserter ( a rewrite of upstream's ): the gaps between blocks, the container edges and the
// block edges, the insertion edge ( kubioInsertionEdge ), no inserter between the page sections,
// in the blocks that disable it or before the selected block; the mouse moves throttled, the store update debounced
import { getBlockType } from '@wordpress/blocks';
import { useDebounce, useRefEffect } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useContext, useRef } from '@wordpress/element';
import { throttle } from 'lodash';
import { store as blockEditorStore } from '../../store';
import { InsertionPointOpenRef } from '../block-tools/insertion-point';
import { unlock } from '../../lock-unlock';

const MOUSE_THRESHOLD = 15;
const MOUSE_THRESHOLD_MIN = 5;
// the store update only ( the mouse moves coalesced ); the inserter appears with the delays of its animation
const SHOW_DELAY = 50;

const getClosestBlock = ( el ) => {
	return el?.closest( '[data-block]' );
};

const shouldGoUpper = ( closestBlock ) => {
	if ( ! closestBlock ) {
		return false;
	}

	if ( ! closestBlock?.getAttribute( 'data-type' ) ) {
		return;
	}

	return (
		closestBlock.hasAttribute( 'data-kubio-disable-inbetween-inserter' ) ||
		getBlockType( closestBlock?.getAttribute( 'data-type' ) )
			?.innerBlocksDisableInBetweenInserter
	);
};

export function useInBetweenInserter() {
	const openRef = useContext( InsertionPointOpenRef );
	const isInBetweenInserterDisabled = useSelect( ( select ) => {
		const settings = select( blockEditorStore ).getSettings();
		return (
			settings.isDistractionFree ||
			settings.isPreviewMode ||
			unlock( select( blockEditorStore ) ).isZoomOut()
		);
	}, [] );
	const {
		getBlockListSettings,
		getBlockRootClientId,
		getBlockIndex,
		isBlockInsertionPointVisible,
		isMultiSelecting,
		getSelectedBlockClientIds,
		getTemplateLock,
		getBlockName,
	} = useSelect( blockEditorStore );

	const {
		showInsertionPoint: showInsertionPoint_,
		hideInsertionPoint: hideInsertionPoint_,
	} = useDispatch( blockEditorStore );

	const ref = useRef( {} );

	const showInsertionPoint = useDebounce(
		useCallback(
			( rootClientId, index, options, isVisible ) => {
				// skip store updating, it affects drag performance//
				if (
					isVisible &&
					ref.current &&
					ref.current.rootClientId === rootClientId &&
					ref.current.index === index
				) {
					return;
				}
				ref.current = {
					rootClientId,
					index,
				};

				showInsertionPoint_( rootClientId, index, options );
			},
			[ showInsertionPoint_ ]
		),
		// short: the animation delays the inserter ( like core ), no flash while the pointer passes over ( it was
		// 500ms before the animation, the inserter felt late )
		SHOW_DELAY
	);

	const hideInsertionPoint = useCallback( () => {
		ref.current = null;
		hideInsertionPoint_();
		showInsertionPoint.cancel();
	}, [ hideInsertionPoint_, showInsertionPoint ] );

	return useRefEffect(
		( node ) => {
			if ( isInBetweenInserterDisabled ) {
				return;
			}

			// the inserter in the empty space between blocks, at a container edges and near the edges of the blocks of a
			// container; not over the middle of a block, not before the selected block ( it covered its toolbar, 62357 )
			function onMouseMove( event ) {
				if ( openRef.current ) {
					return;
				}

				if ( isMultiSelecting() ) {
					return;
				}

				let target = event.target;
				if ( target.nodeType === target.TEXT_NODE ) {
					target = target.parentElement;
				}

				const hide = () => {
					if ( isBlockInsertionPointVisible() || ref.current ) {
						hideInsertionPoint();
					}
				};

				// don's show inserter for locked template parts
				if ( target.closest( '[data-kubio-template-overlay]' ) ) {
					hide();
					return;
				}

				// nor over a column's resize handle: it sits on the gap between two columns, where the inserter's popover
				// ( outside the canvas ) covered it, the column lost the hover and the handle blinked
				if ( target.closest( '.kubio-canvas-resize' ) ) {
					hide();
					return;
				}

				// where the pointer is: over a list, between its blocks ( a gap ); over a container around its list
				// ( its padding: the first / last block edges ); over a block of a container, near its top / bottom edge
				// ( blocks without gaps between them, user ); over the middle of a block: no inserter
				const isList = ( el ) =>
					el?.classList?.contains(
						'block-editor-block-list__layout'
					);
				let blocksListElement = null;
				let mode = null;
				let hoveredBlock = null;
				if ( isList( target ) ) {
					blocksListElement = target;
					mode = 'gap';
				} else {
					hoveredBlock = getClosestBlock( target );
					const innerList = hoveredBlock?.querySelector(
						'.block-editor-block-list__layout'
					);
					if (
						innerList &&
						getClosestBlock( innerList ) === hoveredBlock &&
						! innerList.contains( target )
					) {
						blocksListElement = innerList;
						mode = 'around';
					} else if ( isList( hoveredBlock?.parentElement ) ) {
						blocksListElement = hoveredBlock.parentElement;
						mode = 'edge';
					}
				}

				if ( ! blocksListElement ) {
					hide();
					return;
				}

				// the lists of the blocks that disable the in between inserter ( e.g. the button group, the tabs )
				if ( shouldGoUpper( getClosestBlock( blocksListElement ) ) ) {
					hide();
					return;
				}

				// only in the containers ( not between the sections of the page )
				if (
					blocksListElement.classList.contains( 'is-root-container' )
				) {
					hide();
					return;
				}
				const rootClientId =
					getClosestBlock( blocksListElement )?.getAttribute(
						'data-block'
					);

				// Don't set the insertion point if the template is locked.
				if (
					! rootClientId ||
					getTemplateLock( rootClientId ) ||
					getBlockName( rootClientId ) === 'core/post-content'
				) {
					hide();
					return;
				}

				const orientation =
					getBlockListSettings( rootClientId )?.orientation ||
					'vertical';
				const isVertical = orientation !== 'horizontal';
				const pointer = isVertical ? event.clientY : event.clientX;

				const children = Array.from(
					blocksListElement.children
				).filter( ( child ) =>
					child.matches( '[data-block], .wp-block' )
				);

				if ( ! children.length ) {
					hide();
					return;
				}

				let element = null;
				let edge = null;
				if ( mode === 'edge' ) {
					// near the start / end of the block ( a third of it, 5 to 15px )
					const rect = hoveredBlock.getBoundingClientRect();
					const start = isVertical ? rect.top : rect.left;
					const end = isVertical ? rect.bottom : rect.right;
					const threshold = Math.min(
						Math.max( MOUSE_THRESHOLD_MIN, ( end - start ) / 3 ),
						MOUSE_THRESHOLD
					);
					const index = children.indexOf( hoveredBlock );
					if ( pointer - start <= threshold ) {
						element = hoveredBlock;
						edge = index === 0 ? 'top' : null;
					} else if ( end - pointer <= threshold ) {
						element = children[ index + 1 ] ?? hoveredBlock;
						edge = children[ index + 1 ] ? null : 'bottom';
					} else {
						hide();
						return;
					}
				} else {
					// the first block after the pointer: the inserter between it and the one before it
					element = children.find( ( child ) => {
						const rect = child.getBoundingClientRect();
						return ( isVertical ? rect.top : rect.left ) > pointer;
					} );
					if ( ! element ) {
						element = children[ children.length - 1 ];
						edge = 'bottom';
					} else if ( element === children[ 0 ] ) {
						edge = 'top';
					}
					// around the list ( the container padding ): only its edges
					if ( mode === 'around' && ! edge ) {
						hide();
						return;
					}
				}

				// a row ( buttons, icons ): only between its items
				if ( ! isVertical && edge ) {
					hide();
					return;
				}

				// The block may be in an alignment wrapper, so check the first direct
				// child if the element has no ID.
				if ( ! element.id ) {
					element = element.firstElementChild;
					if ( ! element?.id ) {
						hide();
						return;
					}
				}

				const clientId = element.id.slice( 'block-'.length );
				if ( ! clientId ) {
					hide();
					return;
				}

				// the pointer next to the blocks, not in line with them ( e.g. beside a narrow column )
				const elementRect = element.getBoundingClientRect();
				if (
					( ! isVertical &&
						( event.clientY > elementRect.bottom ||
							event.clientY < elementRect.top ) ) ||
					( isVertical &&
						( event.clientX > elementRect.right ||
							event.clientX < elementRect.left ) )
				) {
					hide();
					return;
				}

				// not before the selected block: the inserter covers its toolbar ( after it is fine )
				if (
					edge !== 'bottom' &&
					getSelectedBlockClientIds().includes( clientId )
				) {
					hide();
					return;
				}

				const index = getBlockIndex( clientId, rootClientId );

				showInsertionPoint(
					rootClientId,
					index,
					{
						__unstableWithInserter: true,
						kubioInsertionEdge: edge,
					},
					isBlockInsertionPointVisible()
				);
			}

			const onMouseMoveThrottled = throttle( onMouseMove, 100 );

			// the pointer left the blocks: no pending inserter ( it showed after the pointer was gone ); a shown one
			// stays, the pointer leaves the blocks to reach it ( it is a popover over the canvas )
			function onMouseLeave() {
				onMouseMoveThrottled.cancel();
				showInsertionPoint.cancel();
			}

			node.addEventListener( 'mousemove', onMouseMoveThrottled );
			node.addEventListener( 'mouseleave', onMouseLeave );
			return () => {
				onMouseMoveThrottled.cancel();
				node.removeEventListener( 'mousemove', onMouseMoveThrottled );
				node.removeEventListener( 'mouseleave', onMouseLeave );
			};
		},
		[
			getBlockListSettings,
			getBlockRootClientId,
			getBlockIndex,
			isBlockInsertionPointVisible,
			isMultiSelecting,
			showInsertionPoint,
			hideInsertionPoint,
			getSelectedBlockClientIds,
			isInBetweenInserterDisabled,
		]
	);
}
