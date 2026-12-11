import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from '@wordpress/element';
import { each, isEmpty } from 'lodash';

import isEqual from 'react-fast-compare';

import { useThrottle } from '@wordpress/compose';

const getDimension = ( container, element, offset = 0 ) => {
	const blockContainerRect = container.getBoundingClientRect();
	const elementRect = element.getBoundingClientRect();
	return {
		left: elementRect.x - blockContainerRect.x - offset,
		top: elementRect.y - blockContainerRect.y - offset,
		width: elementRect.width + 2 * offset,
		height: elementRect.height + 2 * offset,
	};
};

const getOverlayDimensions = ( currentElement, bindElement, offset ) =>
	currentElement && bindElement
		? getDimension( currentElement, bindElement, offset )
		: {};

const useBindOverlayDimensions = ( {
	clientId,
	containerRef,
	bindToRef,
	offset = 0,
} ) => {
	const [ overlayStyle, setOverlayStyle ] = useState( {} );
	const styleEl = useRef();

	const { ownerDocument } = containerRef.current || {};

	const updateOverlayStyle = useThrottle(
		useCallback( () => {
			const style = getOverlayDimensions(
				containerRef.current,
				bindToRef.current,
				offset
			);
			if ( ! isEqual( overlayStyle, style ) ) {
				setOverlayStyle( style );
			}
		}, [ bindToRef, containerRef, offset, overlayStyle ] ),
		1000
	);

	// the style element is made on the first overlay ( a hover ), not on mount: a style element added to the head
	// recalculates the styles of the whole page, e.g. for every link block that gets its document on a device switch
	useLayoutEffect( () => {
		return () => {
			styleEl.current?.remove?.();
			styleEl.current = null;
		};
	}, [] );

	useLayoutEffect( () => {
		if ( containerRef?.current && bindToRef?.current ) {
			const node = containerRef?.current;

			if ( ! node ) {
				return;
			}

			node.addEventListener( 'mouseover', updateOverlayStyle );

			return () => {
				node.removeEventListener( 'mouseover', updateOverlayStyle );
			};
		}
	}, [ bindToRef, containerRef, updateOverlayStyle ] );

	useEffect( () => {
		let styleText = '';

		if ( ! ownerDocument || isEmpty( overlayStyle ) ) {
			return;
		}

		if ( styleEl.current?.ownerDocument !== ownerDocument ) {
			styleEl.current?.remove?.();
			styleEl.current = ownerDocument.createElement( 'style' );
			ownerDocument.head.appendChild( styleEl.current );
		}

		each( overlayStyle, ( value, key ) => {
			styleText += `${ key }:${ value }px; !important`;
		} );

		styleEl.current.textContent = `#block-${ clientId }:after{ ${ styleText } }`;
	}, [ clientId, overlayStyle, ownerDocument ] );
};

export { useBindOverlayDimensions };
