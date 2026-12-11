import { useReducedMotion, useRefEffect } from '@wordpress/compose';
// kubio: the blocks shown through a part fixed on the screen
import { isInFixedOnScreen } from '@kubio/core-hooks';

export function useScrollIntoView( { isSelected } ) {
	const prefersReducedMotion = useReducedMotion();
	return useRefEffect(
		( node ) => {
			// kubio: a block that shows on the screen through a fixed part ( the navigation in its sticky state, a block in
			// it ) is in view while its place in the page is not: scrolling to it would end the sticky state, and its
			// toolbar would edit the normal one ( 62306 )
			if ( isSelected && ! isInFixedOnScreen( node ) ) {
				const { ownerDocument } = node;
				const { defaultView } = ownerDocument;
				if ( ! defaultView.IntersectionObserver ) {
					return;
				}

				// kubio: the scroll waits for an idle moment
				let idleId = null;

				const observer = new defaultView.IntersectionObserver(
					( entries ) => {
						// Once observing starts, we always get an initial
						// entry with the intersecting state.
						if ( ! entries[ 0 ].isIntersecting ) {
							// kubio start: scroll when idle, the block centered
							idleId = defaultView.requestIdleCallback( () => {
								node.scrollIntoView( {
									behavior: prefersReducedMotion
										? 'instant'
										: 'smooth',
									block: 'center',
								} );
							} );
							// kubio end
						}
						observer.disconnect();
					}
				);
				observer.observe( node );
				return () => {
					observer.disconnect();
					// kubio start: cancel the pending scroll
					defaultView.cancelIdleCallback( idleId );
					idleId = null;
					// kubio end
				};
			}
		},
		[ isSelected ]
	);
}
