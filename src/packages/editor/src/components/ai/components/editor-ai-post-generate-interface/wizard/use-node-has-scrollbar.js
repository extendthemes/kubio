import { useEffect, useState } from '@wordpress/element';
import { getNodeHasScrollbar, nodeHasScrollbarClass } from './utils';

//This adds scrollbar height class. Also adds for the first render without the need for height change
const useNodeHasScrollbar = ( { ref } ) => {
	useEffect( () => {
		if ( ! ref.current ) {
			return;
		}
		//This also adds the class for the first render
		const resizeObserver = new ResizeObserver( ( entries ) => {
			for ( const entry of entries ) {
				ref.current?.classList?.toggle?.(
					nodeHasScrollbarClass,
					getNodeHasScrollbar( ref.current )
				);
			}
		} );

		resizeObserver.observe( ref.current );

		return () => {
			resizeObserver.disconnect();
		};
	}, [ ref.current ] );
};

export { useNodeHasScrollbar };
