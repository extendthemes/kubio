import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback } from '@wordpress/element';
import { STORE_NAME } from '../../../store/constants';
import { DEFAULT_PANEL } from '../constants';

export const useKubioNavButtonsToggle = ( name ) => {
	const currentActiveButton = useSelect( ( select ) => {
		return select( STORE_NAME ).getKubioNavigationActiveButton();
	}, [] );

	const { setKubioNavigationActiveButton } = useDispatch( STORE_NAME );

	const toggleButton = useCallback(
		( show ) => {
			setKubioNavigationActiveButton( show ? name : null, {
				triggerButton: name,
			} );
		},
		[ name, setKubioNavigationActiveButton ]
	);

	// a dark sidebar button always opens its panel on the main screen: clicked again it goes back from a nested screen, it doesn't close the panel
	const openPanel = useCallback( () => {
		setKubioNavigationActiveButton( name, {
			triggerButton: name,
			resetNestedSidebar: true,
		} );
	}, [ name, setKubioNavigationActiveButton ] );

	return {
		// no active button means the default panel is shown
		isActive: ( currentActiveButton || DEFAULT_PANEL ) === name,
		toggleButton,
		openPanel,
	};
};
