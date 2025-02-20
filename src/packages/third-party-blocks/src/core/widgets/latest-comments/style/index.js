import { StyleInspectorControls } from '@kubio/inspectors';
import WidgetBoxPanel from './widget-box';
import WidgetAvatarPanel from './widget-avatar';

const StylePanel = () => (
	<StyleInspectorControls>
		<WidgetBoxPanel />
		<WidgetAvatarPanel />
	</StyleInspectorControls>
);

export { StylePanel };
