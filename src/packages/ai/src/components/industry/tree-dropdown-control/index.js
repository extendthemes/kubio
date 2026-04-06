import Select, { components } from 'react-select';
import { __experimentalInputControl as InputControl } from '@wordpress/components';
import {
	useEffect,
	useState,
	useMemo,
	useRef,
	createPortal,
	useCallback,
	createContext,
	useContext,
} from '@wordpress/element';
import { useDebounce } from '@kubio/core';
import Fuse from 'fuse.js';
import _ from 'lodash';
import classnames from 'classnames';
import { getIndustriesOptions, dropdownHeight } from './utils';
import { CustomMenuList } from './custom-menu-list';
import { TreeDropdownContext, useTreeDropdownContext } from './context';
import { CustomValueContainer } from './custom-value-container';
import { CustomOption } from './custom-option';
import { __ } from '@wordpress/i18n';
import { CustomClearIndicator } from './custom-clear-indicator';
//There us a wrapper component to have a reload logic when the menu is closed because it's harder to reset al the custom state
const TreeDropDownControl = ( props ) => {
	const [ key, setKey ] = useState();

	const onRefreshComponent = useCallback( () => {
		setKey( Math.random() );
	}, [] );
	return (
		<TreeDropDownControl_
			{ ...props }
			onClose={ onRefreshComponent }
			key={ key }
		/>
	);
};
const customClassNames = {
	menu: () => 'custom-menu-class',
};

