import { WithDataPathTypes } from '@kubio/core';
import { elementsEnum } from '../settings';
import { BordersAndRadiusWithPath, KubioPanelBody } from '@kubio/controls';
import { __ } from '@wordpress/i18n';

const WidgetItemPanel = () => {
	const widgetItemOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_LIST_ITEM,
	};

	return (
		<KubioPanelBody title={ __( 'Widget List', 'kubio' ) }>
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...widgetItemOptions }
			/>
		</KubioPanelBody>
	);
};

export default WidgetItemPanel;
