import {
	BoxShadowWithPath,
	BoxUnitValueControlWithPath,
	GradientColorPickerWithPath,
	HorizontalTextAlignControlWithPath,
	KubioPanelBody,
	RangeWithUnitWithPath,
	TypographyContainerControlPopupWithPath,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { useGlobalDataStyle, useInheritedTextAlign } from '@kubio/global-data';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../blocks/accordion/elements';

const ContentPanel_ = ( { computed } ) => {
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTENT,
	};
	const { vSpacingDefault } = computed;
	return (
		<KubioPanelBody
			title={ __( 'Content', 'kubio' ) }
			initialOpen={ false }
		>
			<GradientColorPickerWithPath
				label={ __( 'Background', 'kubio' ) }
				path={ 'background' }
				{ ...commonOptions }
			/>

			<TypographyContainerControlPopupWithPath
				path={ 'typography' }
				{ ...commonOptions }
			/>

			<AccordionContentAlignControl />
			<BoxShadowWithPath path={ 'boxShadow' } { ...commonOptions } />

			<BoxUnitValueControlWithPath
				label={ __( 'Padding', 'kubio' ) }
				path={ 'padding' }
				capMin={ true }
				min={ 0 }
				{ ...commonOptions }
			/>
			<RangeWithUnitWithPath
				label={ __( 'Content elements vertical spacing', 'kubio' ) }
				media={ 'auto' }
				defaultValue={ vSpacingDefault }
				type={ WithDataPathTypes.PROP }
				path="vSpace"
			/>
		</KubioPanelBody>
	);
};

const AccordionContentAlignControl = ( {
	label = __( 'Horizontal align', 'kubio' ),
} ) => {
	const defaultTextAlign = useInheritedTextAlign();
	return (
		<HorizontalTextAlignControlWithPath
			label={ label }
			path="textAlign"
			defaultValue={ defaultTextAlign }
			type={ WithDataPathTypes.STYLE }
			style={ ElementsEnum.CONTENT }
		/>
	);
};

const useComputed = () => {
	const { globalStyle } = useGlobalDataStyle();
	return {
		vSpacingDefault: globalStyle.getPropInMedia( 'vSpace' ),
	};
};

const ContentPanel = withComputedData( useComputed )( ContentPanel_ );
export { ContentPanel, AccordionContentAlignControl };
