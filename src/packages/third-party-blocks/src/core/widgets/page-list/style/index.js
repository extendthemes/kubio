import { StyleInspectorControls } from '@kubio/inspectors';
import WidgetBoxPanel from './widget-box';
import WidgetListPanel from '../../widget-list-style';
import { elementsEnum } from '../settings';

const StylePanel = () => (
	<StyleInspectorControls>
		<WidgetBoxPanel />
		<WidgetListPanel
			styledElement={ elementsEnum.WIDGET_LIST_ITEM }
			listElement={ elementsEnum.WIDGET_LIST }
		/>
	</StyleInspectorControls>
);

export { StylePanel };
