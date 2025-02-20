import { StyleInspectorControls } from '@kubio/inspectors';
import WidgetBoxPanel from './widget-box';
import WidgetItemPanel from './widget-item';
import WidgetImagePanel from './featured-image';

const StylePanel = () => (
	<StyleInspectorControls>
		<WidgetBoxPanel />
		<WidgetItemPanel />
		<WidgetImagePanel />
	</StyleInspectorControls>
);

export { StylePanel };
