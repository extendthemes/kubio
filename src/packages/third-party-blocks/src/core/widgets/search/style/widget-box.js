import {
	ColorWithPath,
	SeparatorHorizontalLine,
	HorizontalTextAlign,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { WIDGET_BOX_ELEMENT_NAME } from '../../const';
import {
	WidgetBoxBackground,
	WidgetBoxBorderAndShadow,
	WidgetBoxHorizontalAlign,
} from '../../widget-box-style';
import { elementsEnum } from '../settings';

const WidgetBoxPanel = ( props ) => {
	return (
		<PanelBody title={ __( 'Widget Box', 'kubio' ) }>
			<WidgetBoxBackground />

			<SeparatorHorizontalLine />

			<WidgetBoxBorderAndShadow />
		</PanelBody>
	);
};

export default WidgetBoxPanel;
