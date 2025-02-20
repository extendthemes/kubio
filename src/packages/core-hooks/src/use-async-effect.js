import { useCallback, useEffect, useRef } from '@wordpress/element';
import { isFunction } from 'lodash';

const useEffectAsync = ( asyncCallback, deps = [] ) => {
	const asyncCallbackRef = useRef( asyncCallback );
	asyncCallbackRef.current = asyncCallback;

	const effect = useCallback(
		( ...args ) => asyncCallbackRef.current( ...args ),
		[]
	);

	useEffect( () => {
		let mounted = true;
		const isMounted = () => mounted;
		const onUnmount = effect( isMounted );

		return () => {
			if ( isFunction( onUnmount ) ) {
				onUnmount();
			}
			mounted = false;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ effect, ...deps ] );
};

export { useEffectAsync };
