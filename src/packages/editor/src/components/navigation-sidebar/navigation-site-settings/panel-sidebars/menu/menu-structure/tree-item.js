import { PopoverOptionsButton, MenuItemOptions } from '@kubio/controls';
import { DeleteItemIcon } from '@kubio/icons';
import { stripTags } from '@kubio/utils';
import {
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	Tooltip,
} from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * What an item links to, as Appearance › Menus shows it on the right of each item: the post type's or the taxonomy's
 * name ( Page, Post, Category … ), Section for a link to an anchor on the site, else Custom Link.
 *
 * @param {Object} item        a menu item
 * @param {string} item.type   post_type, taxonomy or custom
 * @param {string} item.object the post type or taxonomy slug
 * @param {string} item.url    the link
 * @return {string} the label
 */
const useItemTypeLabel = ( { type, object, url = '' } ) =>
	useSelect(
		( select ) => {
			const { getPostType, getTaxonomy, getSite } = select( coreStore );
			if ( type === 'post_type' ) {
				return getPostType( object )?.labels?.singular_name || '';
			}
			if ( type === 'taxonomy' ) {
				return getTaxonomy( object )?.labels?.singular_name || '';
			}
			const siteHost = ( getSite()?.url || '' ).split( '://' ).pop();
			const isSection =
				url.includes( '#' ) &&
				( url.startsWith( '#' ) ||
					( !! siteHost && url.includes( siteHost ) ) );
			return isSection
				? __( 'Section', 'kubio' )
				: __( 'Custom Link', 'kubio' );
		},
		[ type, object, url ]
	);

const TreeItem = ( {
	item: initialItem,
	onItemChange,
	onRemoveItem,
	onTogglePopover,
} ) => {
	const [ item, setItem ] = useState( initialItem );

	useEffect( () => {
		setItem( initialItem );
	}, [ initialItem ] );

	const onChange = ( updates ) => {
		const nexItem = {
			...item,
			...updates,
		};
		setItem( nexItem );
		onItemChange( nexItem );
	};

	const ref = useRef();
	const typeLabel = useItemTypeLabel( item );

	return (
		<div ref={ ref }>
			<Flex className={ 'kubio-inspector-menu-item-content' }>
				<FlexBlock>
					<Tooltip text={ stripTags( item.label ) }>
						<span className={ 'kubio-inspector-menu-item-label' }>
							{ stripTags( item.label ) }
						</span>
					</Tooltip>
				</FlexBlock>
				{ /* faded, as Appearance › Menus ( the user, 2026-12-03 ) */ }
				{ typeLabel && (
					<FlexItem className={ 'kubio-inspector-menu-item-type' }>
						{ typeLabel }
					</FlexItem>
				) }
				<FlexItem className={ 'kubio-inspector-menu-items-settings' }>
					<Flex gap={ 1 }>
						<FlexItem>
							<Button
								className={ 'kubio-inspector-menu-remove-item' }
								isSmall
								iconSize={ 18 }
								onClick={ () => onRemoveItem( item ) }
								icon={ DeleteItemIcon }
							/>
						</FlexItem>
						<FlexItem>
							<PopoverOptionsButton
								iconSize={ 18 }
								popoverClass={ 'kubio-menu-edit-popover' }
								popoverAnchorRef={ ref }
								popupContent={ ( closePopup ) => (
									<MenuItemOptions
										item={ item }
										onChange={ onChange }
										afterUpdateClick={ closePopup }
									/>
								) }
								onPopoverClose={ () =>
									onTogglePopover( false )
								}
								onPopoverOpen={ () => onTogglePopover( true ) }
							/>
						</FlexItem>
					</Flex>
				</FlexItem>
			</Flex>
		</div>
	);
};

export { TreeItem };
