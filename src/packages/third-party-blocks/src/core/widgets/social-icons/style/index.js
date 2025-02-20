import { StyleInspectorControls } from '@kubio/inspectors';
import WidgetBoxPanel from './widget-box';
import WidgetIconPanel from './widget-icon';

const StylePanel = () => (
	<StyleInspectorControls>
		<WidgetBoxPanel />
		<WidgetIconPanel />
	</StyleInspectorControls>
);

export { StylePanel };
