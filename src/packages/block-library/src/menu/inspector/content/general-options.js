import {
	GutentagSelectControl,
	HorizontalAlignControlWithPath,
	InputControl,
	ToggleControlWithPath,
	UIUtils,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { useMenusLocations } from '@kubio/menu-data';
import { STORE_KEY } from '@kubio/constants';
import { BaseControl, Button, PanelBody } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { isFunction, isEmpty } from 'lodash';
import NamesOfBlocks from '../../../blocks-list';
import { ElementsEnum } from '../../menu-items-elements';
import { getOffcanvasMenuItemsClientId } from '../../menu-items/component';
import { useGroupDispatch } from '@kubio/core';
import _ from 'lodash';
const { horizontalAlignFlexOptions } = UIUtils;

const GeneralOptions_ = ( {
	menuId,
	location,
	computed,
	menuClientId,
	menuName,
} ) => {
	const { menuItemsDataHelper } = computed;
	const { menus, getBlock, getBlockParents } = useSelect( ( select ) => {
		const { getMenus, isResolving, hasFinishedResolution } =
			select( 'core' );
		const { getBlock, getBlockParents } = select( 'core/block-editor' );
		const menusParameters = [ { per_page: -1 } ];

		return {
			getBlock,
			getBlockParents,
			menus: getMenus( ...menusParameters ),
			isResolvingMenus: isResolving( 'getMenus', menusParameters ),
			hasResolvedMenus: hasFinishedResolution(
				'getMenus',
				menusParameters
			),
		};
	} );
	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );
	const { updateLocationMenu } = useMenusLocations();
	const { selectBlock } = useDispatch( 'core/block-editor' );
	const [ newMenuName, setNewMenuName ] = useState( '' );
	const applyGroupDispatch = useGroupDispatch();
	const onMenuIdChange = ( nextMenuId ) => {
		nextMenuId = parseInt( nextMenuId );
		if ( ! isEmpty( location ) ) {
			updateLocationMenu( location, nextMenuId );
		} else {
			const menuClientBlock = getBlock( menuClientId );
			//also update the menu items from the offcanvas accordion menu
			if ( menuClientBlock?.name === NamesOfBlocks.DROPDOWN_MENU ) {
				const offcanvasMenuItemsClientId =
					getOffcanvasMenuItemsClientId( menuClientBlock );
				applyGroupDispatch( () => {
					menuItemsDataHelper.setAttribute( 'id', nextMenuId );
					if ( offcanvasMenuItemsClientId ) {
						updateBlockAttributes( offcanvasMenuItemsClientId, {
							id: nextMenuId,
						} );
					}
				} );

				//we check if the accordion menu from offcanvas inside the dropdown is changed to also update the dropdown parent
			} else {
				const blockParents = getBlockParents( menuClientId ).map(
					( id ) => getBlock( id )
				);
				const dropdownMenuParentBlock = blockParents.find(
					( block ) => block.name === NamesOfBlocks.DROPDOWN_MENU
				);
				if ( dropdownMenuParentBlock ) {
					//also update the dropdown menu id if this menu items is inside the offcanvas accordion item
					const dropdownMenuItemsClientId = _.get(
						dropdownMenuParentBlock,
						[ 'innerBlocks', '0', 'clientId' ]
					);
					applyGroupDispatch( () => {
						menuItemsDataHelper.setAttribute( 'id', nextMenuId );
						if ( dropdownMenuItemsClientId ) {
							updateBlockAttributes( dropdownMenuItemsClientId, {
								id: nextMenuId,
							} );
						}
					} );

					//if the accordion does not have dropdown menu just update the id. FOr example if you insert the accordion
					//menu inside a column directly in the section not inside the offcanvas
				} else {
					menuItemsDataHelper.setAttribute( 'id', nextMenuId );
				}
			}
		}
		selectBlock( menuClientId );
	};

	const { saveMenu } = useDispatch( 'core' );
	const { openSidebar } = useDispatch( STORE_KEY ) || {};
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );

	const openMenuStructure = () => {
		clearSelectedBlock();
		setTimeout( () => {
			if ( isFunction( openSidebar ) ) {
				openSidebar( `document/menus-settings/menu-${ menuId }` );
			}
		}, 500 );
	};

	const createMenu = async () => {
		const menu = await saveMenu( { name: newMenuName } );
		menuItemsDataHelper.setAttribute( 'id', parseInt( menu.id ) );

		// add our new menu to this menu location.
		if ( ! isEmpty( location ) ) {
			updateLocationMenu( location, parseInt( menu.id ) );
		}
	};

	let menuOptions = useMemo(
		() =>
			menus?.map( ( menu ) => ( {
				value: menu.id,
				label: menu.name,
			} ) ) || [],
		[ menus ]
	);

	let hasMenus = true;

	if ( menuOptions.length < 1 ) {
		hasMenus = false;
	}

	if ( ! menuId ) {
		menuOptions = [
			{ value: 0, label: __( 'Select Menu', 'kubio' ) },
			...menuOptions,
		];
	}

	return (
		<PanelBody title={ __( 'General Options', 'kubio' ) }>
			<BaseControl>
				{ hasMenus && (
					<GutentagSelectControl
						label={ __( 'Menu', 'kubio' ) }
						options={ menuOptions }
						value={ menuId }
						onChange={ onMenuIdChange }
					/>
				) }
				{ ! hasMenus && (
					<InputControl
						label={ __( 'Menu name', 'kubio' ) }
						value={ newMenuName }
						onChange={ setNewMenuName }
						placeholder={ __( 'Please set a name', 'kubio' ) }
					/>
				) }
			</BaseControl>

			{ openSidebar && (
				<BaseControl>
					{ hasMenus && (
						<Button
							onClick={ openMenuStructure }
							isPrimary
							className={ 'kubio-button-100' }
						>
							{ __( 'Edit menu structure', 'kubio' ) }
						</Button>
					) }

					{ ! hasMenus && (
						<Button
							onClick={ createMenu }
							isPrimary
							className={ 'kubio-button-100' }
						>
							{ __( 'Create menu', 'kubio' ) }
						</Button>
					) }
				</BaseControl>
			) }

			{ menuName === NamesOfBlocks.DROPDOWN_MENU && (
				<HorizontalAlignControlWithPath
					path="justifyContent"
					label={ __( 'Button align', 'kubio' ) }
					options={ horizontalAlignFlexOptions }
					type={ WithDataPathTypes.STYLE }
					style={ ElementsEnum.MAIN_MENU_UL }
				/>
			) }

			<ToggleControlWithPath
				path="hideSubmenu"
				label={ __( 'Show only first level', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
			/>
		</PanelBody>
	);
};

const useComputed = ( dataHelper, ownProps ) => {
	const menuItemsDataHelper = dataHelper.withClientId(
		ownProps.menuItemsClientId
	);

	return { menuItemsDataHelper };
};

const GeneralOptions = withComputedData( useComputed )( GeneralOptions_ );

export { GeneralOptions };
