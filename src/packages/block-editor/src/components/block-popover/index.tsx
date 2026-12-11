import clsx from 'clsx';
// kubio: the fixed on screen attribute ( see getAnchorElement )
import { FIXED_ON_SCREEN_ATTRIBUTE } from '@kubio/core-hooks';
import type { ForwardedRef } from 'react';
import { useMergeRefs } from '@wordpress/compose';
import { Popover } from '@wordpress/components';
import {
	forwardRef,
	useMemo,
	useReducer,
	useLayoutEffect,
} from '@wordpress/element';
import { useBlockElement } from '../block-list/use-block-props/use-block-refs';
import usePopoverScroll from './use-popover-scroll';
import { rectUnion, getElementBounds } from '../../utils/dom';
import type { BlockPopoverProps, PrivateBlockPopoverProps } from './types';

const MAX_POPOVER_RECOMPUTE_COUNTER = Number.MAX_SAFE_INTEGER;

// kubio start: a block that shows a part of it fixed on the screen ( e.g. the navigation in its sticky state ): its
// popovers ( the block toolbar ) follow that part, the block's place in the page is out of view ( 62306 )
const getAnchorElement = ( element: any ) =>
	element?.querySelector( `[${ FIXED_ON_SCREEN_ATTRIBUTE }]` ) || element;
// kubio end

function BlockPopover(
	{
		clientId,
		bottomClientId,
		children,
		__unstablePopoverSlot,
		__unstableContentRef,
		shift = true,
		...props
	}: PrivateBlockPopoverProps,
	ref: ForwardedRef< HTMLDivElement >
) {
	// kubio start: the Kubio loop block's inner blocks are not in the block refs, find the node in the canvas iframe
	let selectedElement: any = useBlockElement( clientId );
	if ( ! selectedElement ) {
		const iframe = document.querySelector(
			'#kubio-iframe-holder iframe'
		) as HTMLIFrameElement | null;
		const iframeDocument = iframe?.contentDocument;
		if ( iframeDocument ) {
			selectedElement = iframeDocument.querySelector(
				`[data-block="${ clientId }"]`
			);
		}
	}
	// kubio end
	const lastSelectedElement = useBlockElement( bottomClientId ?? clientId );
	const mergedRefs = useMergeRefs( [
		ref,
		usePopoverScroll( __unstableContentRef ),
	] );

	const [
		popoverDimensionsRecomputeCounter,
		forceRecomputePopoverDimensions,
	] = useReducer(
		// Module is there to make sure that the counter doesn't overflow.
		( s: number ) => ( s + 1 ) % MAX_POPOVER_RECOMPUTE_COUNTER,
		0
	);

	// `useMovingAnimation` writes the block's `transform` on every spring tick.
	// Reacting synchronously to each mutation would race with Floating UI's own
	// autoUpdate frame loop and cause the toolbar to visibly jump. Coalescing
	// to one recompute per animation frame avoids that. The observer can't
	// simply be removed: with autoUpdate's animationFrame mode alone, the
	// toolbar trails the block by ~1 frame because the spring's rAF and
	// autoUpdate's rAF are independently scheduled.
	useLayoutEffect( () => {
		if ( ! selectedElement ) {
			return;
		}

		let rafId: number | null | undefined;
		const observer = new window.MutationObserver( () => {
			if ( rafId ) {
				return;
			}
			rafId = window.requestAnimationFrame( () => {
				rafId = null;
				forceRecomputePopoverDimensions();
			} );
		} );
		observer.observe( selectedElement, { attributes: true } );

		return () => {
			observer.disconnect();
			if ( rafId ) {
				window.cancelAnimationFrame( rafId );
			}
		};
	}, [ selectedElement ] );

	const popoverAnchor = useMemo( () => {
		if (
			// popoverDimensionsRecomputeCounter is by definition always equal or greater
			// than 0. This check is only there to satisfy the correctness of the
			// exhaustive-deps rule for the `useMemo` hook.
			popoverDimensionsRecomputeCounter < 0 ||
			! selectedElement ||
			( bottomClientId && ! lastSelectedElement )
		) {
			return undefined;
		}

		return {
			getBoundingClientRect() {
				// kubio start: measure the part fixed on the screen when the block has one
				return lastSelectedElement
					? rectUnion(
							getElementBounds(
								getAnchorElement( selectedElement )
							),
							getElementBounds(
								getAnchorElement( lastSelectedElement )
							)
						)
					: getElementBounds( getAnchorElement( selectedElement ) );
				// kubio end
			},
			contextElement: selectedElement,
		};
	}, [
		popoverDimensionsRecomputeCounter,
		selectedElement,
		bottomClientId,
		lastSelectedElement,
	] );

	if ( ! selectedElement || ( bottomClientId && ! lastSelectedElement ) ) {
		return null;
	}

	return (
		<Popover
			ref={ mergedRefs }
			animate={ false }
			focusOnMount={ false }
			anchor={ popoverAnchor }
			// Render in the old slot if needed for backward compatibility,
			// otherwise render in place (not in the default popover slot).
			__unstableSlotName={ __unstablePopoverSlot }
			inline={ ! __unstablePopoverSlot }
			// kubio: below the block by default ( the Kubio toolbar layout )
			placement="bottom-start"
			resize={ false }
			flip={ false }
			shift={ shift }
			{ ...props }
			className={ clsx( 'block-editor-block-popover', props.className ) }
			variant="unstyled"
		>
			{ children }
		</Popover>
	);
}

export const PrivateBlockPopover = forwardRef( BlockPopover );

const PublicBlockPopover = (
	{ clientId, bottomClientId, children, ...props }: BlockPopoverProps,
	ref: ForwardedRef< HTMLDivElement >
) => (
	<PrivateBlockPopover
		{ ...props }
		bottomClientId={ bottomClientId }
		clientId={ clientId }
		__unstableContentRef={ undefined }
		__unstablePopoverSlot={ undefined }
		ref={ ref }
	>
		{ children }
	</PrivateBlockPopover>
);

/**
 * @see https://github.com/WordPress/gutenberg/blob/HEAD/packages/block-editor/src/components/block-popover/README.md
 */
export default forwardRef( PublicBlockPopover );
