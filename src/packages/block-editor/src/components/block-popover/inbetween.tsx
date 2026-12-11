// kubio: Kubio's in-between popover ( the insertion point line ): its own size and anchor ( computeStyle,
// computeAnchor ), the kubioInsertionEdge, the canvas scale; no group operation
import clsx from 'clsx';
import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { Popover } from '@wordpress/components';
import { isRTL } from '@wordpress/i18n';
// kubio start: the canvas scale, the isBlockVisible check
import { getFrameScale } from '@kubio/utils';
import { isFunction } from 'lodash';
// kubio end
import { store as blockEditorStore } from '../../store';
import { useBlockElement } from '../block-list/use-block-props/use-block-refs';
import usePopoverScroll from './use-popover-scroll';

// kubio start: the popover size and anchor, the insertion edge
const computeStyle = ( {
	previousElement,
	nextElement,
	isVertical,
	isVisible,
}: any ) => {
	if ( ( ! previousElement && ! nextElement ) || ! isVisible ) {
		return {};
	}

	if ( ! ( previousElement || nextElement ) ) {
		return {
			width: 0,
			height: 0,
		};
	}

	const previousRect = previousElement
		? previousElement.getBoundingClientRect()
		: null;
	const nextRect = nextElement ? nextElement.getBoundingClientRect() : null;
	// kubio: the sizes are measured in the canvas iframe, the popover is in the page ( the canvas can be scaled down )
	const scale = getFrameScale( previousElement || nextElement );

	if ( isVertical ) {
		const blockList = ( previousElement || nextElement )
			.closest( '.block-editor-block-list__layout' )
			.getBoundingClientRect();

		return {
			width: blockList.width * scale,
			height:
				nextRect && previousRect
					? ( nextRect.top - previousRect.bottom ) * scale
					: 0,
		};
	}

	let width = 0;
	if ( previousRect && nextRect ) {
		width = isRTL()
			? previousRect.left - nextRect.right
			: nextRect.left - previousRect.right;
	}

	return {
		width: width * scale,
		height:
			( previousRect ? previousRect.height : nextRect.height ) * scale,
	};
};

const computeAnchor = ( {
	previousElement,
	nextElement,
	isVertical,
	kubioInsertionEdge,
	isVisible,
}: any ) => {
	if (
		( ! kubioInsertionEdge && ! previousElement && ! nextElement ) ||
		! isVisible
	) {
		return undefined;
	}

	const contextElement = previousElement || nextElement;

	return {
		contextElement,
		getBoundingClientRect() {
			if ( ! ( previousElement || nextElement ) ) {
				return new window.DOMRect( 0, 0, 0, 0 );
			}

			let previousRect = previousElement
				? previousElement.getBoundingClientRect()
				: null;
			const nextRect = nextElement
				? nextElement.getBoundingClientRect()
				: null;

			if ( kubioInsertionEdge === 'top' ) {
				previousRect = null;
			}

			if ( kubioInsertionEdge === 'bottom' ) {
				previousRect = nextRect;
			}

			const blockListRect = ( previousElement || nextElement )
				.closest( '.block-editor-block-list__layout' )
				?.getBoundingClientRect?.();

			let left =
				( previousRect ? previousRect?.right : nextRect?.right ) || 0;

			if ( blockListRect ) {
				left = blockListRect?.left;
			}

			if ( isVertical ) {
				if ( isRTL() ) {
					const top = previousRect
						? previousRect?.bottom
						: nextRect?.top;

					const height = 0;
					const width = 0;

					return new window.DOMRect( left, top, width, height );
				}

				const height = 0;
				const width = 0;
				const top = previousRect
					? previousRect?.bottom || 0
					: nextRect?.top || 0;
				return new window.DOMRect( left, top, width, height );
			}

			if ( isRTL() ) {
				const top =
					( previousRect ? previousRect?.top : nextRect?.top ) || 0;
				left =
					( previousRect ? previousRect?.left : nextRect?.right ) ||
					0;
				const height = 0;
				const width = 0;
				return new window.DOMRect( left, top, width, height );
			}

			const top =
				( previousRect ? previousRect?.top : nextRect?.top ) || 0;
			left = ( previousRect ? previousRect?.right : nextRect?.left ) || 0;
			const height = 0;
			const width = 0;
			return new window.DOMRect( left, top, width, height );
		},
	};
};

