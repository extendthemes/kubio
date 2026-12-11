import { generateItemInitialData } from '@kubio/menu-data';
import { ucwords } from '@kubio/utils';
import { Button, Tooltip } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useCallback, useEffect, useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { menu } from '@wordpress/icons';
import { get } from 'lodash';
import { useSectionListMenuContext } from '../menu-context';
import { CreateMenuPopover } from './create-menu-popover';
import { useCurrentPageURL } from '../../../../../hooks/use-current-page-url';

const MenuToggleIcon = ( {
	clientId,
	containerRef,
	onPopoverVisibilityChange,
} ) => {
	const [ isPopoverVisible, setIsPopoverVisibleBase ] = useState( false );
	const [ addOnUpdate, setAddOnUpdate ] = useState( false );
	const {
		exists: menuExists,
		items,
		setItems,
		hasResolved: menuHasResolved,
	} = useSectionListMenuContext();

	const setIsPopoverVisible = useCallback(
		( visible ) => {
			setIsPopoverVisibleBase( visible );
			if ( onPopoverVisibilityChange ) {
				onPopoverVisibilityChange( visible );
			}
		},
		[ onPopoverVisibilityChange ]
	);

	const { anchor, label } = useSelect(
		( select ) => {
			const { getBlock } = select( 'core/block-editor' );
			const block = getBlock( clientId );

			const sectionAnchor = get( block, 'attributes.anchor' );

			const sectionLabel =
				get( block, 'attributes.attrs.name' ) ||
				__( 'Section', 'kubio' );

			return {
				anchor: '#' + sectionAnchor || '',
				label: ucwords( sectionLabel ),
			};
		},
		[ clientId ]
	);

	const currentPageURL = useCurrentPageURL();

	const menuItems = useMemo(
		() => ( Array.isArray( items ) ? items : [] ),
		[ items ]
	);

	const sectionMenuItems = useMemo( () => {
		if ( ! menuExists ) {
			return [];
		}
		const filteredItems = menuItems.filter(
			( { url } ) =>
				url === `${ currentPageURL }/${ anchor }` ||
				url === `${ currentPageURL }${ anchor }`
		);

		if ( filteredItems.length ) {
			return filteredItems;
		}

		return [];
	}, [ menuExists, menuItems, currentPageURL, anchor ] );

	useEffect( () => {
		if ( addOnUpdate && menuExists && menuHasResolved ) {
			setItems(
				[
					{
						...generateItemInitialData(),
						label,
						url: `${ currentPageURL }/${ anchor }`,
					},
				],
				true
			);
			setAddOnUpdate( false );
		}
	}, [
		addOnUpdate,
		anchor,
		currentPageURL,
		label,
		menuExists,
		menuHasResolved,
		setItems,
	] );

	const changeMenuVisibility = useCallback( () => {
		if ( sectionMenuItems.length ) {
			const sectionMenuItemsIds = sectionMenuItems.map(
				( { id } ) => id
			);
			const newItems = menuItems.filter(
				( menuItem ) =>
					sectionMenuItemsIds.indexOf( menuItem.id ) === -1
			);

			setItems( [ ...newItems ], true );
		} else {
			const order =
				Math.max.apply(
					null,
					menuItems
						.filter( ( { parent } ) => parent === 0 )
						.map( ( { order: itemOrder } ) => itemOrder )
						.filter( Boolean )
				) + 1;
			setItems(
				[
					...menuItems,
					{
						...generateItemInitialData(),
						label,
						url: `${ currentPageURL }/${ anchor }`,
						order,
					},
				],
				true
			);
		}
	}, [
		anchor,
		currentPageURL,
		label,
		menuItems,
		sectionMenuItems,
		setItems,
	] );

	const toggleMenuVisibility = useCallback( () => {
		if ( ! menuExists ) {
			setIsPopoverVisible( true );
		} else {
			changeMenuVisibility();
		}
	}, [ menuExists, setIsPopoverVisible, changeMenuVisibility ] );

	const afterMenuCreation = () => {
		setAddOnUpdate( true );
		setIsPopoverVisible( false );
	};

	const isOnMenu = sectionMenuItems.length > 0;

	return (
		<>
			<Tooltip
				text={
					isOnMenu
						? __( 'Remove from menu', 'kubio' )
						: __( 'Add to menu', 'kubio' )
				}
				placement="top-end"
			>
				<Button
					isSmall
					onClick={ () => toggleMenuVisibility() }
					icon={ menu }
					isPressed={ isOnMenu }
					className={ 'icon-menu' }
				/>
			</Tooltip>
			{ isPopoverVisible && (
				<CreateMenuPopover
					containerRef={ containerRef?.current }
					afterMenuCreation={ afterMenuCreation }
					onClose={ () => setIsPopoverVisible( false ) }
				/>
			) }
		</>
	);
};

export { MenuToggleIcon };
