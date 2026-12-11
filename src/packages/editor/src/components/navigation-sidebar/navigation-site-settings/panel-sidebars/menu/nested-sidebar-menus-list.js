import { Spinner } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import {
	NestedSidebar,
	NestedSidebarLink,
	ROOT_SIDEBAR,
} from '../../../../nested-sidebar';
import { CreateMenuButton } from './create-menu-button';

const MENUS_QUERY = { per_page: -1 };

export const NestedSidebarMenusList = () => {
	const { menus, isLoading } = useSelect( ( select ) => {
		const { getMenus, hasFinishedResolution } = select( 'core' );

		return {
			menus: getMenus( MENUS_QUERY ),
			isLoading: ! hasFinishedResolution( 'getMenus', [ MENUS_QUERY ] ),
		};
	}, [] );

	return (
		<NestedSidebar
			name="menus"
			title={ __( 'Menus', 'kubio' ) }
			parent={ ROOT_SIDEBAR }
		>
			{ /* a card like the menu links: loading, or no menus yet */ }
			{ isLoading && (
				<div className="kubio-nested-sidebar-message">
					<Spinner />
					{ __( 'Loading menus…', 'kubio' ) }
				</div>
			) }
			{ ! isLoading && ! menus?.length && (
				<div className="kubio-nested-sidebar-message">
					{ __( 'No menus yet', 'kubio' ) }
				</div>
			) }
			{ menus?.map( ( menu ) => (
				<NestedSidebarLink
					name={ 'menus/' + menu.id }
					label={ menu.name || __( 'Unnamed menu', 'kubio' ) }
					key={ menu.id }
				/>
			) ) }
			<CreateMenuButton disabled={ isLoading } />
		</NestedSidebar>
	);
};
