import { DemoListItem } from './demo-list-item';

import { useDebounce } from '@kubio/core';
import {
	memo,
	useCallback,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import InfiniteScroll from 'react-infinite-scroller';

const itemsToLoadPerPage = 20;

const DemoList = memo( ( { list, onSelect } ) => {
	const containerRef = useRef();

	const [ currentPage, setCurrentPage ] = useState( 1 );
	const loadedItems = useMemo( () => {
		let nrOfItems = itemsToLoadPerPage * currentPage;
		nrOfItems = Math.min( list.length, nrOfItems );
		const items = list.slice( 0, nrOfItems );

		return items;
	}, [ currentPage, list ] );
	const onLoadMore = useCallback( () => {
		const newPage = currentPage + 1;
		if ( newPage * itemsToLoadPerPage - itemsToLoadPerPage > list.length ) {
			return;
		}

		setCurrentPage( newPage );
	}, [ setCurrentPage, currentPage, list ] );

	const onLoadMoreDebounce = useDebounce( onLoadMore, 100 );

	const hasMore = useMemo( () => {
		return list.length !== loadedItems.length;
	}, [ loadedItems, list ] );

	return (
		<div
			className="kubio-predefined-layouts__screenshot-list kubio-predefined-layouts__screenshot-list--infinite-list"
			ref={ containerRef }
		>
			<InfiniteScroll
				pageStart={ 0 }
				initialLoad={ false }
				useWindow={ false }
				loadMore={ onLoadMoreDebounce }
				hasMore={ hasMore }
				threshold={ 2000 }
				loader={ <div className="loader" key={ 0 }></div> }
			>
				{ loadedItems.map( ( item, index ) => (
					<DemoListItem
						key={ item.slug + '__' + index }
						value={ item }
						onSelect={ onSelect }
					/>
				) ) }
			</InfiniteScroll>
		</div>
	);
} );

export { DemoList };
