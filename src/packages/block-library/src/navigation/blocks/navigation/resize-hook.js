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
		const { style } = ownerDocument.documentElement;
		// a custom property on the root recalculates the styles of the whole page: set it only when it changes
		if ( style.getPropertyValue( name ) !== value ) {
			style.setProperty( name, value );
		}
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

const useNavigationResize = ( navigationContainerRef, overlap, stuck ) => {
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

	// the latest values for the handler: it stays the same function, so the observer and the effects below do not
	// start again on each change ( their cleanup set the variables to 0 and the handler set them back, two style
	// recalcs of the whole page, e.g. on a device switch )
	const latest = useRef();
	latest.current = { navigationEl, overlap, updateVar };

	const handleResize = useDebounce(
		useCallback( () => {
			const {
				navigationEl: element,
				overlap: isOverlap,
				updateVar: update,
			} = latest.current;
			if ( element ) {
				// what Container height → Screen below navigation takes off the screen (the frontend navigation's twin): the
				// navigation's height when it stands above the hero, 0 when it lies over it — a sticky one's too
				update(
					'--kubio-navigation-above',
					isOverlap
						? '0px'
						: element.getBoundingClientRect().height + 'px'
				);
				// how far down the canvas the stuck navigation reaches, the frontend's `writeStuckFoot` twin: what a part
				// sticking at the top adds to its Top offset ( style-manager's position.js ), 0 when it isn't stuck
				const stuckEl = element.matches( '.h-navigation_sticky' )
					? element
					: element.querySelector( '.h-navigation_sticky' );
				update(
					'--kubio-sticky-navigation-height',
					stuckEl
						? Math.max(
								0,
								Math.round(
									( parseFloat(
										stuckEl.ownerDocument.defaultView.getComputedStyle(
											stuckEl
										).top
									) || 0 ) + stuckEl.offsetHeight
								)
						  ) + 'px'
						: '0px'
				);
				if (
					element.getAttribute( 'data-kubio' ) ===
						NamesOfBlocks.NAVIGATION &&
					stuckEl
				) {
					return;
				}

				const navHeight = element.getBoundingClientRect().height;

				update( '--kubio-navigation-height', navHeight + 'px' );
				if ( isOverlap ) {
					update( '--kubio-navigation-padding', navHeight + 'px' );
				} else {
					update( '--kubio-navigation-padding', '0px' );
				}
			} else {
				update( '--kubio-navigation-height', '0px' );
				update( '--kubio-navigation-padding', '0px' );
				update( '--kubio-navigation-above', '0px' );
				update( '--kubio-sticky-navigation-height', '0px' );
			}
		}, [] ),
		100
	);

	// observed above the hero too: `--kubio-navigation-above` follows its height ( a device switch, the styles loading )
	useLayoutEffect( () => {
		if ( ! navigationEl ) {
			return;
		}
		// eslint-disable-next-line no-undef
		const resizeObserver = new ResizeObserver( handleResize );
		resizeObserver.observe( navigationEl, {
			box: 'border-box',
		} );
		// the navigation itself too: stuck, it is fixed and out of the flow, so its wrapper keeps its size while it
		// shrinks to the sticky look ( a 0.5s transition ), and `--kubio-sticky-navigation-height` follows it
		const nav = navigationContainerRef.current;
		if ( nav && nav !== navigationEl ) {
			resizeObserver.observe( nav, { box: 'border-box' } );
		}
		return () => {
			resizeObserver.disconnect();
		};
	}, [ handleResize, navigationEl, navigationContainerRef, overlap ] );

	useLayoutEffect( () => {
		handleResize();
	}, [ handleResize, navigationEl, overlap, stuck ] );

	// back to 0 when the navigation goes away
	useLayoutEffect( () => {
		return () => {
			handleResize.cancel?.();
			latest.current.updateVar( '--kubio-navigation-height', '0px' );
			latest.current.updateVar( '--kubio-navigation-padding', '0px' );
			latest.current.updateVar( '--kubio-navigation-above', '0px' );
			latest.current.updateVar(
				'--kubio-sticky-navigation-height',
				'0px'
			);
		};
	}, [ handleResize ] );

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
