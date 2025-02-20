import { WithDataPathTypes } from '@kubio/core';
import { elementsEnum } from '../settings';
import { BordersAndRadiusWithPath, BoxShadowWithPath } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

const WidgetImagePanel = () => {
	const widgetImageOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_IMAGE,
	};

	return (
		<PanelBody title={ __( 'Featured Image', 'kubio' ) }>
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...widgetImageOptions }
			/>
			<BoxShadowWithPath path={ 'boxShadow' } { ...widgetImageOptions } />
		</PanelBody>
	);
};

export default WidgetImagePanel;
