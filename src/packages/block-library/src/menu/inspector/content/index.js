import {
	ContentInspectorControls,
	DataHelperContextFromClientId,
} from '@kubio/inspectors';
import { compose } from '@wordpress/compose';
import NamesOfBlocks from '../../../blocks-list';
import { inspectorMenuIdentifier } from '../../components/inspector-menu-identifier';
import { GeneralOptions } from './general-options';
import { OffScreenOptions } from './offscreen-options';

const ContentComponent = ( {
	menuClientId,
	menuName,
	menuId,
	menuLocation,
	menuItemsClientId,
	offscreenClientId,
	isOffcanvasMenuItems,
	inheritsDropdownMenu,
} ) => {
	return (
		<>
			<>
				<DataHelperContextFromClientId clientId={ menuClientId }>
					<GeneralOptions
						menuId={ menuId }
						location={ menuLocation }
						menuClientId={ menuClientId }
						menuItemsClientId={ menuItemsClientId }
						menuName={ menuName }
						clientId={ offscreenClientId }
						isOffcanvasMenuItems={ isOffcanvasMenuItems }
						inheritsDropdownMenu={ inheritsDropdownMenu }
					/>
				</DataHelperContextFromClientId>
			</>
			{ menuName === NamesOfBlocks.DROPDOWN_MENU && (
				<>
					<DataHelperContextFromClientId
						clientId={ offscreenClientId }
					>
						<OffScreenOptions
							menuId={ menuId }
							location={ menuLocation }
							menuClientId={ menuClientId }
							menuItemsClientId={ menuItemsClientId }
							menuName={ menuName }
							offscreenClientId={ offscreenClientId }
						/>
					</DataHelperContextFromClientId>
				</>
			) }
		</>
	);
};

const ComposedContent = compose( inspectorMenuIdentifier )( ContentComponent );

const Content = ( props ) => {
	return (
		<ContentInspectorControls>
			<ComposedContent { ...props } />
		</ContentInspectorControls>
	);
};

export { Content };
