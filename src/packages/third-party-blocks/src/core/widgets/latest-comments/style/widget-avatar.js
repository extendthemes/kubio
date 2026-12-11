import {
	BordersAndRadiusWithPath,
	RangeWithUnitWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import { elementsEnum } from '../settings';

const WidgetBoxPanel = () => {
	const widgetAvatarOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_AVATAR,
	};

	return (
		<KubioPanelBody title={ __( 'Widget Avatar', 'kubio' ) }>
			<RangeWithUnitWithPath
				label={ __( 'Image size', 'kubio' ) }
				path={ [ 'width', 'height' ] }
				min={ 0 }
				max={ 100 }
				{ ...widgetAvatarOptions }
			/>
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...widgetAvatarOptions }
			/>
		</KubioPanelBody>
	);
};

export default WidgetBoxPanel;
