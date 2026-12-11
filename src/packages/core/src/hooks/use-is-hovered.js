import { useRefEffect } from '@wordpress/compose';

/*
 * Adds `is-hovered` class when the block is hovered and in navigation or
 * outline mode.
 */
export function useIsHovered( callback, respectPreventDefault = true ) {
	return useRefEffect(
		( node ) => {
			const listener = ( event ) => {
				if ( event.defaultPrevented && respectPreventDefault ) {
					return;
				}
				if ( callback ) {
					callback( event.type === 'mouseover', event );
				}
			};

			node.addEventListener( 'mouseout', listener );
			node.addEventListener( 'mouseover', listener );

			return () => {
				node.removeEventListener( 'mouseout', listener );
				node.removeEventListener( 'mouseover', listener );
			};
		},
		[ callback ]
	);
}