const TreeDropDownControl_ = ( {
	value,
	onChange: onChange_,
	onClose,
	menuClassName,
	dropdownOnTheRight = false,
} ) => {
	const [ isFocused, setIsFocusedInternal ] = useState( false );
	const [ inputValue, setInputValueInternal ] = useState( '' );
	const [ openedCategories, setOpenedCategories ] = useState( {} );
	const [ , setForceRefresh ] = useState();
	const [ industriesOptions, setIndustriesOptions ] = useState( [] );

	const [ menuPlacementStyle, setMenuPlacementStyle ] = useState( {} );
	const [ dropdownOnTheRightPosition, setDropdownOnTheRightPosition ] =
		useState( 'center' );
	const selectRef = useRef();
	const [ industriesFlattenOptions, setIndustriesFlattenOptions ] = useState(
		[]
	);

	const isFocusedRef = useRef( isFocused );

	const setIsFocused = useCallback( ( newValue ) => {
		isFocusedRef.current = newValue;
		setIsFocusedInternal( newValue );
	}, [] );

	const setInputValue = useCallback( ( newValue ) => {
		setInputValueInternal( newValue );
		const scrollableElement = document.querySelector(
			'.industry-virtualized-select__menu-portal .ReactVirtualized__List'
		);
		if ( scrollableElement ) {
			scrollableElement.scrollTo( { top: 0 } );
		}
	}, [] );

	useEffect( () => {
		const fetchData = async () => {
			const data = await getIndustriesOptions();
			setIndustriesOptions( data?.industriesOptions || [] );
			setIndustriesFlattenOptions( data?.industriesFlattenOptions || [] );
			setForceRefresh( Math.random() );
		};
		fetchData();
	}, [] );
	const openedCategoriesRef = useRef( openedCategories );
	const containerRef = useRef( null );

	const onMenuClose = useCallback( () => {
		onClose();
	}, [] );

	const onDomClick = useCallback( ( e ) => {
		if ( ! containerRef.current ) {
			return;
		}
		const menu = containerRef.current.querySelector( '.select__menu' );

		if (
			! containerRef.current.contains( e.target ) ||
			! menu ||
			! menu.contains( e.target )
		) {
			document.removeEventListener( 'mousedown', onDomClick );
			onMenuClose();
		}
	}, [] );

	const onMenuInputFocus = () => {
		setIsFocused( true );
		document.addEventListener( 'mousedown', onDomClick );
	};
	useEffect( () => {
		return () => {
			document.removeEventListener( 'mousedown', onDomClick );
		};
	}, [] );

	const onUpdateMenuPlacement = useCallback( () => {
		if ( ! containerRef.current || ! dropdownOnTheRight ) {
			return;
		}
		const rect = containerRef.current.getBoundingClientRect();

		const result = {
			top: `${ rect.top }px`,
			left: `${ rect.right + 17 }px`,
		};
		setMenuPlacementStyle( result );

		const viewportHeight = window.innerHeight;

		// Check if there is enough space below the select element
		const spaceBelow = viewportHeight - rect.bottom;
		const spaceAbove = rect.top;

		const threshold = 200;
		const dropdownHeightWithOffset = dropdownHeight + 30;

		let newDropdownOnTheRightPosition = 'center';
		//enough space both above and below
		if ( spaceBelow > threshold && spaceAbove > threshold ) {
			newDropdownOnTheRightPosition = 'center';

			//not enough space below but enough above
		} else if (
			spaceBelow < threshold &&
			spaceAbove > dropdownHeightWithOffset
		) {
			newDropdownOnTheRightPosition = 'top';

			//not enough space above but enough below
		} else if (
			spaceBelow > dropdownHeightWithOffset &&
			spaceAbove < threshold
		) {
			newDropdownOnTheRightPosition = 'bottom';
		}
		setDropdownOnTheRightPosition( newDropdownOnTheRightPosition );
	}, [ dropdownOnTheRight ] );

	const onCloseOnResize = useCallback( () => {
		//if the dropdown is on the right and the window resized or input moved close it
		if ( dropdownOnTheRight && isFocusedRef.current ) {
			setIsFocused( false );
			onClose();
		}
	}, [] );

	const onCloseOnResizeDebounced = useDebounce( onCloseOnResize, 10 );

	//compute if not enough available space
	useEffect( () => {
		if ( ! dropdownOnTheRight ) {
			return;
		}
		onUpdateMenuPlacement();

		const scrollContainer = containerRef.current?.closest?.(
			'.kubio-black-wizard-onboarding__content'
		);

		if ( scrollContainer ) {
			scrollContainer.addEventListener(
				'scroll',
				onCloseOnResizeDebounced
			);
		}

		window.addEventListener( 'resize', onCloseOnResizeDebounced );

		return () => {
			window.removeEventListener( 'resize', onCloseOnResizeDebounced );

			scrollContainer.removeEventListener(
				'scroll',
				onCloseOnResizeDebounced
			);
		};
	}, [] );

	const visibleCategories = useMemo( () => {
		const visibleCategories = [];
		industriesOptions.forEach( ( option ) => {
			let isVisible = false;
			const categoryLabel = option.label;
			if ( openedCategories[ categoryLabel ] || inputValue ) {
				isVisible = true;
			}

			if ( isVisible ) {
				visibleCategories.push( categoryLabel );
			}
		} );
		return visibleCategories;
	}, [ industriesOptions, openedCategories, inputValue ] );

	const onClickCategory = useCallback(
		( category ) => {
			if ( inputValue ) {
				return;
			}
			const newOpenedCategories = _.cloneDeep(
				openedCategoriesRef.current
			);
			newOpenedCategories[ category ] = ! newOpenedCategories[ category ];
			openedCategoriesRef.current = newOpenedCategories;
			setOpenedCategories( newOpenedCategories );
		},
		[ inputValue ]
	);

	const fuseResult = useMemo( () => {
		const fuse = new Fuse( industriesFlattenOptions, {
			threshold: 0.2,
			ignoreLocation: true,
			includeScore: true,
			// location: 0,
			// distance: 1,
			keys: [ 'label' ],
		} );

		return fuse;
	}, [ industriesFlattenOptions ] );

	const {
		industriesFilteredResultsByCategory,
		industryValuesMatchingSearch,
		industryCategoriesMatchingSearch,
		sortedIndustryValues,
	} = useMemo( () => {
		if ( ! inputValue ) {
			const industriesFilteredResultsByCategory = _.groupBy(
				industriesFlattenOptions.filter(
					( item ) => ! item?.isCategoryLabel
				),
				'category'
			);
			return {
				industryValuesMatchingSearch: [],
				industryCategoriesMatchingSearch: [],
				industriesFilteredResultsByCategory,
			};
		}
		const fuseResults = fuseResult.search( inputValue?.trim?.() );
		const sortedFuseResults = _.sortBy(
			fuseResults,
			( { score } ) => score
		);

		const sortedIndustryValues = sortedFuseResults.map(
			( fuseResult ) => fuseResult.item.value
		);

		const industriesResults = fuseResults.map( ( result ) => {
			return result.item;
		} );

		const industriesFilteredResultsByCategory = _.groupBy(
			industriesResults,
			'category'
		);
		const industryValuesMatchingSearch = industriesResults.map(
			( item ) => item.value
		);
		const industryCategoriesMatchingSearch = _.uniq(
			industriesResults.map( ( item ) => item.category )
		);
		return {
			industriesFilteredResultsByCategory,

			industryValuesMatchingSearch,
			industryCategoriesMatchingSearch,
			sortedIndustryValues,
		};
	}, [ industriesFlattenOptions, fuseResult, inputValue ] );

	const customFilter = useCallback( ( option, rawInput ) => {
		return true;
	}, [] );

	const onChange = ( newValue ) => {
		onChange_( newValue?.value || '' );
		onMenuClose();
	};

	const currentValueForSelect = useMemo( () => {
		return industriesFlattenOptions.find(
			( item ) => item.value === value
		);
	}, [ value, industriesFlattenOptions ] );
	const contextValue = useMemo( () => {
		return {
			onClickCategory,
			visibleCategories,
			industriesFilteredResultsByCategory,
		};
	}, [
		onClickCategory,
		visibleCategories,
		industriesFilteredResultsByCategory,
	] );

	const getVisibleOptionsWithNoFilter = ( {
		industriesOptions,
		visibleCategories,
	} ) => {
		let visibleOptions = [];
		industriesOptions.forEach( ( option ) => {
			const subItems = option.items || [];
			const categoryLabel = option.label;

			visibleOptions.push( {
				label: categoryLabel,
				value: categoryLabel,
				isCategoryLabel: true,
			} );
			if ( visibleCategories.includes( categoryLabel ) ) {
				visibleOptions = visibleOptions.concat( subItems );
			}
		} );
		return visibleOptions;
	};

	const getVisibleOptionsWithFilter = ( {
		industriesOptions,
		visibleCategories,
		sortedIndustryValues,
	} ) => {
		const industriesOptionsClone = _.cloneDeep( industriesOptions );

		//only show industries that are matching the search results
		industriesOptionsClone.forEach( ( option ) => {
			option.items = ( option.items || [] ).filter( ( item ) => {
				return sortedIndustryValues.includes( item.value );
			} );
		} );
		//remove the categories that don't have any industries in the search
		const filteredIndustryOptions = industriesOptionsClone.filter(
			( option ) => {
				if ( ! visibleCategories.includes( option.label ) ) {
					return false;
				}
				const subItems = option.items || [];
				return ! _.isEmpty( subItems );
			}
		);

		//sort the categories by the result with the highest match score
		const sortedOptions = _.sortBy( filteredIndustryOptions, ( option ) => {
			const subItems = option.items || [];
			const industriesIndexInTheSearchResults = subItems.map(
				( subItem ) => {
					return _.indexOf( sortedIndustryValues, subItem.value );
				}
			);

			const smallestIndex = Math.min(
				...industriesIndexInTheSearchResults
			);

			return smallestIndex;
		} );
		let visibleOptions = [];
		sortedOptions.forEach( ( option ) => {
			const subItems = option.items || [];
			const categoryLabel = option.label;
			visibleOptions.push( {
				label: categoryLabel,
				value: categoryLabel,
				isCategoryLabel: true,
			} );

			const sortedSubItems = _.sortBy( subItems, ( item ) => {
				return _.indexOf( sortedIndustryValues, item.value );
			} );
			visibleOptions = visibleOptions.concat( sortedSubItems );
		} );

		return visibleOptions;
	};
	const visibleOptions = useMemo( () => {
		if ( ! inputValue ) {
			return getVisibleOptionsWithNoFilter( {
				industriesOptions,

				inputValue,
				visibleCategories,
				sortedIndustryValues,
			} );
		}

		//for when the filtering started
		return getVisibleOptionsWithFilter( {
			industriesOptions,

			inputValue,
			visibleCategories,
			sortedIndustryValues,
		} );
	}, [
		industriesOptions,
		inputValue,
		visibleCategories,
		sortedIndustryValues,
	] );
	return (
		<>
			<div
				ref={ containerRef }
				style={ {
					width: '100%',
					'--dropdown-height': dropdownHeight,
				} }
				className="industry-virtualized-select__container"
			>
				<TreeDropdownContext.Provider value={ contextValue }>
					<Select
						ref={ selectRef }
						value={ currentValueForSelect }
						options={ visibleOptions }
						menuPortalTarget={ document.body }
						classNamePrefix="industry-virtualized-select"
						dropdownOnTheRight={ dropdownOnTheRight }
						dropdownOnTheRightPosition={
							dropdownOnTheRightPosition
						}
						styles={ {
							menuPortal: ( base ) => ( {
								...base,
								zIndex: 99999999999999999,
								...menuPlacementStyle,
							} ),
						} }
						menuPlacementStyle={ menuPlacementStyle }
						menuPlacement={ 'auto' }
						components={ {
							MenuList: CustomMenuList,
							ValueContainer: CustomValueContainer,
							Option: CustomOption,
							IndicatorSeparator: () => null,
							ClearIndicator: CustomClearIndicator,
						} }
						menuPosition="fixed"
						placeholder={ __( 'Select…', 'kubio' ) }
						noOptionsMessage={ () =>
							__( 'No results found', 'kubio' )
						}
						inputValue={ inputValue }
						isSearchable={ false }
						isClearable={ true }
						onMenuOpen={ onUpdateMenuPlacement }
						menuClassName={ menuClassName }
						menuShouldScrollIntoView={ false }
						onMenuInputFocus={ onMenuInputFocus }
						onChange={ onChange }
						onInputChange={ ( val ) => {
							setInputValue( val );
						} }
						filterOption={ customFilter }
						{ ...{
							menuIsOpen: isFocused || undefined,
							isFocused: isFocused || undefined,
						} }
					/>
				</TreeDropdownContext.Provider>
			</div>
		</>
	);
};

export { TreeDropDownControl };
