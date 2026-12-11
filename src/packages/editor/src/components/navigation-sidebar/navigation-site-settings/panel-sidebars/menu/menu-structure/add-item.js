import { KubioPopover, MenuItemOptions } from '@kubio/controls';
import { generateItemInitialData } from '@kubio/menu-data';
import { Button, TabPanel } from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { AddItemList, SECTIONS_GROUP } from './add-item-list';

const TABS = [
	{ name: 'site', title: __( 'From site', 'kubio' ) },
	{ name: 'custom', title: __( 'Custom link', 'kubio' ) },
];

const ENTITY_QUERY = { per_page: -1, context: 'edit' };
const FIRST = [ 'page', 'post', 'category', 'post_tag' ];
const NO_GROUPS = [];

const byFirst = ( a, b ) => {
	const ia = FIRST.indexOf( a.key );
	const ib = FIRST.indexOf( b.key );
	return ( ia < 0 ? FIRST.length : ia ) - ( ib < 0 ? FIRST.length : ib );
};

// the groups of entries to add, as Appearance › Menus has them: every post type, then every taxonomy, shown in
// nav menus ( show_in_nav_menus, so a plugin's types come in too: products, product categories … )
const useMenuGroups = () => {
	const { postTypes, taxonomies } = useSelect( ( select ) => {
		const { getPostTypes, getTaxonomies } = select( coreStore );
		return {
			postTypes: getPostTypes( ENTITY_QUERY ),
			taxonomies: getTaxonomies( ENTITY_QUERY ),
		};
	}, [] );

	return useMemo( () => {
		if ( ! postTypes && ! taxonomies ) {
			return NO_GROUPS;
		}
		const toGroups = ( list, kind ) =>
			( list || [] )
				.filter( ( entity ) => entity?.visibility?.show_in_nav_menus )
				.map( ( entity ) => ( {
					key: entity.slug,
					kind,
					title: entity.name,
				} ) )
				.sort( byFirst );
		const types = toGroups( postTypes, 'postType' );
		// the page's sections right after Pages ( the user, 2026-12-03 )
		const pagesAt = types.findIndex( ( { key } ) => key === 'page' );
		types.splice( pagesAt + 1, 0, {
			key: SECTIONS_GROUP,
			kind: 'sections',
			title: __( 'Page sections', 'kubio' ),
		} );
		return [ ...types, ...toGroups( taxonomies, 'taxonomy' ) ];
	}, [ postTypes, taxonomies ] );
};

// the add item popover: a kubio popover like the item edit one ( the cog of an item ), the button opens / closes it.
// Two tabs ( the user, 2026-12-02 ): From site, a search and the type ( Pages first ), a click adds the entry at once
// ( the popover stays open for the next ); Custom link, the link form with its Add item button
const AddItem = ( { items = [], addItems, removeEntry } ) => {
	const [ itemInitialData, setItemInitialData ] = useState(
		generateItemInitialData()
	);
	const buttonRef = useRef( null );
	const popoverRef = useRef( null );

	const closePopover = () => popoverRef.current?.close?.();
	const groups = useMenuGroups();

	// what is in the menu already ( a check on those entries )
	const inMenu = useMemo(
		() =>
			new Set(
				items
					.filter( ( item ) => item.type !== 'custom' )
					.map( ( item ) => `${ item.object }/${ item.objectId }` )
			),
		[ items ]
	);
	const inMenuUrls = useMemo(
		() =>
			items
				.filter( ( item ) => item.type === 'custom' )
				.map( ( item ) => item.url ),
		[ items ]
	);

	const onAdd = ( item ) => {
		addItems( [ { ...item, id: -1 * Date.now(), parent: 0 } ] );
	};

	const onCustomLink = ( nextValue ) => {
		addItems( [ nextValue ] );
		closePopover();
		setItemInitialData( generateItemInitialData() );
	};

	return (
		<div className="kubio-menu-add-item">
			<Button
				ref={ buttonRef }
				className={ 'kubio-button-100' }
				isPrimary
			>
				{ __( 'Add menu item', 'kubio' ) }
			</Button>
			<KubioPopover
				ref={ popoverRef }
				buttonRef={ buttonRef }
				anchorRef={ buttonRef }
				placement="right"
				width={ 320 }
				// not kubio-menu-edit-popover: its content is a fixed 300px, the groups ran past the popover's edge
				className={ 'kubio-options-popover kubio-menu-add-popover' }
				resize={ false }
			>
				<div className="kubio-options-popover-components-wrapper">
					<div className="kubio-menu-add-popover__tabs">
						<TabPanel className="kubio-streched-tabs" tabs={ TABS }>
							{ ( tab ) =>
								tab.name === 'site' ? (
									<AddItemList
										groups={ groups }
										inMenu={ inMenu }
										inMenuUrls={ inMenuUrls }
										onAdd={ onAdd }
										onRemove={ removeEntry }
									/>
								) : (
									<MenuItemOptions
										item={ itemInitialData }
										isAdd={ true }
										withSearch={ false }
										onChange={ onCustomLink }
										afterUpdateClick={ closePopover }
										updateLabel={ __(
											'Add item',
											'kubio'
										) }
									/>
								)
							}
						</TabPanel>
					</div>
				</div>
			</KubioPopover>
		</div>
	);
};

export { AddItem };
