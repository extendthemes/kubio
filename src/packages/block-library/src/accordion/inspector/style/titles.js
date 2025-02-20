import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../blocks/accordion/elements';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	ColorWithPath,
	BoxUnitValueControlWithPath,
	BordersAndRadiusWithPath,
	ColorIndicatorPopover,
	SeparatorHorizontalLine,
	TypographyControlPopupWithPath,
	RangeWithUnitWithPath,
	ToggleGroup,
	ToggleGroupWithPath,
	GradientColorPickerWithPath,
	HorizontalTextAlignControlWithPath,
	UIUtils,
	BoxShadowWithPath,
} from '@kubio/controls';
import { setSidesData } from '@kubio/utils';

import { useState } from '@wordpress/element';
import { properties } from '../../config';
import { useInheritedTextAlign } from '@kubio/global-data';

const TilesPanel_ = ( { computed } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.TITLE,
	};

	const { currentState, setCurrentState, defaultTextAlign } = computed;
	return (
		<PanelBody title={ __( 'Titles', 'kubio' ) } initialOpen={ false }>
			<ToggleGroup
				label={ __( 'State', 'kubio' ) }
				options={ properties.titlesStates.options }
				value={ currentState }
				onChange={ setCurrentState }
			/>

			<GradientColorPickerWithPath
				label={ __( 'Background', 'kubio' ) }
				path={ 'background' }
				state={ currentState }
				{ ...commonOptions }
			/>

			<ColorWithPath
				label={ __( 'Text color', 'kubio' ) }
				path={ 'typography.color' }
				state={ currentState }
				{ ...commonOptions }
			/>

			<SeparatorHorizontalLine />

			<TypographyControlPopupWithPath
				path={ 'typography' }
				{ ...commonOptions }
			/>

			<HorizontalTextAlignControlWithPath
				label={ __( 'Text align', 'kubio' ) }
				path="textAlign"
				defaultValue={ defaultTextAlign }
				useContentAlignIcons={ false }
				skipJustify
				{ ...commonOptions }
			/>

			<BoxShadowWithPath path={ 'boxShadow' } { ...commonOptions } />

			<BoxUnitValueControlWithPath
				label={ __( 'Padding', 'kubio' ) }
				path={ 'padding' }
				capMin={ true }
				min={ 0 }
				{ ...commonOptions }
			/>
		</PanelBody>
	);
};

const useComputed = ( dataHelper ) => {
	const defaultTextAlign = useInheritedTextAlign();
	const [ currentState, setCurrentState ] = useState(
		properties.titlesStates.values.NORMAL
	);

	return {
		defaultTextAlign,
		currentState,
		setCurrentState,
	};
};

const TilesPanel = withComputedData( useComputed )( TilesPanel_ );
export { TilesPanel };
