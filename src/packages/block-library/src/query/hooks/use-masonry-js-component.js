import {
	useDeepMemo,
	useFrontEndComponent,
	useJSComponentProps,
} from '@kubio/core';
import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
} from '@wordpress/element';
import NamesOfBlocks from '../../blocks-list';

const useMasonryJSComponent = (
	blockProps,
	{
		targetSelector,
		isLoading = false,
		forceDisable = false,
		refreshDeps = [],
		loopRef,
	} = {}
) => {
	const isMasonryEnabled = blockProps?.attributes?.masonry || false;

	const masonryIsActive = isMasonryEnabled && ! forceDisable && ! isLoading;
	const jsComponentProps = useJSComponentProps( 'masonry', {
		enabled: masonryIsActive,
		targetSelector,
	} );

	const ref = useRef();

	const { getFrontendComponentFunction } = useFrontEndComponent( {
		clientId: blockProps.clientId,
		ref,
		componentName: 'masonry',
	} );

	const stopMasonry = getFrontendComponentFunction( 'stop', 300 );
	const startMasonry = getFrontendComponentFunction( 'start', 300 );

	const updateMasonryScript = useCallback( () => {
		if ( masonryIsActive ) {
			startMasonry();
			masonryScriptStarted.current = true;
		} else if ( masonryScriptStarted.current ) {
			stopMasonry();
			masonryScriptStarted.current = false;
		}
	}, [ masonryIsActive, startMasonry, stopMasonry ] );

	const observerRef = useRef();

	const disableObserver = forceDisable || isLoading || ! isMasonryEnabled;
	const observerTimeoutRef = useRef();

	useLayoutEffect( () => {
		if ( disableObserver ) {
			return () => {
				observerRef?.current?.disconnect();
			};
		}

		//when the masonry dependencies change we need to create the mutationObserver object because it uses a callback
		//that contains those dependencies
		const newObserver = new MutationObserver( function ( mutations ) {
			let loopItemsMutationsDetected = false;
			mutations.forEach( function ( mutation ) {
				if ( loopItemsMutationsDetected ) {
					return;
				}
				const addedNodes = mutation.addedNodes;
				addedNodes.forEach( ( node ) => {
					if ( loopItemsMutationsDetected ) {
						return;
					}
					//check if the template items content has changed
					if (
						node?.classList?.contains( 'block-editor-inserter' )
					) {
						loopItemsMutationsDetected = true;
					}
					//check if the loop items elements changed
					if (
						typeof node?.getAttribute === 'function' &&
						node?.getAttribute( 'data-kubio' ) ===
							NamesOfBlocks.LOOP_ITEM
					) {
						loopItemsMutationsDetected = true;
					}
				} );
			} );

			if ( loopItemsMutationsDetected ) {
				observerTimeoutRef.current = setTimeout( () => {
					updateMasonryScript();
				}, 0 );
			}
		} );

		observerRef.current?.disconnect();
		observerRef.current = newObserver;

		// pass in the target node, as well as the observer options
		newObserver?.observe( loopRef.current, {
			subtree: true,
			childList: true,
		} );

		return () => {
			try {
				observerRef?.current?.disconnect();
			} catch ( e ) {}
		};
	}, [ updateMasonryScript, disableObserver ] );

	const masonryScriptStarted = useRef( false );

	const memoizedDependencies = useDeepMemo( () => {
		return refreshDeps;
	}, [ refreshDeps ] );

	useLayoutEffect( () => {
		const timeout1 = setTimeout( () => {
			updateMasonryScript();
		}, 100 );
		const timeout2 = setTimeout( () => {
			updateMasonryScript();
		}, 2000 );

		return () => {
			clearTimeout( timeout1 );
			clearTimeout( timeout2 );
		};
	}, [ updateMasonryScript, masonryIsActive, memoizedDependencies ] );

	useEffect( () => {
		return () => {
			clearTimeout( observerTimeoutRef.current );
		};
	}, [] );

	return {
		jsComponentProps: {
			...jsComponentProps,
			ref,
		},
		isEnabled: isMasonryEnabled && ! forceDisable,
	};
};

export { useMasonryJSComponent };
