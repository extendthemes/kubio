import Grid from 'react-virtualized/dist/es/Grid';
import {
	memo,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import _ from 'lodash';
import { useDebounce, useEffectDeep } from '@kubio/core';

const VirtualGrid = memo( ( props ) => {
	const [ isMounted, setIsMounted ] = useState( false );
	// eslint-disable-next-line no-restricted-syntax -- a random key that forces the grid to remount, not an id
	const [ gridKey, setGridKey ] = useState( Math.random() );
	useEffect( () => {
		setIsMounted( true );
	}, [] );

	useEffectDeep( () => {
		setGridKey( Math.random );
	}, [ props.list ] );

	return (
		<div className="kubio-predefined-layouts__virtual-grid">
			{ isMounted && <VirtualGridInner key={ gridKey } { ...props } /> }
		</div>
	);
} );

const VirtualGridInner = memo( ( { list, onSelect, ListItemComponent } ) => {
	const containerRef = useRef();

	// eslint-disable-next-line no-restricted-syntax -- a random key that forces the grid to remount, not an id
	const [ gridKey, setGridKey ] = useState( Math.random() );
	const [ elementsPerRow, setElementsPerRow ] = useState(
		getNrOfElementsByMedia()
	);

	const gridList = useMemo( () => {
		const nrOfColumns = elementsPerRow;
		let columnIndex = 0;
		let rowIndex = 0;
		const grid = [];
		list.forEach( ( item ) => {
			if ( columnIndex === 0 ) {
				grid[ rowIndex ] = [];
			}
			grid[ rowIndex ][ columnIndex ] = item;
			if ( columnIndex === nrOfColumns - 1 ) {
				columnIndex = 0;
				rowIndex++;
			} else {
				columnIndex++;
			}
		} );
		return grid;
	}, [ list, elementsPerRow, gridKey ] );

	const cellRenderer = useCallback(
		( { columnIndex, key, rowIndex, style } ) => {
			const item = gridList[ rowIndex ][ columnIndex ];
			if ( ! item ) {
				return <></>;
			}
			return (
				<div key={ key } style={ style }>
					<ListItemComponent
						key={ item.uniqueId }
						value={ item }
						onSelect={ onSelect }
					/>
				</div>
			);
		},
		[ gridList, gridKey ]
	);

	const gridDimensions = useMemo( () => {
		const nodeWithDimensions = document.querySelector(
			'.kubio-predefined-layouts__modal-layout__list'
		);
		if ( ! nodeWithDimensions ) {
			return null;
		}
		const style = window.getComputedStyle( nodeWithDimensions );
		const horizontalPadding =
			parseInt( style.paddingLeft ) + parseInt( style.paddingRight );
		const verticalPadding =
			parseInt( style.paddingTop ) + parseInt( style.paddingBottom );
		const containerWidth =
			nodeWithDimensions.clientWidth - horizontalPadding;

		//Add some space below for the scrollbar to look more ok.
		const heightBuffer = 5;
		const containerHeight =
			nodeWithDimensions.clientHeight - verticalPadding - heightBuffer;

		const columnWidth = containerWidth / elementsPerRow;
		const columnHeight = columnWidth;

		return {
			containerWidth,
			containerHeight,
			columnWidth,
			columnHeight,
		};
	}, [ elementsPerRow, gridKey ] );

	const columnCount = _.get( gridList, '0', [] )?.length;

	const onResizeListener = useCallback( () => {
		const currentNrOfElements = getNrOfElementsByMedia();
		if ( currentNrOfElements !== elementsPerRow ) {
			setElementsPerRow( currentNrOfElements );
		}
		// eslint-disable-next-line no-restricted-syntax -- a random key that forces the grid to remount, not an id
		setGridKey( Math.random() );
	}, [ elementsPerRow, setElementsPerRow, setGridKey ] );

	const onResizeListenerDebounce = useDebounce( onResizeListener, 50 );

	useEffect( () => {
		window.addEventListener( 'resize', onResizeListenerDebounce );

		return () => {
			window.removeEventListener( 'resize', onResizeListenerDebounce );
		};
	}, [ onResizeListenerDebounce ] );
	return (
		<div
			ref={ containerRef }
			className="kubio-predefined-layouts__virtual-grid__inner"
		>
			{ gridDimensions && (
				<Grid
					key={ gridKey }
					cellRenderer={ cellRenderer }
					columnCount={ columnCount }
					columnWidth={ gridDimensions.columnWidth }
					rowCount={ gridList.length }
					rowHeight={ gridDimensions.columnHeight }
					height={ gridDimensions.containerHeight }
					width={ gridDimensions.containerWidth }
				/>
			) }
		</div>
	);
} );
const getNrOfElementsByMedia = () => {
	const node = document.querySelector(
		'.kubio-predefined-layouts__virtual-grid'
	);
	if ( ! node ) {
		return;
	}
	const itemsPerRow = parseInt(
		window.getComputedStyle( node ).getPropertyValue( '--number-columns' )
	);

	return itemsPerRow;
};
export { VirtualGrid };
