import {
	useUndoTrapDispatch,
	withRedirectSelectionToParent,
	withStyledElements,
	useGroupDispatch,
} from '@kubio/core';
import { compose } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useEffect, useMemo } from '@wordpress/element';
import { inspectorMenuIdentifier } from '../components/inspector-menu-identifier';
import { MenuProvider } from '../components/menu-provider';
import { useDetectMenuLocation } from '../components/menu-provider/menu-hooks';
import { Content } from '../inspector/content';
import NamesOfBlocks from '../../blocks-list';
import _ from 'lodash';
import { findBlockByName } from '@kubio/utils';

const MenuEditComponent = ( props ) => {
	const {
		attributes,
		setAttributes,
		StyledElements,
		clientId,
		menuClientId,
		isSelected,
		displayPseudoSelectorsDiv,
		hideSubmenu,
	} = props;
	const { location, id } = attributes;
	const detectedLocation = useDetectMenuLocation( clientId, location );
	const currentLocation = location || detectedLocation;

	const { getBlockParents, getBlock, getBlockRootClientId } = useSelect(
		( select ) => {
			const { getBlockParents, getBlock, getBlockRootClientId } =
				select( 'core/block-editor' );

			return {
				getBlockParents,
				getBlock,
				getBlockRootClientId,
			};
		},
		[]
	);

	const applyUndoTrap = useUndoTrapDispatch();
	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );
	const applyGroupDispatch = useGroupDispatch();

	const onChangeMenuId = useCallback(
		( nextId ) => {
			nextId = parseInt( nextId ) || 0;
			applyGroupDispatch( () => {
				setAttributes( {
					id: nextId,
				} );
				const menuParentBlock = getBlock(
					getBlockRootClientId( clientId )
				);
				if ( menuParentBlock.name === NamesOfBlocks.DROPDOWN_MENU ) {
					const offcanvasMenuItemsClientId =
						getOffcanvasMenuItemsClientId( menuParentBlock );
					updateBlockAttributes( offcanvasMenuItemsClientId, {
						id: nextId,
					} );
				}
			} );
		},
		[ setAttributes ]
	);

	useEffect( () => {
		if ( ! location ) {
			const menuParentBlock = getBlock(
				getBlockRootClientId( clientId )
			);
			if ( menuParentBlock.name === NamesOfBlocks.ACCORDION_MENU ) {
				const blockParents = getBlockParents( clientId ).map( ( id ) =>
					getBlock( id )
				);

				const isInsideOffcanvas = blockParents.find(
					( block ) => block.name === NamesOfBlocks.MENU_OFFSCREEN
				);

				//If the menu items is inside offcanvas let the parent dropdown menu items set the location for it to be same for both
				if ( isInsideOffcanvas ) {
					return;
				}
			}
			//also update in the offcanvas if the menu is accordion and it does not have a dropdown menu as parent
			//for the offcanvas check if the parent is dropdown and if it's not do not set location
			if ( detectedLocation ) {
				applyUndoTrap( () =>
					// use the updateBlockAttributes action ( promise ) so we can properly trap it
					updateBlockAttributes( clientId, {
						location: detectedLocation,
					} )
				);

				if ( menuParentBlock.name === NamesOfBlocks.DROPDOWN_MENU ) {
					const offcanvasMenuItemsClientId =
						getOffcanvasMenuItemsClientId( menuParentBlock );
					if ( offcanvasMenuItemsClientId ) {
						applyUndoTrap( () =>
							// use the updateBlockAttributes action ( promise ) so we can properly trap it
							updateBlockAttributes( offcanvasMenuItemsClientId, {
								location: detectedLocation,
							} )
						);
					}
				}
			}
		}
	}, [
		applyUndoTrap,
		clientId,
		detectedLocation,
		location,
		updateBlockAttributes,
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
				<Content />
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

const getOffcanvasMenuItemsClientId = ( dropDownBlock ) => {
	const offcanvasAccordionBlock = findBlockByName(
		dropDownBlock,
		NamesOfBlocks.ACCORDION_MENU
	);
	if ( ! offcanvasAccordionBlock ) {
		return null;
	}
	const offcanvasMenuItemsClientId = _.get( offcanvasAccordionBlock, [
		'innerBlocks',
		'0',
		'clientId',
	] );

	return offcanvasMenuItemsClientId;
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
