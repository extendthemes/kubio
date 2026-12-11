import {
	ToolbarEffectsPopover,
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { __ } from '@wordpress/i18n';
import { listView, mobile } from '@wordpress/icons';
import NamesOfBlocks from '../../blocks-list';
import { inspectorMenuIdentifier } from '../components/inspector-menu-identifier';
import { GeneralOptions } from '../inspector/content/general-options';
import { OffScreenOptions } from '../inspector/content/offscreen-options';
import { DropDownMenuEffects } from '../inspector/style/drop-down-menu-effects';
import { MainMenuButtonsStyle } from '../inspector/style/main-menu-buttons';

const ToolbarControls_ = ( {
	menuId,
	menuLocation,
	menuClientId,
	menuItemsClientId,
	menuName,
	offscreenClientId,
	isOffcanvasMenuItems,
	inheritsDropdownMenu,
} ) => {
	// the offscreen ( mobile ) menu and the main menu effect exist only for the dropdown menu, like in the sidebar
	const isDropdownMenu = menuName === NamesOfBlocks.DROPDOWN_MENU;

	const menuProps = {
		menuId,
		location: menuLocation,
		menuClientId,
		menuItemsClientId,
		menuName,
		offscreenClientId,
		withPanel: false,
	};

	return (
		<>
			<ToolbarRegion name="content">
				<ToolbarPopover
					icon={ listView }
					label={ __( 'Menu items', 'kubio' ) }
				>
					<DataHelperContextFromClientId clientId={ menuClientId }>
						<GeneralOptions
							{ ...menuProps }
							clientId={ offscreenClientId }
							isOffcanvasMenuItems={ isOffcanvasMenuItems }
							inheritsDropdownMenu={ inheritsDropdownMenu }
						/>
					</DataHelperContextFromClientId>
				</ToolbarPopover>

				{ isDropdownMenu && !! offscreenClientId && (
					<ToolbarPopover
						icon={ mobile }
						label={ __( 'Mobile menu options', 'kubio' ) }
					>
						<DataHelperContextFromClientId
							clientId={ offscreenClientId }
						>
							<OffScreenOptions { ...menuProps } />
						</DataHelperContextFromClientId>
					</ToolbarPopover>
				) }
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					<DataHelperContextFromClientId clientId={ menuClientId }>
						<MainMenuButtonsStyle
							{ ...menuProps }
							basicOnly={ true }
						/>
					</DataHelperContextFromClientId>
				</ToolbarStylePopover>

				{ isDropdownMenu && (
					<ToolbarEffectsPopover
						label={ __( 'Hover effect', 'kubio' ) }
					>
						<DataHelperContextFromClientId
							clientId={ menuClientId }
						>
							<DropDownMenuEffects { ...menuProps } />
						</DataHelperContextFromClientId>
					</ToolbarEffectsPopover>
				) }
			</ToolbarRegion>
		</>
	);
};

const ToolbarControls = inspectorMenuIdentifier( ToolbarControls_ );

const Toolbar = toolbarFactory( ( { clientId, name } ) => {
	return <ToolbarControls clientId={ clientId } name={ name } />;
} );

export { Toolbar };
