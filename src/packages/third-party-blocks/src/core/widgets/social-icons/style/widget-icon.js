import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	BordersAndRadiusWithPath,
	RangeWithUnitWithPath,
	SeparatorHorizontalLine,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { elementsEnum } from '../settings';
import { WIDGET_BOX_ELEMENT_NAME } from '../../const';

const iconOptions = {
	type: WithDataPathTypes.STYLE,
	style: elementsEnum.WIDGET_ICON,
};

const iconSvgOptions = {
	type: WithDataPathTypes.STYLE,
	style: elementsEnum.WIDGET_ICON_SVG,
};

const widgetBoxOptions = {
	type: WithDataPathTypes.STYLE,
	style: WIDGET_BOX_ELEMENT_NAME,
};

const WidgetIconPanel = () => {
	return (
		<PanelBody title={ __( 'Icons', 'kubio' ) }>
			<RangeWithUnitWithPath
				label={ __( 'Icon size', 'kubio' ) }
				max={ 100 }
				path={ 'size' }
				allowReset
				{ ...iconSvgOptions }
			/>
			<RangeWithUnitWithPath
				label={ __( 'Icon spacing', 'kubio' ) }
				max={ 100 }
				path={ 'gap' }
				allowReset
				{ ...widgetBoxOptions }
			/>
			<RangeWithUnitWithPath
				label={ __( 'Icon padding', 'kubio' ) }
				max={ 100 }
				path={ [
					'padding.top',
					'padding.bottom',
					'padding.left',
					'padding.right',
				] }
				allowReset
				{ ...iconOptions }
			/>

			<SeparatorHorizontalLine />
			<BordersAndRadiusWithPath path={ 'border' } { ...iconOptions } />
		</PanelBody>
	);
};

export default WidgetIconPanel;
