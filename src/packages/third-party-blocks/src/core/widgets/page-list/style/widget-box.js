import {
	ColorWithPath,
	SeparatorHorizontalLine,
	TypographyControlPopupWithPath,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { WIDGET_BOX_ELEMENT_NAME } from '../../const';
import {
	WidgetBoxBackground,
	WidgetBoxBorderAndShadow,
	WidgetBoxHorizontalAlign,
} from '../../widget-box-style';
import { elementsEnum } from '../settings';

const WidgetBoxPanel = () => {
	const widgetBoxOptions = {
		type: WithDataPathTypes.STYLE,
		style: WIDGET_BOX_ELEMENT_NAME,
	};

	const linkOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_LINK,
	};

	return (
		<PanelBody title={ __( 'Widget Box', 'kubio' ) }>
			<WidgetBoxBackground />
			<SeparatorHorizontalLine />
			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...linkOptions }
			/>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...widgetBoxOptions }
			/>
			<ColorWithPath
				label={ __( 'Link color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...linkOptions }
			/>
			<ColorWithPath
				label={ __( 'Link hover color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...linkOptions }
				state="hover"
			/>
			<SeparatorHorizontalLine />

			<WidgetBoxBorderAndShadow />

			{ /* for the calendar widget the align should be placed on an inside element */ }
			<WidgetBoxHorizontalAlign
				styledElement={ elementsEnum.WIDGET_ALIGN_HOLDER }
			/>
		</PanelBody>
	);
};

export default WidgetBoxPanel;
