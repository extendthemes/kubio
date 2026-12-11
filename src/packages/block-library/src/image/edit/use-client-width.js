/**
 * WordPress dependencies
 */
import { useDebounce } from '@wordpress/compose';
import { useCallback, useLayoutEffect, useState } from '@wordpress/element';

export default function useClientWidth( ref ) {
	const [ clientWidth, setClientWidth ] = useState();
	const [ width, setWidth ] = useState();

	// the resize observer passes the width it read ( the layout is up to date in its callback ): read later, in the
	// debounced call, it forced a layout for every image after a resize ( e.g. the editor device switch ); a direct
	// call reads it then
	const calculateClientWidth = useDebounce(
		useCallback( ( nextWidth ) => {
			const measured = nextWidth ?? ref.current?.clientWidth;
			if ( measured !== undefined ) {
				setClientWidth( measured );
			}
		}, [] ),
		100
	);

	useLayoutEffect( () => {
		if ( ! ref.current ) {
			return;
		}

		const resizeObserver = new ResizeObserver( () => {
			if ( ! ref.current ) {
				resizeObserver.disconnect();
				return;
			}
			calculateClientWidth( ref.current.clientWidth );
		} );
		resizeObserver.observe( ref.current );

		return () => {
			resizeObserver.disconnect();
		};
	}, [] );

	/**
	 * update state in layout effect after the dom was rendered
	 */
	useLayoutEffect( () => {
		setWidth( clientWidth );
	}, [ clientWidth ] );

	return { clientWidth: width, calculateClientWidth };
}
