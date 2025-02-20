import { memo, useMemo } from '@wordpress/element';
import { FilteredListDataContext } from '../../contexts/use-filtered-list';
import _ from 'lodash';
import { useDemoSitesData, useFilterListByFavorites } from '../../contexts';

const DemoPartsListWrapper = memo( ( { children } ) => {
	const { rawDemoList, demosPartsPerSlug } = useDemoSitesData();

	/**
	 * 	When you are inside the favorite page this context will be present to give the favorites. If the current page is
	 *  not inside the favorites page the context will not wrap this page so the value will be empty
	 */
	const { favoritesDataByType } = useFilterListByFavorites();

	const rawDemoPartsList = useMemo( () => {
		let items = [];
		rawDemoList.forEach( ( { slug, isPro, relatedDemoSite } ) => {
			//if it's not a pair we just add the pages
			if ( ! relatedDemoSite ) {
				const demoItems = _.get( demosPartsPerSlug, slug, [] );
				items = items.concat( demoItems );

				//if this demo site has a pair we use the free demo site position. We first add the free pages then the pro pages
			} else {
				//for pro we do nothing. Because the demo parts were added from the free template
				if ( isPro ) {
					return;
				}
				//we are free on this case
				const freeDemoSiteSlug = slug;
				const proDemoSiteSlug = relatedDemoSite?.slug;
				const freeDemoItems = _.get(
					demosPartsPerSlug,
					freeDemoSiteSlug,
					[]
				);
				const proDemoItems = _.get(
					demosPartsPerSlug,
					proDemoSiteSlug,
					[]
				);
				items = items.concat( freeDemoItems, proDemoItems );
			}
		} );

		return items;
	}, [ rawDemoList, demosPartsPerSlug ] );

	/**
	 * When the page tab is inside the favorites page we will only show the items that are on the favorite list
	 */
	const filteredDemoListByFavorites = useMemo( () => {
		if ( favoritesDataByType === null ) {
			return rawDemoPartsList;
		}
		if ( _.isEmpty( favoritesDataByType ) ) {
			return [];
		}
		return rawDemoPartsList.filter( ( demoPart ) => {
			const { type, id } = demoPart;
			const path = [ `demo-${ type }`, id ];
			return !! _.get( favoritesDataByType, path );
		} );
	}, [ rawDemoPartsList, favoritesDataByType ] );

	const filteredListContextValue = useMemo( () => {
		return {
			list: filteredDemoListByFavorites,
		};
	}, [ filteredDemoListByFavorites ] );

	return (
		<FilteredListDataContext.Provider value={ filteredListContextValue }>
			{ children }
		</FilteredListDataContext.Provider>
	);
} );

export { DemoPartsListWrapper };
