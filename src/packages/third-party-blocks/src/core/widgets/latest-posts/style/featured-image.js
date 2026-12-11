import { WithDataPathTypes } from '@kubio/core';
import { elementsEnum } from '../settings';
import {
	BordersAndRadiusWithPath,
	BoxShadowWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { __ } from '@wordpress/i18n';

const WidgetImagePanel = () => {
	const widgetImageOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_IMAGE,
	};

	return (
		<KubioPanelBody title={ __( 'Featured Image', 'kubio' ) }>
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...widgetImageOptions }
			/>
			<BoxShadowWithPath path={ 'boxShadow' } { ...widgetImageOptions } />
		</KubioPanelBody>
	);
};

export default WidgetImagePanel;
