import type { CSSProperties, ForwardedRef, ReactNode } from 'react';
import { useEffect, useState, useMemo, forwardRef } from '@wordpress/element';
import { useBlockElement } from '../block-list/use-block-props/use-block-refs';
import { PrivateBlockPopover } from '.';
import type { BlockPopoverCoverProps } from './types';

function BlockPopoverCover(
	{
		clientId,
		bottomClientId,
		children,
		shift = false,
		additionalStyles,
		...props
	}: BlockPopoverCoverProps,
	ref: ForwardedRef< HTMLDivElement >
) {
	bottomClientId ??= clientId;

	// Block wrappers are HTML elements.
	const selectedElement = useBlockElement( clientId ) as HTMLElement | null;

	return (
		<PrivateBlockPopover
			ref={ ref }
			clientId={ clientId }
			bottomClientId={ bottomClientId }
			shift={ shift }
			{ ...props }
		>
			{ selectedElement && clientId === bottomClientId ? (
				<CoverContainer
					selectedElement={ selectedElement }
					additionalStyles={ additionalStyles }
				>
					{ children }
				</CoverContainer>
			) : (
				children
			) }
		</PrivateBlockPopover>
	);
}

function CoverContainer( {
	selectedElement,
	additionalStyles = {},
	children,
}: {
	selectedElement: HTMLElement;
	additionalStyles?: CSSProperties;
	children?: ReactNode;
} ) {
	// kubio start: the size on screen. The popover renders outside the canvas iframe, and the Kubio editor scales the
	// iframe down ( a desktop canvas wider than the room, `--kubio-canvas-scale` ), so the layout size ( offsetWidth )
	// overshot the block: the empty block's + sat past its end
	const [ width, setWidth ] = useState(
		() => selectedElement.offsetWidth * getFrameScale( selectedElement )
	);
	const [ height, setHeight ] = useState(
		() => selectedElement.offsetHeight * getFrameScale( selectedElement )
	);

	useEffect( () => {
		const update = () => {
			const scale = getFrameScale( selectedElement );
			setWidth( selectedElement.offsetWidth * scale );
			setHeight( selectedElement.offsetHeight * scale );
		};
		const observer = new window.ResizeObserver( update );
		observer.observe( selectedElement, { box: 'border-box' } );
		// the scale changes with the room for the canvas, not with the block
		window.addEventListener( 'resize', update );
		update();
		return () => {
			observer.disconnect();
			window.removeEventListener( 'resize', update );
		};
	}, [ selectedElement ] );
	// kubio end

	const style = useMemo< CSSProperties >( () => {
		return {
			position: 'absolute',
			width,
			height,
			...additionalStyles,
		};
	}, [ width, height, additionalStyles ] );

	return <div style={ style }>{ children }</div>;
}

// kubio start: the scale of the iframe the element is in, from its size on screen against its layout size ( 1
// outside an iframe )
function getFrameScale( element: HTMLElement ): number {
	const frame = element.ownerDocument.defaultView?.frameElement as
		| HTMLElement
		| null
		| undefined;
	if ( ! frame || ! frame.offsetWidth ) {
		return 1;
	}
	return frame.getBoundingClientRect().width / frame.offsetWidth || 1;
}
// kubio end

export default forwardRef( BlockPopoverCover );
