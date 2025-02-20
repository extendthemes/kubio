import { SeparatorHorizontalLine } from '@kubio/controls';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	WidgetBoxBackground,
	WidgetBoxBorderAndShadow,
	WidgetBoxHorizontalAlign,
} from '../../widget-box-style';
import { elementsEnum } from '../settings';

const WidgetBoxPanel = () => {
	return (
		<PanelBody title={ __( 'Widget Box', 'kubio' ) }>
			<WidgetBoxBackground />

			<SeparatorHorizontalLine />

			<WidgetBoxBorderAndShadow />

			<WidgetBoxHorizontalAlign
				styledElement={ elementsEnum.WIDGET_ALIGN_HOLDER }
			/>
		</PanelBody>
	);
};

export default WidgetBoxPanel;
