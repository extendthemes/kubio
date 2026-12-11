import {
	ColorWithPath,
	SeparatorHorizontalLine,
	TypographyControlPopupWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import {
	WidgetBoxBackground,
	WidgetBoxBorderAndShadow,
	WidgetBoxHorizontalAlign,
} from '../../widget-box-style';
import { elementsEnum } from '../settings';

const WidgetBoxPanel = () => {
	const linkOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_LINK,
	};

	const postCountOptions = {
		type: WithDataPathTypes.STYLE,
		style: elementsEnum.WIDGET_POST_COUNT,
	};

	return (
		<KubioPanelBody title={ __( 'Widget Box', 'kubio' ) }>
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
		</KubioPanelBody>
	);
};

export default WidgetBoxPanel;
