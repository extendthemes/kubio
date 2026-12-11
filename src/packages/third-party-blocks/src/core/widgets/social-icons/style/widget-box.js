import { SeparatorHorizontalLine, KubioPanelBody } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import {
	WidgetBoxBackground,
	WidgetBoxBorderAndShadow,
	WidgetBoxHorizontalAlign,
} from '../../widget-box-style';
import { elementsEnum } from '../settings';

const WidgetBoxPanel = () => {
	return (
		<KubioPanelBody title={ __( 'Widget Box', 'kubio' ) }>
			<WidgetBoxBackground />

			<SeparatorHorizontalLine />

			<WidgetBoxBorderAndShadow />

			<WidgetBoxHorizontalAlign
				styledElement={ elementsEnum.WIDGET_ALIGN_HOLDER }
			/>
		</KubioPanelBody>
	);
};

export default WidgetBoxPanel;
