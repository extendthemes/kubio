import {
	createContext,
	memo,
	useContext,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';
import _ from 'lodash';
import { useModalPages } from '../pages';
import { useSelect } from '@wordpress/data';

//input. Used for parents to pass data to this file
const filteredListDataDefaultValue = {
	list: [],
	categories: null,
	filterFunction: null,
};

//output. Used to return the list to the list on the modal. The result is filtered by search and category
const filteredListDefaultValue = {
	list: [],
};

const searchDefaultValue = {
	searchString: '',
	setSearchString: null,
};

const categoryDefaultValue = {
	categoriesList: [],
	selectedCategory: null,
	setSelectedCategory: null,
};

const FilteredListDataContext = createContext( filteredListDataDefaultValue );
const FilteredListContext = createContext( filteredListDefaultValue );
const SearchContext = createContext( searchDefaultValue );
const CategoryContext = createContext( categoryDefaultValue );

const defaultCategoriesFromParent = [];
const FilteredListWrapper = memo( ( { children } ) => {
	const {
		list: rawItems,
		categories: categoriesFromParent = defaultCategoriesFromParent,
		filterFunction = null,
	} = useFilteredListData();

	const excludedSectionCategories = useSelect( ( select ) => {
		const { getExcludedSectionCategories } = select( 'kubio/edit-site' );

		return getExcludedSectionCategories();
	} );

	const {
		selectedCategory: selectedCategoryFromContext,
		setSelectedCategory: setSelectedCategoryFromContext,
	} = useCategory();

	const {
		searchString: searchStringFromContext,
		setSearchString: setSearchStringFromContext,
	} = useSearch();
	const { initialParams, activePage } = useModalPages();
	const allCategoryValue = 'all';
	const initialDefaultCategory = _.get(
		initialParams,
		[ activePage, 'category' ],
		allCategoryValue
	);
	//allow to inherit the value for tags issue
	let selectedCategory, setSelectedCategory;
	if ( setSelectedCategoryFromContext ) {
		selectedCategory = selectedCategoryFromContext;
		setSelectedCategory = setSelectedCategoryFromContext;
	} else {
		const [
			internalSelectedCategory,
			setInternalSelectedCategory,
			// eslint-disable-next-line react-hooks/rules-of-hooks
		] = useState( initialDefaultCategory );
		selectedCategory = internalSelectedCategory;
		setSelectedCategory = setInternalSelectedCategory;
	}

	if ( ! selectedCategory ) {
		selectedCategory = allCategoryValue;
	}

	//allow to inherit the value for tags issue
	let searchString, setSearchString;

	if ( setSearchStringFromContext ) {
		searchString = searchStringFromContext;
		setSearchString = setSearchStringFromContext;
	} else {
		const [
			internalSearchString,
			setInternalSearchString,
			// eslint-disable-next-line react-hooks/rules-of-hooks
		] = useState( '' );
		searchString = internalSearchString;
		setSearchString = setInternalSearchString;
	}

	const categoryLabelsByValue = useMemo( () => {
		if ( _.isEmpty( categoriesFromParent ) ) {
			return {};
		}
		const result = {};
		categoriesFromParent.forEach( ( { label, value } ) => {
			result[ value ] = label;
		} );

		return result;
	}, [ categoriesFromParent ] );

	const filteredItemsBySearch = useMemo( () => {
		//custom filter function if a page needs some custom filtering
		if ( filterFunction && typeof filterFunction === 'function' ) {
			return filterFunction( rawItems, searchString );
		}
		return filterItemsBySearchString( rawItems, searchString );
	}, [ searchString, rawItems, filterFunction ] );

	const { resultedCategories: categoriesList, nrOfItemsPerCategory } =
		useMemo( () => {
			let resultedCategories = [
				{ value: allCategoryValue, label: 'All' },
			];

			const itemsPerCategory = {};

			filteredItemsBySearch.forEach( ( demo ) => {
				const originalCategories = demo?.categories || [];

				originalCategories.forEach( ( category ) => {
					if ( excludedSectionCategories.includes( category ) ) {
						return;
					}

					const resultedCategoriesValues = resultedCategories.map(
						( item ) => item.value
					);

					originalCategories.forEach( ( demoCategory ) => {
						if ( ! itemsPerCategory[ demoCategory ] ) {
							itemsPerCategory[ demoCategory ] = 1;
						} else {
							itemsPerCategory[ demoCategory ]++;
						}
					} );
					if ( resultedCategoriesValues.includes( category ) ) {
						return;
					}

					let label;
					if ( _.get( categoryLabelsByValue, category ) ) {
						label = _.get( categoryLabelsByValue, category );
					} else {
						label = _.startCase(
							category.replace( '-', ' & ' )
						).trim();
						label = label.replace( ' ', ' & ' );
					}
					const item = {
						value: category,
						label,
					};
					resultedCategories.push( item );
				} );
			} );

			// calculate the number of found items for the 'all' category
			itemsPerCategory[ allCategoryValue ] = Object.keys(
				itemsPerCategory
			).reduce(
				( acc, current ) => acc + itemsPerCategory[ current ],
				0
			);

			//order the categories by the original order if it's present
			if ( ! _.isEmpty( categoriesFromParent ) ) {
				const categoriesFromParentValues = categoriesFromParent.map(
					( { value } ) => value
				);
				resultedCategories = _.orderBy(
					resultedCategories,
					( category ) => {
						return _.indexOf(
							categoriesFromParentValues,
							category.value
						);
					}
				);
			}

			return {
				resultedCategories,
				nrOfItemsPerCategory: itemsPerCategory,
			};
		}, [
			filteredItemsBySearch,
			categoriesFromParent,
			excludedSectionCategories,
			categoryLabelsByValue,
		] );

	const filteredItemsBySearchAndCategory = useMemo( () => {
		const filteredByCategory = filteredItemsBySearch.filter( ( demo ) => {
			const categories = demo?.categories || [];

			if (
				categories.some( ( category ) =>
					excludedSectionCategories.includes( category )
				)
			) {
				return false;
			}

			if ( selectedCategory === allCategoryValue ) {
				return true;
			}

			return categories.includes( selectedCategory );
		} );

		return filteredByCategory;
	}, [
		selectedCategory,
		allCategoryValue,
		filteredItemsBySearch,
		excludedSectionCategories,
	] );

	const searchContextValue = useMemo( () => {
		return { searchString, setSearchString };
	}, [ searchString, setSearchString ] );

	const categoryContextValue = useMemo( () => {
		return {
			categoriesList,
			selectedCategory,
			setSelectedCategory,
			nrOfItemsPerCategory,
		};
	}, [
		categoriesList,
		selectedCategory,
		setSelectedCategory,
		nrOfItemsPerCategory,
	] );

	const filteredListContextValue = useMemo( () => {
		return {
			list: filteredItemsBySearchAndCategory,
		};
	}, [ filteredItemsBySearchAndCategory ] );

	//Check if the initial default category exists. If not set the all category
	useEffect( () => {
		if ( ! initialDefaultCategory ) {
			return;
		}
		if (
			! categoriesList.find(
				( category ) => category.value === initialDefaultCategory
			)
		) {
			setSelectedCategory( allCategoryValue );
		}
	}, [] );

	return (
		<FilteredListContext.Provider value={ filteredListContextValue }>
			<SearchContext.Provider value={ searchContextValue }>
				<CategoryContext.Provider value={ categoryContextValue }>
					{ children }
				</CategoryContext.Provider>
			</SearchContext.Provider>
		</FilteredListContext.Provider>
	);
} );

const useFilteredListData = () => {
	return useContext( FilteredListDataContext );
};

const useFilteredList = () => {
	return useContext( FilteredListContext );
};

const useSearch = () => {
	return useContext( SearchContext );
};

const useCategory = () => {
	return useContext( CategoryContext );
};

const filterItemsBySearchString = ( list, search ) => {
	if ( ! search ) {
		return list;
	}

	const searchLower = search.toLowerCase();
	return list.filter( ( { label } ) =>
		label.toLowerCase().includes( searchLower )
	);

	// const fuse = new Fuse(list, {
	// 	shouldSort: false,
	// 	threshold: 0.5,
	// 	location: 0,
	// 	distance: 30,
	// 	keys: ['label'],
	// });
	//
	// return fuse.search(search).map((found) => found.item);
};

export {
	FilteredListWrapper,
	FilteredListDataContext,
	useFilteredList,
	useSearch,
	useFilteredListData,
	useCategory,
};
