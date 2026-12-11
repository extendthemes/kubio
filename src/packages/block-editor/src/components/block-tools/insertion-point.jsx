import clsx from 'clsx';
import { useSelect, useDispatch } from '@wordpress/data';
import {
	createContext,
	useContext,
	useEffect,
	useMemo,
	useRef,
} from '@wordpress/element';
import { __unstableMotion as motion } from '@wordpress/components';
import { useReducedMotion } from '@wordpress/compose';
import { store as blockEditorStore } from '../../store';
import BlockPopoverInbetween from '../block-popover/inbetween';
import Inserter from '../inserter';

export const InsertionPointOpenRef = createContext();
InsertionPointOpenRef.displayName = 'InsertionPointOpenRefContext';

// kubio start: Kubio's insertion point ( the kubioInsertionEdge, no inserter next to sections / navigation, no
// zoom out / group / replace operations: Kubio's drop zone produces only inserts )
function InsertionPointPopover( {
	__unstablePopoverSlot,
	__unstableContentRef,
} ) {
	const { selectBlock, hideInsertionPoint } = useDispatch( blockEditorStore );
	const openRef = useContext( InsertionPointOpenRef );
	const ref = useRef();
	const {
		orientation,
		previousClientId,
		nextClientId,
		rootClientId,
		isInserterShown,
		kubioInsertionEdge,
	} = useSelect( ( select ) => {
		const {
			getBlockOrder,
			getBlockListSettings,
			getBlockInsertionPoint,
			isBlockBeingDragged,
			getPreviousBlockClientId,
			getNextBlockClientId,
			getBlock,
		} = select( blockEditorStore );
		const insertionPoint = getBlockInsertionPoint();
		const order = getBlockOrder( insertionPoint.rootClientId );

		if ( ! order.length ) {
			return {};
		}

		let _previousClientId = order[ insertionPoint.index - 1 ];
		let _nextClientId = order[ insertionPoint.index ];

		while ( isBlockBeingDragged( _previousClientId ) ) {
			_previousClientId = getPreviousBlockClientId( _previousClientId );
		}

		while ( isBlockBeingDragged( _nextClientId ) ) {
			_nextClientId = getNextBlockClientId( _nextClientId );
		}

		const previousBlock = getBlock( _previousClientId );
		const nextBlock = getBlock( _nextClientId );
		const disabledBlocksWithInserter = [
			'kubio/section',
			'kubio/navigation',
		];
		const hide =
			disabledBlocksWithInserter.includes( previousBlock?.name ) ||
			disabledBlocksWithInserter.includes( nextBlock?.name );
		return {
			previousClientId: _previousClientId,
			nextClientId: _nextClientId,
			orientation:
				getBlockListSettings( insertionPoint.rootClientId )
					?.orientation || 'vertical',
			rootClientId: insertionPoint.rootClientId,
			isInserterShown: insertionPoint?.__unstableWithInserter,
			kubioInsertionEdge: insertionPoint?.kubioInsertionEdge,
			hideDefaultInsertionPoint: hide,
		};
	}, [] );

	// the animation of core: the line grows from its center and fades in ( transforms, a tween ), after the plus
	// button; it animated the size and the position with a spring ( the layout moved on every frame, a bounce ), the
	// line and the button at once ( user: off on show / hide )
	const disableMotion = useReducedMotion();
	const lineVariants = {
		// Initial position starts from the center and invisible.
		start: {
			opacity: 0,
			scale: 0,
		},
		// The line expands to fill the container. If the inserter is visible it
		// is delayed so it appears orchestrated.
		rest: {
			opacity: 1,
			scale: 1,
			transition: { delay: isInserterShown ? 0.5 : 0, type: 'tween' },
		},
		hover: {
			opacity: 1,
			scale: 1,
			transition: { delay: 0.5, type: 'tween' },
		},
	};
	const inserterVariants = {
		start: {
			scale: disableMotion ? 1 : 0,
		},
		rest: {
			scale: 1,
			transition: { delay: 0.4, type: 'tween' },
		},
	};

	function onClick( event ) {
		if ( event.target === ref.current && nextClientId ) {
			selectBlock( nextClientId, -1 );
		}
	}

	function onFocus( event ) {
		// Only handle click on the wrapper specifically, and not an event
		// bubbled from the inserter itself.
		if ( event.target !== ref.current ) {
			openRef.current = true;
		}
	}

	function maybeHideInserterPoint( event ) {
		// Only hide the inserter if it's triggered on the wrapper,
		// and the inserter is not open.
		if ( event.target === ref.current && ! openRef.current ) {
			hideInsertionPoint();
		}
	}

	const kubioInsertPosition = useMemo( () => {
		switch ( kubioInsertionEdge ) {
			case 'top':
				return 'begin';
			case 'bottom':
				return 'end';
		}

		return kubioInsertionEdge;
	}, [ kubioInsertionEdge ] );

	useEffect( () => {
		if ( ! isInserterShown ) {
			openRef.current = false;
		}
	}, [ isInserterShown, openRef ] );

	const className = clsx(
		'block-editor-block-list__insertion-point',
		'is-' + orientation
	);

	return (
		<BlockPopoverInbetween
			previousClientId={ previousClientId }
			nextClientId={ nextClientId }
			__unstablePopoverSlot={ __unstablePopoverSlot }
			__unstableContentRef={ __unstableContentRef }
			kubioInsertionEdge={ kubioInsertionEdge }
		>
			<motion.div
				layout={ ! disableMotion }
				initial={ disableMotion ? 'rest' : 'start' }
				animate="rest"
				whileHover="hover"
				whileTap="pressed"
				exit="start"
				ref={ ref }
				tabIndex={ -1 }
				onClick={ onClick }
				onFocus={ onFocus }
				className={ clsx( className, {
					'is-with-inserter': isInserterShown,
				} ) }
				onHoverEnd={ maybeHideInserterPoint }
			>
				<motion.div
					variants={ lineVariants }
					className="block-editor-block-list__insertion-point-indicator"
					data-testid="block-list-insertion-point-indicator"
				/>

				{ isInserterShown && (
					<motion.div
						variants={ inserterVariants }
						className={ clsx(
							'block-editor-block-list__insertion-point-inserter'
						) }
					>
						<Inserter
							position="bottom center"
							clientId={ nextClientId }
							rootClientId={ rootClientId }
							kubioInsertPosition={ kubioInsertPosition }
							__experimentalIsQuick
							onToggle={ ( isOpen ) => {
								openRef.current = isOpen;
							} }
							onSelectOrClose={ () => {
								openRef.current = false;
								hideInsertionPoint();
							} }
							onClickBrowseAll={ () => {
								openRef.current = false;
								hideInsertionPoint();
							} }
						/>
					</motion.div>
				) }
			</motion.div>
		</BlockPopoverInbetween>
	);
}

// kubio end

// kubio: the insertion point only renders the in-between popover ( no BlockDropZonePopover for the replace operation )
export default function InsertionPoint( props ) {
	const { isVisible, isBlockListEmpty } = useSelect( ( select ) => {
		const {
			getBlockInsertionPoint,
			isBlockInsertionPointVisible,
			getBlockCount,
		} = select( blockEditorStore );
		const blockInsertionPoint = getBlockInsertionPoint();

		return {
			insertionPoint: blockInsertionPoint,
			isVisible: isBlockInsertionPointVisible(),
			isBlockListEmpty:
				getBlockCount( blockInsertionPoint?.rootClientId ) === 0,
		};
	}, [] );

	if (
		! isVisible ||
		// Don't render the insertion point if the block list is empty.
		// The insertion point will be represented by the appender instead.
		isBlockListEmpty
	) {
		return null;
	}

	return isVisible && <InsertionPointPopover { ...props } />;
}
