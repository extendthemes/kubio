import { __, _x, sprintf } from '@wordpress/i18n';
import {
	useMemo,
	useState,
	useRef,
	useCallback,
	useEffect,
} from '@wordpress/element';
import shortid from 'shortid';
import { Spinner } from '@wordpress/components';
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
