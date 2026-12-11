import { useMenusLocations } from '@kubio/menu-data';
import { findBlockByName } from '@kubio/utils';
import { dispatch, select as globalSelect } from '@wordpress/data';
import { useCallback } from '@wordpress/element';
import { find, get } from 'lodash';
import NamesOfBlocks from '../../blocks-list';

const getOffcanvasMenuItemsClientId = ( dropDownBlock ) => {
	const offcanvasAccordionBlock = findBlockByName(
		dropDownBlock,
		NamesOfBlocks.ACCORDION_MENU
	);
	if ( ! offcanvasAccordionBlock ) {
		return null;
	}

	return get( offcanvasAccordionBlock, [ 'innerBlocks', '0', 'clientId' ] );
};

/**
 * Returns the menu items block of the dropdown menu when the given menu items are the ones from the dropdown menu
 * offscreen ( accordion ) panel. The offscreen menu items use the dropdown menu items menu while they have no menu
 * of their own.
 *
 * @param {string} menuItemsClientId
 * @param {Object} blockEditorSelect The `core/block-editor` selectors
 * @return {Object|null} The dropdown menu items block
 */
const getOffcanvasDropdownMenuItems = (
	menuItemsClientId,
	blockEditorSelect = globalSelect( 'core/block-editor' )
) => {
	const { getBlock, getBlockParents, getBlockRootClientId } =
		blockEditorSelect;

	const menuBlock = getBlock( getBlockRootClientId( menuItemsClientId ) );
	if ( menuBlock?.name !== NamesOfBlocks.ACCORDION_MENU ) {
		return null;
	}

	const parents = getBlockParents( menuItemsClientId ).map( ( clientId ) =>
		getBlock( clientId )
	);
	const isInsideOffcanvas = parents.some(
		( block ) => block?.name === NamesOfBlocks.MENU_OFFSCREEN
	);
	const dropdownMenuBlock = parents.find(
		( block ) => block?.name === NamesOfBlocks.DROPDOWN_MENU
	);

	if ( ! isInsideOffcanvas || ! dropdownMenuBlock ) {
		return null;
	}

	return (
		find( dropdownMenuBlock.innerBlocks, {
			name: NamesOfBlocks.MENU_ITEMS,
		} ) || null
	);
};

/**
 * The menu items use their own menu ( `id` ) or follow a location ( `location` ). The offscreen menu items of a
 * dropdown menu without any of them use the dropdown menu items menu.
 *
 * @param {Object} attributes          The menu items attributes
 * @param {Object} inheritedAttributes The dropdown menu items attributes ( for the offscreen menu items )
 * @return {{id: number, location: string}} The menu source
 */
const getMenuItemsSource = ( attributes, inheritedAttributes = null ) => {
	const { id = 0, location = '' } = attributes || {};
	if ( id || location || ! inheritedAttributes ) {
		return { id, location };
	}

	return {
		id: inheritedAttributes.id || 0,
		location: inheritedAttributes.location || '',
	};
};

const getLocationMenuId = ( menuLocations, location ) => {
	const menuId = parseInt( find( menuLocations, { name: location } )?.menu );
	return menuId > 0 ? menuId : 0;
};

/**
 * Sets the menu displayed by a menu items block. The menu location is only a starting point:
 * - while the block has the `location` attribute it displays the menu assigned to that location
 * - the first menu set for a location without a menu is also assigned to that location
 * - once a menu is set, the block uses its own menu ( `id` ) and stops following the location, so changing it later
 *   does not change the location menu ( and the other menus that use that location )
 *
 * Setting the menu of a dropdown menu also resets its offscreen menu items to use the dropdown menu.
 *
 * @return {Function} ( { menuItemsClientId, menuId, location } ) => void
 */
const useAssignMenu = () => {
	const { menuLocations, updateLocationMenu } = useMenusLocations();

	return useCallback(
		( { menuItemsClientId, menuId, location } ) => {
			menuId = parseInt( menuId ) || 0;

			if (
				location &&
				menuId &&
				! getLocationMenuId( menuLocations, location )
			) {
				updateLocationMenu( location, menuId );
			}

			const { getBlock, getBlockRootClientId } =
				globalSelect( 'core/block-editor' );
			const { updateBlockAttributes } = dispatch( 'core/block-editor' );

			const clientIds = [ menuItemsClientId ];
			const attributesByClientId = {
				[ menuItemsClientId ]: { id: menuId, location: '' },
			};

			const menuBlock = getBlock(
				getBlockRootClientId( menuItemsClientId )
			);
			const offcanvasMenuItemsClientId =
				menuBlock?.name === NamesOfBlocks.DROPDOWN_MENU
					? getOffcanvasMenuItemsClientId( menuBlock )
					: null;
			if ( offcanvasMenuItemsClientId ) {
				clientIds.push( offcanvasMenuItemsClientId );
				attributesByClientId[ offcanvasMenuItemsClientId ] = {
					id: 0,
					location: '',
				};
			}

			// a single action, so it is a single undo step
			updateBlockAttributes( clientIds, attributesByClientId, true );
		},
		[ menuLocations, updateLocationMenu ]
	);
};

export {
	getOffcanvasMenuItemsClientId,
	getOffcanvasDropdownMenuItems,
	getMenuItemsSource,
	useAssignMenu,
};
