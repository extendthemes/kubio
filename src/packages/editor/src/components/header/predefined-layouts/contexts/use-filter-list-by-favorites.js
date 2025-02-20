import { createContext, memo, useContext, useMemo } from '@wordpress/element';
import { useFavoritesData } from './use-favorites-data';

const FilterListByFavoritesContext = createContext( {
	favoritesDataByType: null,
} );

const FilterListByFavoritesWrapper = memo( ( { children } ) => {
	const { favoritesDataByType } = useFavoritesData();

	const contextValue = useMemo( () => {
		return {
			favoritesDataByType,
		};
	}, [ favoritesDataByType ] );

	return (
		<FilterListByFavoritesContext.Provider value={ contextValue }>
			{ children }
		</FilterListByFavoritesContext.Provider>
	);
} );

const useFilterListByFavorites = () => {
	return useContext( FilterListByFavoritesContext );
};

export { useFilterListByFavorites, FilterListByFavoritesWrapper };
