import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { useDebounce } from '@kubio/core';

const useMasonry = ( { containerRef } ) => {
	const rowsHeightByIndexRef = useRef( {} );
	const itemBottomByIndexRef = useRef( {} );
	const currentIndexRef = useRef( 0 );
	const loadedMasonryAttributeName = 'data-masonry-loaded';
	const elementsNrThatNeedToFinishTransition = useRef( 0 );
	const callRestartMasonryAfterTransitionFinished = useRef( false );
	const [ shouldRestartMasonry, setShouldRestartMasonry ] = useState( false );
	const restartInProgress = useRef( false );

	const onUpdateTransitionCount = useCallback( ( e ) => {
		if ( e.propertyName !== 'top' ) {
			return;
		}

		const target = e.target;
		if ( elementsNrThatNeedToFinishTransition.current > 0 ) {
			elementsNrThatNeedToFinishTransition.current--;
		}

		target.removeEventListener( 'transitionend', onUpdateTransitionCount );
		if (
			elementsNrThatNeedToFinishTransition.current === 0 &&
			callRestartMasonryAfterTransitionFinished.current
		) {
			setShouldRestartMasonry( true );
		}
	}, [] );

	const onRestartMasonry = useCallback( () => {
		//to not run restart masonry if the last transition not finished. We wait for all the transitions to finish after that we call the masonry
		if (
			elementsNrThatNeedToFinishTransition.current !== 0 ||
			restartInProgress.current
		) {
			callRestartMasonryAfterTransitionFinished.current = true;
			restartInProgress.current = false;
			return;
		}
		restartInProgress.current = true;
		const containerNode = containerRef.current.children[ 0 ];
		const itemBottomByIndex = itemBottomByIndexRef.current;
		const rowsHeightByIndex = rowsHeightByIndexRef.current;
		const currentIndex = currentIndexRef.current;

		const items = Array.from( containerNode.children ).filter(
			( node ) =>
				! node.hasAttribute( loadedMasonryAttributeName ) &&
				node
					.querySelector( 'img,[data-custom-section-preview]' )
					.hasAttribute( 'data-is-loaded' )
		);
		const nodeWithGridSize = containerRef.current;
		const currentContainerHeight = containerNode.offsetHeight;
		containerNode.style.paddingTop = `${ currentContainerHeight }px`;
		const containerWidth = containerNode.clientWidth;

		const { getComputedStyle } = nodeWithGridSize.ownerDocument.defaultView;
		const itemsPerRow = parseInt(
			getComputedStyle( nodeWithGridSize ).getPropertyValue(
				'--number-columns'
			)
		);
		const columnWidth = containerWidth / itemsPerRow;
		items.forEach( ( item, localIndex ) => {
			const index = currentIndex + localIndex;
			const rowIndex = Math.floor( index / itemsPerRow );
			if ( rowsHeightByIndex[ rowIndex ] === undefined ) {
				rowsHeightByIndex[ rowIndex ] = 0;
			}
			const previousRowBottom =
				rowIndex !== 0 ? rowsHeightByIndex[ rowIndex - 1 ] : 0;
			const nodeBottom = item.offsetHeight + previousRowBottom;
			if ( nodeBottom > rowsHeightByIndex[ rowIndex ] ) {
				rowsHeightByIndex[ rowIndex ] = nodeBottom;
			}

			if ( index >= itemsPerRow ) {
				const top = rowsHeightByIndex[ rowIndex - 1 ];
				item.style.top = `${ top }px`;
			} else {
				item.style.top = 0;
			}

			const columnIndex = index % itemsPerRow;
			const left = columnIndex * columnWidth;
			item.style.left = `${ left }px`;
			item.style.width = `${ columnWidth }px`;
			item.style.position = 'absolute';
			item.setAttribute( loadedMasonryAttributeName, true );
		} );

		items.forEach( ( item, localIndex ) => {
			const index = currentIndex + localIndex;
			const innerNode = item.querySelector(
				'.kubio-predefined-layouts__screenshot-preview__parent'
			);
			let newTop;
			if ( index >= itemsPerRow ) {
				const itemAboveIndex = index - itemsPerRow;
				const top = itemBottomByIndex[ itemAboveIndex ];
				newTop = `${ top }px`;
				itemBottomByIndex[ index ] = top + innerNode.offsetHeight + 30;
			} else {
				itemBottomByIndex[ index ] = innerNode.offsetHeight + 30;

				//we add 0.1px so we have a transition
				newTop = '0.1px';
			}

			//if no transition will be done for top we update the counter
			if ( item.style.top !== newTop ) {
				elementsNrThatNeedToFinishTransition.current++;
				item.addEventListener(
					'transitionend',
					onUpdateTransitionCount
				);
			}
			item.style.top = newTop;
		} );
		let lowestBottom = 0;
		for ( let i = 0; i < itemsPerRow; i++ ) {
			const index = items.length - 1 - i;
			const node = items[ index ];
			if ( ! node ) {
				continue;
			}
			const nodeBottom = node.offsetHeight + parseFloat( node.style.top );
			if ( lowestBottom < nodeBottom ) {
				lowestBottom = nodeBottom;
			}
		}
		currentIndexRef.current += items.length;
		containerNode.style.paddingTop = `${ lowestBottom }px`;

		restartInProgress.current = false;
	}, [ containerRef, onUpdateTransitionCount ] );

	useEffect( () => {
		if ( shouldRestartMasonry ) {
			setShouldRestartMasonry( false );
			onRestartMasonry();
		}
	}, [ shouldRestartMasonry ] );

	const onResizeListener = useCallback( () => {
		rowsHeightByIndexRef.current = {};
		itemBottomByIndexRef.current = {};
		currentIndexRef.current = 0;
		const containerNode = containerRef.current.children[ 0 ];
		containerNode.style.paddingTop = '0';
		Array.from( containerNode.children ).forEach( ( node ) => {
			if ( node.hasAttribute( loadedMasonryAttributeName ) ) {
				node.removeAttribute( loadedMasonryAttributeName );
			}
			node.style.left = '';
			node.style.top = '';
			node.style.width = '';
			node.style.position = '';
		} );
		onRestartMasonry();
	}, [ containerRef, onRestartMasonry ] );

	const onResizeListenerDebounce = useDebounce( onResizeListener, 50 );

	useEffect( () => {
		window.addEventListener( 'resize', onResizeListenerDebounce );

		return () => {
			window.removeEventListener( 'resize', onResizeListenerDebounce );
		};
	}, [ onResizeListenerDebounce ] );

	return {
		onRestartMasonry,
	};
};

export { useMasonry };