// kubio end

function BlockPopoverInbetween( {
	previousClientId,
	nextClientId,
	children,
	__unstablePopoverSlot,
	__unstableContentRef,
	// kubio: the insertion edge ( top / bottom of a section ), no operation / nearestSide
	kubioInsertionEdge,
	...props
}: any ) {
	const { orientation, rootClientId, isVisible } = useSelect(
		( select ) => {
			const {
				getBlockListSettings,
				getBlockRootClientId,
				isBlockVisible,
			} = select( blockEditorStore );

			const _rootClientId = getBlockRootClientId(
				previousClientId ?? nextClientId
			);
			return {
				orientation:
					getBlockListSettings( _rootClientId )?.orientation ||
					'vertical',
				rootClientId: _rootClientId,
				// kubio: isBlockVisible checked before the call
				isVisible: ! isFunction( isBlockVisible )
					? true
					: isBlockVisible( previousClientId ) &&
					  isBlockVisible( nextClientId ),
			};
		},
		[ previousClientId, nextClientId ]
	);
	const previousElement = useBlockElement( previousClientId );
	const nextElement = useBlockElement( nextClientId );
	const isVertical = orientation === 'vertical';

	// kubio: the style and anchor from computeStyle / computeAnchor ( no recompute counter, no mutation observers )
	const { style, anchor } = useMemo( () => {
		return {
			style: computeStyle( {
				previousElement,
				nextElement,
				isVertical,
				isVisible,
			} ),
			anchor: computeAnchor( {
				previousElement,
				nextElement,
				isVertical,
				kubioInsertionEdge,
				isVisible,
			} ),
		};
	}, [
		isVertical,
		isVisible,
		kubioInsertionEdge,
		nextElement,
		previousElement,
	] );

	const popoverScrollRef = usePopoverScroll( __unstableContentRef );

	// If there's either a previous or a next element, show the inbetween popover.
	// Note that drag and drop uses the inbetween popover to show the drop indicator
	// before the first block and after the last block.
	if ( ( ! previousElement && ! nextElement ) || ! isVisible ) {
		return null;
	}

	/* eslint-disable jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */
	// While ideally it would be enough to capture the
	// bubbling focus event from the Inserter, due to the
	// characteristics of click focusing of `button`s in
	// Firefox and Safari, it is not reliable.
	//
	// See: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button#Clicking_and_focus
	return (
		<Popover
			ref={ popoverScrollRef }
			animate={ false }
			anchor={ anchor }
			focusOnMount={ false }
			// Render in the old slot if needed for backward compatibility,
			// otherwise render in place (not in the default popover slot).
			// kubio: the default slot when there is no popover slot ( not inline )
			__unstableSlotName={ __unstablePopoverSlot || null }
			// Forces a remount of the popover when its position changes
			// This makes sure the popover doesn't animate from its previous position.
			key={ nextClientId + '--' + rootClientId }
			{ ...props }
			className={ clsx(
				'block-editor-block-popover',
				'block-editor-block-popover__inbetween',
				// kubio: the insertion edge class
				kubioInsertionEdge
					? `kubio-editor-block-popover__inbetween-${ kubioInsertionEdge }`
					: '',
				props.className
			) }
			resize={ false }
			flip={ false }
			// kubio: placed at the anchor's corner ( the anchor is the line start )
			placement="bottom-start"
			variant="unstyled"
		>
			{ /* kubio: the container sized by computeStyle */ }
			<div
				className="block-editor-block-popover__inbetween-container"
				style={ style }
			>
				{ children }
			</div>
		</Popover>
	);
	/* eslint-enable jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */
}

export default BlockPopoverInbetween;
