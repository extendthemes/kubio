import { STORE_KEY } from '@kubio/constants';
import { useSelect } from '@wordpress/data';
import { CONTACTS_SIDEBAR_NAME, CONTACTS_SIDEBAR_NAMESPACE } from '.';
import { ROOT_SIDEBAR } from '../nested-sidebar';

/**
 * The contact settings ( Settings > Contact ) are on screen and no block is selected: the widget shows as selected.
 * The nested screen stays opened in the site settings after another panel is opened ( the structure ), so the active
 * panel is checked too.
 *
 * @return {boolean} Whether the contact settings are open
 */
export const useSiteLeadsPanelIsOpen = () =>
	useSelect( ( select ) => {
		const { getOpenedNestedSidebar, getKubioNavigationActiveButton } =
			select( STORE_KEY );
		return (
			! select( 'core/block-editor' ).getSelectedBlockClientId() &&
			getKubioNavigationActiveButton() === CONTACTS_SIDEBAR_NAMESPACE &&
			( getOpenedNestedSidebar( CONTACTS_SIDEBAR_NAMESPACE ) ||
				ROOT_SIDEBAR ) === CONTACTS_SIDEBAR_NAME
		);
	}, [] );
