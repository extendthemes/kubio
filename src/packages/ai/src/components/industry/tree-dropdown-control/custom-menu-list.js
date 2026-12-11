import { Icon } from '@wordpress/components';
import { useEffect, useMemo, useRef } from '@wordpress/element';
// each component from its own file: the package index pulls in Table / WindowScroller, which call react-dom APIs removed in React 19
import List from 'react-virtualized/dist/es/List';
import AutoSizer from 'react-virtualized/dist/es/AutoSizer';
import CellMeasurerCache from 'react-virtualized/dist/es/CellMeasurer/CellMeasurerCache';
import { CellMeasurer } from './cell-measurer';

import classnames from 'classnames';
import { __ } from '@wordpress/i18n';

// Custom MenuList component with search input and virtualization
const CustomMenuList = ( props ) => {
	const { children, selectProps } = props;
	const rows = children;
	const {
		onInputChange,
		onMenuInputFocus,
		searchString,
		menuClassName,
		dropdownOnTheRight,
		dropdownOnTheRightPosition,
	} = selectProps;

	const cellCache = useMemo( () => {
		return new CellMeasurerCache( {
			fixedWidth: true,
			defaultHeight: 30,
		} );
	}, [] );

	const rowRenderer = ( { key, parent, index, style } ) => (
		<CellMeasurer
			cache={ cellCache }
			key={ key }
			columnIndex={ 0 }
			rowIndex={ index }
			parent={ parent }
		>
			{ /* the row hands its node to CellMeasurer through registerChild */ }
			{ ( { registerChild } ) => (
				<div ref={ registerChild } style={ style }>
					{ rows[ index ] }
				</div>
			) }
		</CellMeasurer>
	);

	// Copied from source
	const ariaAttributes = {
		'aria-autocomplete': 'list',
		'aria-label': selectProps[ 'aria-label' ],
		'aria-labelledby': selectProps[ 'aria-labelledby' ],
	};

	const rowsIsArray = Array.isArray( rows );
	const inputRef = useRef();
	useEffect( () => {
		// debugger;
	}, [] );
	useEffect( () => {
		const inputNode = inputRef.current;
		if ( ! inputNode ) {
			return;
		}
		setTimeout( () => {
			const isFocused =
				inputNode.ownerDocument.activeElement === inputNode;
			if ( ! isFocused ) {
				inputNode?.focus?.();
			}
		}, 10 );
	}, [] );

	const handleKeyDown = ( event ) => {
		// Check if input is empty and the key pressed is Backspace
		if ( event.key === 'Backspace' && event.target.value === '' ) {
			//to keep focus
			event.stopPropagation();
			event.preventDefault();
		}
	};
	return (
		<div
			className={ classnames( {
				[ `industry-virtualized-select__menu__container--right--${ dropdownOnTheRightPosition }` ]:
					dropdownOnTheRight,
				'industry-virtualized-select__menu__container--right':
					dropdownOnTheRight,
			} ) }
		>
			<div
				className={ classnames(
					'industry-virtualized-select__menu-input__container',
					menuClassName
				) }
			>
				<input
					ref={ inputRef }
					type="text"
					className="industry-virtualized-select__menu-input"
					value={ searchString }
					onChange={ ( e ) =>
						onInputChange( e?.currentTarget?.value || '', {
							action: 'input-change',
						} )
					}
					onKeyDown={ handleKeyDown }
					onMouseDown={ ( e ) => {
						e.stopPropagation();
						e.target.focus();
					} }
					onTouchEnd={ ( e ) => {
						e.stopPropagation();
						e.target.focus();
					} }
					onFocus={ onMenuInputFocus }
					placeholder={ __( 'Search…', 'kubio' ) }
					{ ...ariaAttributes }
				/>
				<Icon icon="search" />
			</div>
			{ rowsIsArray && (
				<AutoSizer>
					{ ( { width, height } ) => (
						<List
							width={ width }
							height={ height }
							deferredMeasurementCache={ cellCache }
							rowHeight={ cellCache.rowHeight }
							rowCount={ rows.length }
							rowRenderer={ rowRenderer }
						/>
					) }
				</AutoSizer>
			) }
			{ ! rowsIsArray && rows }
			{ dropdownOnTheRight && (
				<div className="industry-virtualized-select__menu__arrow"></div>
			) }
		</div>
	);
};

export { CustomMenuList };
