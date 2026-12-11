import { RecursionProvider, useHasRecursion } from '@wordpress/block-editor';

import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useRef } from '@wordpress/element';

const useNoRecursiveRenders = ( uniqueId ) => {
	const hasAlreadyRendered = useHasRecursion( uniqueId );
	const provider = useRef();

	if ( ! provider.current ) {
		provider.current = compose(
			createHigherOrderComponent(
				( WrappedComponent ) => ( props ) => {
					return (
						<WrappedComponent { ...props } uniqueId={ uniqueId } />
					);
				},
				'withKubioRecursionProvider'
			)
		)( RecursionProvider );
	}

	return [ hasAlreadyRendered, provider.current ];
};

export { useNoRecursiveRenders };
