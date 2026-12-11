import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../blocks/accordion/elements';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import {
	ColorWithPath,
	BoxUnitValueControlWithPath,
	SeparatorHorizontalLine,
	TypographyControlPopupWithPath,
	ToggleGroup,
	GradientColorPickerWithPath,
	HorizontalTextAlignControlWithPath,
	BoxShadowWithPath,
	KubioPanelBody,
} from '@kubio/controls';

import { useState } from '@wordpress/element';
import { properties } from '../../config';
import { useInheritedTextAlign } from '@kubio/global-data';

const TilesPanel_ = ( { computed } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.TITLE,
	};

	const { currentState, setCurrentState } = computed;
	return (
		<KubioPanelBody title={ __( 'Titles', 'kubio' ) } initialOpen={ false }>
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

			<AccordionTitleAlignControl />

			<BoxShadowWithPath path={ 'boxShadow' } { ...commonOptions } />

			<BoxUnitValueControlWithPath
				label={ __( 'Padding', 'kubio' ) }
				path={ 'padding' }
				capMin={ true }
				min={ 0 }
				{ ...commonOptions }
			/>
		</KubioPanelBody>
	);
};

const AccordionTitleAlignControl = ( {
	label = __( 'Text align', 'kubio' ),
} ) => {
	const defaultTextAlign = useInheritedTextAlign();
	return (
		<HorizontalTextAlignControlWithPath
			label={ label }
			path="textAlign"
			defaultValue={ defaultTextAlign }
			useContentAlignIcons={ false }
			skipJustify
			type={ WithDataPathTypes.STYLE }
			style={ ElementsEnum.TITLE }
		/>
	);
};

const useComputed = () => {
	const [ currentState, setCurrentState ] = useState(
		properties.titlesStates.values.NORMAL
	);

	return {
		currentState,
		setCurrentState,
	};
};

const TilesPanel = withComputedData( useComputed )( TilesPanel_ );
export { TilesPanel, AccordionTitleAlignControl };
