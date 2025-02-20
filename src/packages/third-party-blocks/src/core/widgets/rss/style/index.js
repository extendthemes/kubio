import { StyleInspectorControls } from '@kubio/inspectors';
import WidgetBoxPanel from './widget-box';
import WidgetItemPanel from './widget-item';

const StylePanel = () => (
	<StyleInspectorControls>
		<WidgetBoxPanel />
		<WidgetItemPanel />
	</StyleInspectorControls>
);

export { StylePanel };
