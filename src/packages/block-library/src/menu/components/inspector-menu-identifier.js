import { withHooks } from '@kubio/core';
import { useMemo } from '@wordpress/element';
import _, { filter, find, last } from 'lodash';
import NamesOfBlocks from '../../blocks-list';
import { useMenusLocations } from './menu-provider/menu-hooks';

const { DROPDOWN_MENU, ACCORDION_MENU } = NamesOfBlocks;

const isMenuBlock = ( name ) => {
	return [ DROPDOWN_MENU, ACCORDION_MENU ].indexOf( name ) !== -1;
};

const inspectorMenuIdentifier = withHooks( ( ownProps, select ) => {
	const { getBlockParents, getBlocksByClientId, getBlock, getBlocks } =
		select( 'core/block-editor' );
	const { clientId, name } = ownProps;

	const parents = getBlockParents( clientId );
	const parentBlocks = getBlocksByClientId( parents );

	let menu;
	if ( isMenuBlock( name ) ) {
		menu = getBlock( clientId );
	} else {
		menu = last(
			filter(
				parentBlocks,
				( parent ) => parent?.name && isMenuBlock( parent.name )
			)
		);
	}

	const menuItems = find( menu?.innerBlocks, {
		name: NamesOfBlocks.MENU_ITEMS,
	} );

	const offscreen = find( getBlocks( menu?.clientId ), {
		name: NamesOfBlocks.MENU_OFFSCREEN,
	} );

	const { menuLocations } = useMenusLocations();

	const location = menuItems?.attributes?.location;
	const menuId = location
		? menuLocations
				.filter(
					( { name: locationName } ) => locationName === location
				)
				.map( ( { menu: locationMenu } ) => locationMenu )[ 0 ]
		: menuItems?.attributes?.id;
	const hideSubmenu = _.get( menu, [ 'attributes', 'hideSubmenu' ] );
	return useMemo(
		() => ( {
			menuClientId: menu?.clientId,
			menuLocation: location,
			menuId,
			menuName: menu?.name,
			menuItemsClientId: menuItems?.clientId,
			offscreenClientId: offscreen?.clientId,
			displayPseudoSelectorsDiv: menu?.name === DROPDOWN_MENU,
			hideSubmenu,
		} ),
		[
			menu?.clientId,
			menu?.name,
			location,
			menuId,
			menuItems?.clientId,
			offscreen?.clientId,
			hideSubmenu,
		]
	);
} );

export { inspectorMenuIdentifier };
