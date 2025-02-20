import WidgetBoxPanel from './widget-box';
import CalendarPanel from './calendar';

import { StyleInspectorControls } from '@kubio/inspectors';

const StylePanel = () => (
	<StyleInspectorControls>
		<WidgetBoxPanel />
		<CalendarPanel />
	</StyleInspectorControls>
);

export { StylePanel };
