import {
	ContentInspectorControls,
	DataHelperContextFromClientId,
} from '@kubio/inspectors';
import { compose } from '@wordpress/compose';
import IconProperties from '../../../../icon/inspector/content/icon-properties';
import { inspectorMenuIdentifier } from '../../../components/inspector-menu-identifier';
import { OffScreenOptions } from '../../../inspector/content/offscreen-options';
import { ElementsEnum } from '../../elements';

const ContentComponent = ( {
	menuClientId,
	menuName,
	menuId,
	menuLocation,
	menuItemsClientId,
	offscreenClientId,
} ) => {
	return (
		<DataHelperContextFromClientId clientId={ offscreenClientId }>
			<IconProperties
				withAlignControl={ true }
				withLinkControl={ false }
				styledContainer={ ElementsEnum.ALIGN }
				path={ 'icon' }
			/>
			<OffScreenOptions
				menuId={ menuId }
				location={ menuLocation }
				menuClientId={ menuClientId }
				menuItemsClientId={ menuItemsClientId }
				menuName={ menuName }
				clientId={ offscreenClientId }
			/>
		</DataHelperContextFromClientId>
	);
};

const ContentComposed = compose( inspectorMenuIdentifier )( ContentComponent );

const Content = ( props ) => {
	return (
		<ContentInspectorControls>
			<ContentComposed { ...props } />
		</ContentInspectorControls>
	);
};

export { Content };
