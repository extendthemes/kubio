import { useDebounce } from '@kubio/core';
import {
	Fragment,
	memo,
	useCallback,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import InfiniteScroll from 'react-infinite-scroller';
import { SectionsListItem } from './sections-list-item';
import { useMasonry } from './use-masonry';
import { KubioSectionsTagsWithData } from './kubio-sections-tags-with-data';

const itemsToLoadPerPage = 40;

const SectionsList = memo( ( { list, onSelect } ) => {
	const containerRef = useRef();

	const [ currentPage, setCurrentPage ] = useState( 1 );

	const loadedItems = useMemo( () => {
		let nrOfItems = itemsToLoadPerPage * currentPage;
		nrOfItems = Math.min( list.length, nrOfItems );
		const items = list.slice( 0, nrOfItems );

		return items.map( ( item, index ) => ( {
			...item,
			__internalId: index,
		} ) );
	}, [ currentPage, list ] );

	const onLoadMore = useCallback( () => {
		setCurrentPage( ( previousPage ) => {
			const newPage = previousPage + 1;
			if (
				newPage * itemsToLoadPerPage - itemsToLoadPerPage >
				list.length
			) {
				return previousPage;
			}

			return newPage;
		} );
	}, [ list ] );
	const onLoadMoreDebounce = useDebounce( onLoadMore, 100 );

	const hasMore = useMemo( () => {
		return list.length !== loadedItems.length;
	}, [ loadedItems, list ] );

	const { onRestartMasonry } = useMasonry( { containerRef } );

	// eslint-disable-next-line react-hooks/exhaustive-deps
	const onImageLoad = useDebounce( useCallback( onRestartMasonry, [] ), 500 );

	return (
		<>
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
					// a keyed loader: the scroller adds it to its children list ( "unique key" warning otherwise )
					loader={ <Fragment key="loader" /> }
				>
					{ loadedItems.map( ( item, index ) => (
						<SectionsListItem
							onLoad={ onImageLoad }
							key={ item.name + '__' + index }
							value={ item }
							index={ index }
							onSelect={ onSelect }
						/>
					) ) }
				</InfiniteScroll>
				<KubioSectionsTagsWithData />
			</div>
		</>
	);
} );

export { SectionsList };
