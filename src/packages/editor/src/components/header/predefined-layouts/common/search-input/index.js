import { InputControl } from '@kubio/controls';
import { memo, useState, useEffect, useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Icon } from '@wordpress/components';
import { search } from '@wordpress/icons';
import { useSearch } from '../../contexts';
import { useDebounce } from '@kubio/core';

const SearchInput = memo( ( { placeholder = 'Search' } ) => {
	const { searchString, setSearchString } = useSearch();
	const [ internalState, setInternalState ] = useState( searchString );

	const setSearchStringDebounced = useDebounce( setSearchString, 300 );

	const onInput = useCallback(
		( e ) => {
			const newValue = e.target.value;
			setInternalState( newValue );
			setSearchStringDebounced( newValue );
		},
		[ setInternalState, setSearchStringDebounced ]
	);
	useEffect( () => {
		if ( internalState !== searchString ) {
			setInternalState( searchString );
		}
	}, [ searchString ] );

	return (
		<InputControl
			className="kubio-predefined-layouts__search-input"
			value={ internalState }
			onInput={ onInput }
			placeholder={ placeholder }
			suffix={ <Icon icon={ search } /> }
		/>
	);
} );

export { SearchInput };
