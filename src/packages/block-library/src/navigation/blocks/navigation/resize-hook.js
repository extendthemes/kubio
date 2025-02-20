import { useOwnerDocumentContext } from '@kubio/core';
import { useOwnerDocumentChanged } from '@kubio/editor-data';
import { useDebounce, useThrottle } from '@wordpress/compose';
import {
	useCallback,
	useLayoutEffect,
	useMemo,
	useRef,
} from '@wordpress/element';
import { NamesOfBlocks } from '..';

const updateCssVar = ( ownerDocument, name, value ) => {
	window.queueMicrotask( () => {
		ownerDocument.documentElement.style.setProperty( name, value );
	} );
};

const useUpdateCssVar = () => {
	const { ownerDocument } = useOwnerDocumentContext();
	const updateVar = useCallback(
		( ...args ) => {
			if ( ! ownerDocument ) {
				return;
			}
			updateCssVar( ownerDocument, ...args );
		},
		[ ownerDocument ]
	);
	return updateVar;
};

const useNavigationResize = ( navigationContainerRef, overlap ) => {
	const updateVar = useUpdateCssVar();

	const navigationEl = useMemo( () => {
		if ( navigationContainerRef.current ) {
			return navigationContainerRef.current.closest(
				`[data-kubio="${ NamesOfBlocks.NAVIGATION }"]`
			)
				? navigationContainerRef.current.closest(
						`[data-kubio="${ NamesOfBlocks.NAVIGATION }"]`
				  )
				: navigationContainerRef.current;
		}

		return null;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ navigationContainerRef.current ] );

	const handleResize = useDebounce(
		useCallback( () => {
			if ( navigationEl ) {
				if (
					navigationEl.getAttribute( 'data-kubio' ) ===
						NamesOfBlocks.NAVIGATION &&
					navigationEl.querySelector( '.h-navigation_sticky' )
				) {
					return;
				}

				const navHeight = navigationEl.getBoundingClientRect().height;

				updateVar( '--kubio-navigation-height', navHeight + 'px' );
				if ( overlap ) {
					updateVar( '--kubio-navigation-padding', navHeight + 'px' );
				} else {
					updateVar( '--kubio-navigation-padding', '0px' );
				}
			} else {
				updateVar( '--kubio-navigation-height', '0px' );
				updateVar( '--kubio-navigation-padding', '0px' );
			}
		}, [ navigationEl, overlap, updateVar ] ),
		100
	);

	const resizeObserver = useMemo( () => {
		// eslint-disable-next-line no-undef
		return new ResizeObserver( handleResize );
	}, [ handleResize ] );

	useLayoutEffect( () => {
		if ( navigationEl ) {
			if ( overlap ) {
				resizeObserver.observe( navigationEl, {
					box: 'border-box',
				} );
			} else {
				resizeObserver.disconnect();
			}
			handleResize();
		}
		return () => {
			if ( navigationEl ) {
				resizeObserver.disconnect();
			}
			updateVar( '--kubio-navigation-height', '0px' );
			updateVar( '--kubio-navigation-padding', '0px' );
		};
	}, [ handleResize, navigationEl, overlap, resizeObserver, updateVar ] );

	return {
		handleResize,
	};
};

const useOnCanvasResize = () => {
	const { ownerDocument } = useOwnerDocumentContext();
	const updateVar = useUpdateCssVar();

	const onResizeCallback = useCallback( () => {
		if ( ! ownerDocument ) {
			return;
		}

		const canvasContainer = ownerDocument.querySelector(
			'.block-editor-writing-flow'
		);

		if ( ! canvasContainer ) {
			return;
		}

		const canvasSize = canvasContainer.getBoundingClientRect();
		updateVar( '--kubio-canvas-width', canvasContainer.clientWidth + 'px' );
		updateVar( '--kubio-canvas-top-offset', canvasSize.top + 'px' );
		updateVar( '--kubio-canvas-left-offset', canvasSize.left + 'px' );
	}, [ ownerDocument, updateVar ] );

	const onResize = useThrottle( onResizeCallback, 10 );

	// eslint-disable-next-line no-undef
	const observer = useRef( new ResizeObserver( onResize ) );

	useOwnerDocumentChanged( ( doc ) => {
		// eslint-disable-next-line no-undef
		if ( ! doc.isSameNode( top.document ) ) {
			observer.current.disconnect();
			updateVar( '--kubio-canvas-width', '100%' );
			updateVar( '--kubio-canvas-top-offset', '0px' );
			updateVar( '--kubio-canvas-left-offset', '0px' );
			return;
		}

		const canvasContainer = doc.body;
		observer.current.observe( canvasContainer, {
			box: 'border-box',
		} );
		onResizeCallback();

		return () => {
			observer.current.disconnect();
		};
	} );
};

export { updateCssVar, useNavigationResize, useOnCanvasResize };
