import { PanelWrapper } from '../../../common/components/panel-wrapper';
import { __ } from '@wordpress/i18n';

import {
	ColorWithPath,
	HorizontalTextAlignControlWithPath,
	TypographyControlPopupWithPath,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../elements';
import { useInheritedTextAlign } from '@kubio/global-data';

const Panel_ = ( { computed, withPanel = true } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.LABELS,
	};
	const { defaultTextAlign } = computed;
	return (
		<PanelWrapper
			withPanel={ withPanel }
			title={ __( 'Labels', 'kubio' ) }
			initialOpen={ false }
		>
			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				type={ WithDataPathTypes.STYLE }
				{ ...commonOptions }
			/>
			<TypographyControlPopupWithPath
				path={ 'typography' }
				type={ WithDataPathTypes.STYLE }
				{ ...commonOptions }
			/>
			<HorizontalTextAlignControlWithPath
				label={ 'Text align' }
				useContentAlignIcons={ false }
				defaultValue={ defaultTextAlign }
				path="textAlign"
				{ ...commonOptions }
			/>
		</PanelWrapper>
	);
};

const useComputed = ( dataHelper ) => {
	const parentTextAlign = useInheritedTextAlign();
	const defaultTextAlign = dataHelper.getStyle(
		'textAlign',
		parentTextAlign,
		{
			styledComponent: ElementsEnum.FORM_CONTAINER,
		}
	);
	return { defaultTextAlign };
};
const Panel = withComputedData( useComputed )( Panel_ );
export default Panel;
