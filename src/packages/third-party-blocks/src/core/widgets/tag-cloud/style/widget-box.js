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

	const postCountOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_POST_COUNT,
	};

	return (
		<PanelBody title={ __( 'Widget Box', 'kubio' ) }>
			<WidgetBoxBackground />
			<SeparatorHorizontalLine />
			<TypographyControlPopupWithPath
				path={ 'typography' }
				withSize={ false }
				{ ...linkOptions }
			/>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				{ ...postCountOptions }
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

			<WidgetBoxHorizontalAlign />
		</PanelBody>
	);
};

export default WidgetBoxPanel;
