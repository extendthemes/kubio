import { SeparatorHorizontalLine, KubioPanelBody } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import {
	WidgetBoxBackground,
	WidgetBoxBorderAndShadow,
} from '../../widget-box-style';

const WidgetBoxPanel = () => {
	return (
		<KubioPanelBody title={ __( 'Widget Box', 'kubio' ) }>
			<WidgetBoxBackground />

			<SeparatorHorizontalLine />

			<WidgetBoxBorderAndShadow />
		</KubioPanelBody>
	);
};

export default WidgetBoxPanel;
