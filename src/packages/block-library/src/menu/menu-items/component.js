import {
	useUndoTrapDispatch,
	withRedirectSelectionToParent,
	withStyledElements,
} from '@kubio/core';
import { compose } from '@wordpress/compose';
import { dispatch, useSelect } from '@wordpress/data';
import { useCallback, useEffect } from '@wordpress/element';
import { inspectorMenuIdentifier } from '../components/inspector-menu-identifier';
import { MenuProvider } from '../components/menu-provider';
import { useDetectMenuLocation } from '../components/menu-provider/menu-hooks';
import { Content } from '../inspector/content';
import {
	getMenuItemsSource,
	getOffcanvasDropdownMenuItems,
	getOffcanvasMenuItemsClientId,
	useAssignMenu,
} from './menu-assignment';

const MenuEditComponent = ( props ) => {
	const {
		attributes,
		StyledElements,
		clientId,
		menuClientId,
		isSelected,
		displayPseudoSelectorsDiv,
		hideSubmenu,
	} = props;
	// the offscreen menu items of a dropdown menu use the dropdown menu while they have no menu of their own
	const inheritedAttributes = useSelect(
		( select ) => {
			const dropdownMenuItems = getOffcanvasDropdownMenuItems(
				clientId,
				select( 'core/block-editor' )
			);

			if ( ! dropdownMenuItems ) {
				return null;
			}

			return {
				id: dropdownMenuItems.attributes?.id || 0,
				location: dropdownMenuItems.attributes?.location || '',
			};
		},
		[ clientId ]
	);
	const isOffcanvasMenuItems = !! inheritedAttributes;
	const { location, id } = getMenuItemsSource(
		attributes,
		inheritedAttributes
	);

	const detectedLocation = useDetectMenuLocation( clientId, location );
	// the detected location is used only until the menu items get their own menu
	const currentLocation =
		location || ( id || isOffcanvasMenuItems ? '' : detectedLocation );

	const applyUndoTrap = useUndoTrapDispatch();
	const assignMenu = useAssignMenu();

	const onChangeMenuId = useCallback(
		( nextId ) => {
			assignMenu( {
				menuItemsClientId: clientId,
				menuId: nextId,
				location,
			} );
		},
		[ assignMenu, clientId, location ]
	);

	// a new menu starts from the location detected from where it is inserted ( e.g. header or footer ): it follows
	// that location ( id stays 0 ) until a menu is explicitly set
	useEffect( () => {
		if ( location || id || isOffcanvasMenuItems || ! detectedLocation ) {
			return;
		}

		applyUndoTrap( () =>
			// use the updateBlockAttributes action ( promise ) so we can properly trap it
			dispatch( 'core/block-editor' ).updateBlockAttributes( clientId, {
				location: detectedLocation,
			} )
		);
	}, [
		applyUndoTrap,
		clientId,
		detectedLocation,
		id,
		isOffcanvasMenuItems,
		location,
	] );

	const content = (
		<MenuProvider
			menuClientId={ menuClientId }
			location={ currentLocation }
			id={ id }
			onChangeMenuId={ onChangeMenuId }
			clientId={ clientId }
			displayPseudoSelectorsDiv={ displayPseudoSelectorsDiv }
			hideSubmenu={ hideSubmenu }
		/>
	);

	if ( isSelected ) {
		return (
			<>
				{ /* the menu is found from these: without them the options had no data helper and crashed */ }
				<Content clientId={ clientId } name={ props.name } />
				<StyledElements.Outer>{ content }</StyledElements.Outer>
			</>
		);
	}

	return (
		<div className="kubio-menu kubio-block-wrapper wp-block-kubio-menu-items">
			{ content }
		</div>
	);
};

const menuItemsCompose = compose(
	inspectorMenuIdentifier,
	withStyledElements(),
	withRedirectSelectionToParent( {
		skipKubioEditorCheck: true,
		shouldIgnore: ( currentBlock, ownProps ) => {
			return ownProps.menuId ? false : true;
		},
	} )
);

const MenuEdit = menuItemsCompose( MenuEditComponent );

export { MenuEdit as edit, getOffcanvasMenuItemsClientId };
