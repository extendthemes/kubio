import { useSelect } from '@wordpress/data';
import {
	useEffect,
	useInsertionEffect,
	useRef,
	useState,
} from '@wordpress/element';
import { noop } from 'lodash';

/**
 * Custom hook that triggers a callback when the selected block changes in the WordPress block editor.
 *
 * @typedef {import('react').DependencyList} DependencyList
 *
 * @param {Function}       [onChange=noop] - Callback function to execute when block selection changes. Receives the selected block client ID as argument.
 * @param {DependencyList} [deps=[]]       - Additional dependencies for the useEffect hook. These will be included in the dependency array to control when the effect re-runs.
 * @return {void}
 */
const useBlockSelectionChanged = ( onChange = noop, deps = [] ) => {
	const selectedClientId = useSelect( ( select ) =>
		select( 'core/block-editor' ).getSelectedBlockClientId()
	);

	const [ lastSelected, setLastSelected ] = useState( selectedClientId );

	const onChangeRef = useRef( onChange );
	onChangeRef.current = onChange;

	useInsertionEffect( () => {
		onChangeRef.current = onChange;
	}, [ onChange ] );

	useEffect( () => {
		if ( lastSelected !== selectedClientId ) {
			setLastSelected( selectedClientId );
			onChangeRef.current( selectedClientId );
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ selectedClientId, lastSelected, ...deps ] );
};

export { useBlockSelectionChanged };
