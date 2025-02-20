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
import {
	List,
	AutoSizer,
	CellMeasurer,
	CellMeasurerCache,
} from 'react-virtualized';
import Fuse from 'fuse.js';
import _ from 'lodash';
import classnames from 'classnames';

import { useTreeDropdownContext } from './context';

const preventDefault = ( e ) => {
	e.preventDefault();
	e.stopPropagation();
};
const CustomOption = ( props ) => {
	const { data } = props;

	const { isCategoryLabel } = data || {};

	const Component = isCategoryLabel ? CategoryOption : IndustryOption;

	return <Component { ...props } />;
};
const IndustryOption = ( props ) => {
	const { children, innerRef, isFocused, isSelected } = props;
	return (
		<components.Option { ...props }>
			<div
				className={ classnames( 'industry-virtualized-select__item', {
					'industry-virtualized-select__item--focused': isFocused,
					'industry-virtualized-select__item--selected': isSelected,
				} ) }
			>
				{ children }
			</div>
		</components.Option>
	);
};
const CategoryOption = ( props ) => {
	const { data, children, innerRef, isFocused } = props;

	const { label, value } = data || {};

	const {
		onClickCategory,
		visibleCategories,
		industriesFilteredResultsByCategory,
	} = useTreeDropdownContext();
	const onClick = ( e ) => {
		preventDefault( e );
		onClickCategory( value );
	};
	const isOpen = !! visibleCategories?.includes?.( value );
	const numberOfResults =
		industriesFilteredResultsByCategory?.[ value ]?.length;

	const numberOfResultsText = numberOfResults
		? ` (${ numberOfResults }) `
		: null;
	const accordionSign = isOpen ? '-' : '+';
	return (
		<components.Option { ...props } data-is-category="true">
			<div
				className={ classnames(
					'industry-virtualized-select__category',
					{
						'industry-virtualized-select__category--focused':
							isFocused,
						'industry-virtualized-select__category--active': isOpen,
					}
				) }
				onClick={ onClick }
				onMouseDown={ preventDefault }
			>
				<span className="industry-virtualized-select__category__label__container">
					<span className="industry-virtualized-select__category__label__icon">
						{ accordionSign }
					</span>
					<span className="industry-virtualized-select__category__label">
						{ label }
					</span>
				</span>
				<span className="industry-virtualized-select__category__number-of-items">
					{ numberOfResultsText }
				</span>
			</div>
		</components.Option>
	);
};

export { CustomOption };
