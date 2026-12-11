import { useSelect } from '@wordpress/data';
import { NestedSidebar } from '../../../../nested-sidebar';
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { MenuTree } from './menu-structure/menu-tree';
import { AddItem } from './menu-structure/add-item';
import { useCallback } from '@wordpress/element';
import { useMenuBlockEditor } from '@kubio/menu-data';
import { removeItem } from './menu-structure/utils';

const MenuPanel = ( { menu } ) => {
	const {
		setItems,
		items = [],
		isResolving,
		hasResolved,
	} = useMenuBlockEditor( menu.id );

	// the new items at the end, in the order given ( several at once from the Pages / Posts / Categories lists )
	const addItems = useCallback(
		( newItems ) => {
			setItems(
				[
					...items,
					...newItems.map( ( newItem, index ) => ( {
						...newItem,
						order: items.length + index + 1,
					} ) ),
				],
				true
			);
		},
		[ items, setItems ]
	);

	// an entry clicked again in the add popover leaves the menu ( every item of it, its children move up )
	const removeEntry = useCallback(
		( { type, object, objectId, url } ) => {
			// a page section is a custom link: matched by its url ( both forms the page structure toggle writes )
			const sameSection = ( item ) =>
				item.type === 'custom' &&
				( item.url === url || item.url === url.replace( '/#', '#' ) );
			setItems(
				items
					.filter( ( item ) =>
						type === 'custom'
							? sameSection( item )
							: item.type !== 'custom' &&
							  item.object === object &&
							  item.objectId === objectId
					)
					.reduce( removeItem, items ),
				true
			);
		},
		[ items, setItems ]
	);
	// the items card, then the add button under it ( like the Create menu one in Menus )
	return (
		<>
			<PanelBody title={ __( 'Menu Structure', 'kubio' ) }>
				<MenuTree
					menuId={ menu.id }
					items={ items }
					setItems={ setItems }
					isResolving={ isResolving }
					hasResolved={ hasResolved }
				/>
			</PanelBody>
			<AddItem
				items={ items }
				addItems={ addItems }
				removeEntry={ removeEntry }
			/>
		</>
	);
};

export const NestedSidebarMenus = () => {
	const { menus } = useSelect( ( select ) => {
		const { getMenus } = select( 'core' );

		const menusParameters = [ { per_page: -1 } ];

		return {
			menus: getMenus( ...menusParameters ),
		};
	}, [] );
	return (
		<>
			{ menus?.map( ( menu ) => (
				<NestedSidebar
					name={ 'menus/' + menu.id }
					title={ menu.name || __( 'Unnamed menu', 'kubio' ) }
					parent={ 'menus' }
					key={ menu.id }
				>
					<MenuPanel menu={ menu } />
				</NestedSidebar>
			) ) }
		</>
	);
};
