import { WithDataPathTypes } from '@kubio/core';
import { elementsEnum } from '../settings';
import { BordersAndRadiusWithPath, BoxShadowWithPath } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

const WidgetItemPanel = () => {
	const widgetItemOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_LIST_ITEM,
	};

	return (
		<PanelBody title={ __( 'Widget List', 'kubio' ) }>
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...widgetItemOptions }
			/>
		</PanelBody>
	);
};

export default WidgetItemPanel;
