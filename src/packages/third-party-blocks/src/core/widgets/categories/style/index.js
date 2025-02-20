import WidgetBoxPanel from './widget-box';

import { StyleInspectorControls } from '@kubio/inspectors';
import WidgetListPanel from '../../widget-list-style';
import WidgetDropdownPanel from './widget-dropdown';
import { elementsEnum } from '../settings';
import { withComputedData } from '@kubio/core';

const StylePanel_ = ( { computed } ) => (
	<StyleInspectorControls>
		<WidgetBoxPanel />
		{ computed.isDropdown ? (
			<WidgetDropdownPanel
				styledElement={ elementsEnum.WIDGET_DROPDOWN }
			/>
		) : (
			<WidgetListPanel
				styledElement={ elementsEnum.WIDGET_LIST_ITEM }
				listElement={ elementsEnum.WIDGET_LIST }
			/>
		) }
	</StyleInspectorControls>
);

const StylePanel = withComputedData( ( dataHelper ) => ( {
	isDropdown: dataHelper.getAttribute( 'displayAsDropdown', false ),
} ) )( StylePanel_ );

export { StylePanel };
