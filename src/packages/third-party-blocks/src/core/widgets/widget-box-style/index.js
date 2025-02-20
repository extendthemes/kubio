import {
	BackgroundSection,
	BordersAndRadiusWithPath,
	BoxShadowWithPath,
	HorizontalTextAlignControlWithPath,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import { WIDGET_BOX_ELEMENT, WIDGET_BOX_ELEMENT_NAME } from '../const';

const WidgetBoxBackground = () => {
	const styledElement = WIDGET_BOX_ELEMENT;

	return (
		<BackgroundSection
			styledElement={ styledElement }
			showPanelWrapper={ false }
		/>
	);
};

const WidgetBoxBorderAndShadow = () => {
	const widgetBoxOptions = {
		type: WithDataPathTypes.STYLE,
		style: WIDGET_BOX_ELEMENT_NAME,
	};

	return (
		<>
			<BordersAndRadiusWithPath
				path={ 'border' }
				{ ...widgetBoxOptions }
			/>
			<BoxShadowWithPath path={ 'boxShadow' } { ...widgetBoxOptions } />
		</>
	);
};

const WidgetBoxHorizontalAlign = ( {
	styledElement = WIDGET_BOX_ELEMENT_NAME, // on some widgets the align style might be applied on an inner element
} ) => {
	const widgetBoxOptions = {
		type: WithDataPathTypes.STYLE,
		style: styledElement,
	};

	return (
		<HorizontalTextAlignControlWithPath
			label={ __( 'Horizontal align', 'kubio' ) }
			path="textAlign"
			{ ...widgetBoxOptions }
		/>
	);
};

export {
	WidgetBoxBackground,
	WidgetBoxBorderAndShadow,
	WidgetBoxHorizontalAlign,
};
