import { STORE_KEY } from '@kubio/constants';
import {
	GutentagSelectControl,
	HorizontalAlignControlWithPath,
	InputControl,
	ToggleControlWithPath,
	UIUtils,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { BaseControl, Button } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../../blocks-list';
import { PanelWrapper } from '../../../common/components/panel-wrapper';
import { ElementsEnum } from '../../menu-items-elements';
import { useAssignMenu } from '../../menu-items/menu-assignment';
const { horizontalAlignFlexOptions } = UIUtils;

// the offscreen ( mobile ) menu of a dropdown menu can use the dropdown menu
const SAME_AS_MAIN_MENU = 'same-as-main-menu';

const GeneralOptions_ = ( {
	menuId,
	location,
	menuClientId,
	menuItemsClientId,
	menuName,
	isOffcanvasMenuItems = false,
	inheritsDropdownMenu = false,
	withPanel = true,
} ) => {
	const { menus } = useSelect( ( select ) => {
		const { getMenus, isResolving, hasFinishedResolution } =
			select( 'core' );
		const menusParameters = [ { per_page: -1 } ];

		return {
			menus: getMenus( ...menusParameters ),
			isResolvingMenus: isResolving( 'getMenus', menusParameters ),
			hasResolvedMenus: hasFinishedResolution(
				'getMenus',
				menusParameters
			),
		};
	} );
	const assignMenu = useAssignMenu();
	const { updateBlockAttributes } = useDispatch( 'core/block-editor' );
	const { selectBlock } = useDispatch( 'core/block-editor' );
	const [ newMenuName, setNewMenuName ] = useState( '' );
	const onMenuIdChange = ( nextMenuId ) => {
		if ( nextMenuId === SAME_AS_MAIN_MENU ) {
			updateBlockAttributes( menuItemsClientId, { id: 0, location: '' } );
			selectBlock( menuClientId );
			return;
		}

		assignMenu( {
			menuItemsClientId,
			menuId: nextMenuId,
			location,
		} );
		selectBlock( menuClientId );
	};

	const { saveMenu } = useDispatch( 'core' );
	const { openNestedSidebar } = useDispatch( STORE_KEY ) || {};

	const openMenuStructure = () => {
		if ( ! openNestedSidebar ) {
			return;
		}
		openNestedSidebar( 'site-settings', `menus/${ menuId }` );
	};

	const createMenu = async () => {
		const menu = await saveMenu( { name: newMenuName } );
		if ( ! menu ) {
			return;
		}

		// the new menu is also added to the location if the location has no menu
		assignMenu( {
			menuItemsClientId,
			menuId: menu.id,
			location,
		} );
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

	if ( isOffcanvasMenuItems ) {
		menuOptions = [
			{
				value: SAME_AS_MAIN_MENU,
				label: __( 'Same as main menu', 'kubio' ),
			},
			...menuOptions,
		];
	} else if ( ! menuId ) {
		menuOptions = [
			{ value: 0, label: __( 'Select Menu', 'kubio' ) },
			...menuOptions,
		];
	}

	const selectedMenu = inheritsDropdownMenu ? SAME_AS_MAIN_MENU : menuId;

	return (
		<PanelWrapper
			withPanel={ withPanel }
			title={ __( 'General Options', 'kubio' ) }
		>
			<BaseControl>
				{ hasMenus && (
					<GutentagSelectControl
						label={ __( 'Menu', 'kubio' ) }
						options={ menuOptions }
						value={ selectedMenu }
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

			{ openNestedSidebar && (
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
		</PanelWrapper>
	);
};

const GeneralOptions = withComputedData()( GeneralOptions_ );

export { GeneralOptions };
