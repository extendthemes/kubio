import { StyleInspectorControls } from '@kubio/inspectors';
import WidgetBoxPanel from './widget-box';
import WidgetButtonPanel from './widget-button';
import WidgetInputPanel from './widget-input';

const StylePanel = () => {
	return (
		<StyleInspectorControls>
			<WidgetBoxPanel />
			<WidgetInputPanel />
			<WidgetButtonPanel />
		</StyleInspectorControls>
	);
};

export { StylePanel };
