import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from '@wordpress/element';
import { each, isEmpty } from 'lodash';

import isEqual from 'react-fast-compare';

import { useDebounce, useThrottle } from '@wordpress/compose';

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
		}, [ overlayStyle ] ),
		1000
	);

	useLayoutEffect( () => {
		if ( ownerDocument ) {
			styleEl.current = ownerDocument.createElement( 'style' );
			ownerDocument.head.appendChild( styleEl.current );
			return () => {
				styleEl.current.remove?.();
			};
		}
	}, [ ownerDocument ] );

	useLayoutEffect( () => {
		if ( containerRef?.current && bindToRef?.current ) {
			containerRef?.current?.addEventListener(
				'mouseover',
				updateOverlayStyle
			);

			return () => {
				containerRef?.current?.removeEventListener(
					'mouseover',
					updateOverlayStyle
				);
			};
		}
	}, [] );

	useEffect( () => {
		let styleText = '';

		if ( ! styleEl.current ) {
			return;
		}
		if ( ! isEmpty( overlayStyle ) ) {
			each( overlayStyle, ( value, key ) => {
				styleText += `${ key }:${ value }px; !important`;
			} );

			styleEl.current.textContent = `#block-${ clientId }:after{ ${ styleText } }`;
		}
	}, [ overlayStyle ] );
};

export { useBindOverlayDimensions };
