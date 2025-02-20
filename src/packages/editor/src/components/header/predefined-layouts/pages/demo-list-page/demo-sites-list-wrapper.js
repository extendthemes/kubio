import {
	createContext,
	useState,
	useMemo,
	useContext,
	memo,
	useEffect,
	useCallback,
} from '@wordpress/element';
import _ from 'lodash';

import {
	useDemoSitesData,
	useFilterListByFavorites,
	FilteredListDataContext,
} from '../../contexts';

const DemoSitesListWrapper = memo( ( { children } ) => {
	const { rawDemoList } = useDemoSitesData();

	/**
	 * 	When you are inside the favorite page this context will be present to give the favorites. If the current page is
	 *  not inside the favorites page the context will not wrap this page so the value will be empty
	 */
	const { favoritesDataByType } = useFilterListByFavorites();

	/**
	 * When the page tab is inside the favorites page we will only show the items that are on the favorite list
	 */
	const filteredDemoListByFavorites = useMemo( () => {
		//is null when there is not a provider with favorites data
		if ( favoritesDataByType === null ) {
			return rawDemoList;
		}
		if ( _.isEmpty( favoritesDataByType ) ) {
			return [];
		}
		return rawDemoList.filter( ( demoSite ) => {
			return !! _.get( favoritesDataByType, [
				'demoSite',
				demoSite?.slug,
			] );
		} );
	}, [ rawDemoList, favoritesDataByType ] );

	const demoSitesWithPairs = useMemo( () => {
		let isFreeBuild = true;

		const filteredDemoListByFavoritesClone = _.cloneDeep(
			filteredDemoListByFavorites
		);
		const demoSitesWithPairs = [];

		filteredDemoListByFavoritesClone.forEach( ( demoSite ) => {
			const { isPro, relatedDemoSite } = demoSite;
			const isFree = ! isPro;
			if ( ! relatedDemoSite ) {
				demoSitesWithPairs.push( demoSite );
				return;
			}

			//use the free demo site position to add
			if ( isFree ) {
				//if the user is on free add the free demo site
				if ( isFreeBuild ) {
					demoSitesWithPairs.push( demoSite );

					//if the user is on pro add the pro demo site
				} else {
					demoSitesWithPairs.push( relatedDemoSite );
				}
			}
		} );

		return demoSitesWithPairs;
	}, [ filteredDemoListByFavorites ] );

	const filteredListContextValue = useMemo( () => {
		return {
			list: demoSitesWithPairs,
		};
	}, [ demoSitesWithPairs ] );

	return (
		<FilteredListDataContext.Provider value={ filteredListContextValue }>
			{ children }
		</FilteredListDataContext.Provider>
	);
} );

export { DemoSitesListWrapper };
