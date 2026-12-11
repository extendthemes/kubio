import { useMenusLocations } from '@kubio/menu-data';
import { useSelect } from '@wordpress/data';
import _ from 'lodash';

const useOnMenuItemsWithoutHomeAndBlog = () => {
	const { menuLocations } = useMenusLocations();
	const menuItemsLabels = useSelect( ( select ) => {
		const { getEditedEntityRecord } = select( 'core' );
		const primaryMenuId = menuLocations?.find?.(
			( location ) => location?.name === 'header-menu'
		)?.menu;
		const menu = getEditedEntityRecord( 'kubio', 'menu', primaryMenuId );
		// eslint-disable-next-line @wordpress/no-unused-vars-before-return -- the call starts the site record resolver, moving it would change when that fetch starts
		const siteData = getEditedEntityRecord( 'root', 'site' );
		if ( _.isEmpty( menu ) ) {
			return null;
		}
		const content = menu.data;
		const parsedContent = JSON.parse( content );
		const frontPageId = parseInt( siteData?.page_on_front );
		const blogPageId = parseInt( siteData?.page_for_posts );
		const menuItems = parsedContent.items;
		const menuItemsWithoutBlogAndHome = menuItems.filter( ( item ) => {
			if ( item.type !== 'post_type' ) {
				return true;
			}
			if (
				item.objectId === frontPageId ||
				item.objectId === blogPageId
			) {
				return false;
			}

			return true;
		} );
		const menuItemsWithoutBlogAndHomeLabels =
			menuItemsWithoutBlogAndHome.map( ( item ) => {
				return item.label;
			} );
		return menuItemsWithoutBlogAndHomeLabels;
	}, [] );

	return { menuItemsLabels };
};

export { useOnMenuItemsWithoutHomeAndBlog };
