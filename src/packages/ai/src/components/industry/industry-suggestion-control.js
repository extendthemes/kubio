import { useState, useRef, useCallback } from '@wordpress/element';
import { TreeDropDownControl } from './tree-dropdown-control';

const IndustrySuggestionsControl = ( { value, onChange, ...props } ) => {
	const [ localValue, setLocalValueInternal ] = useState( value );
	const localValueRef = useRef( localValue );
	const setLocalValue = useCallback( ( newValue ) => {
		localValueRef.current = newValue;
		setLocalValueInternal( newValue );
	}, [] );

	return (
		<TreeDropDownControl
			value={ localValue }
			onChange={ ( nextValue ) => {
				setLocalValue( nextValue );

				onChange( nextValue );
			} }
			{ ...props }
		/>
	);
};

export { IndustrySuggestionsControl };
