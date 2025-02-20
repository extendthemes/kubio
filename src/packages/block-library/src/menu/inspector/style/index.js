import {
	DataHelperContextFromClientId,
	StyleInspectorControls,
} from '@kubio/inspectors';
import { compose } from '@wordpress/compose';
import NamesOfBlocks from '../../../blocks-list';
import { inspectorMenuIdentifier } from '../../components/inspector-menu-identifier';
import { DropDownMenuEffects } from './drop-down-menu-effects';
import { MainMenuButtonsStyle } from './main-menu-buttons';
import { SubMenuButtonsStyle } from './sub-menu-buttons';

const StyleComponent = ( {
	menuClientId,
	menuName,
	menuId,
	menuLocation,
	menuItemsClientId,
	offscreenClientId,
} ) => {
	return (
		<>
			<DataHelperContextFromClientId clientId={ menuClientId }>
				<MainMenuButtonsStyle
					menuId={ menuId }
					location={ menuLocation }
					menuClientId={ menuClientId }
					menuItemsClientId={ menuItemsClientId }
					menuName={ menuName }
					offscreenClientId={ offscreenClientId }
				/>
				{ menuName === NamesOfBlocks.DROPDOWN_MENU && (
					<DropDownMenuEffects
						menuId={ menuId }
						location={ menuLocation }
						menuClientId={ menuClientId }
						menuItemsClientId={ menuItemsClientId }
						menuName={ menuName }
						offscreenClientId={ offscreenClientId }
					/>
				) }
				<SubMenuButtonsStyle
					menuId={ menuId }
					location={ menuLocation }
					menuClientId={ menuClientId }
					menuItemsClientId={ menuItemsClientId }
					menuName={ menuName }
					offscreenClientId={ offscreenClientId }
				/>
			</DataHelperContextFromClientId>
		</>
	);
};

const StyleComponentComposed = compose( inspectorMenuIdentifier )(
	StyleComponent
);

const Style = ( props ) => {
	return (
		<StyleInspectorControls>
			<StyleComponentComposed { ...props } />
		</StyleInspectorControls>
	);
};

export { Style };
