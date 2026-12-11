import { __ } from '@wordpress/i18n';

import {
	BoxUnitValueControlWithPath,
	HorizontalTextAlignControlWithPath,
	RangeWithUnitWithPath,
	TypographyContainerControlPopupWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { ElementsEnum } from '../../blocks/tab/elements';
import { useGlobalDataStyle, useInheritedTextAlign } from '@kubio/global-data';

const Panel_ = ( { computed } ) => {
	const { vSpacingDefault } = computed;
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTENT,
	};
	return (
		<KubioPanelBody
			title={ __( 'Content', 'kubio' ) }
			initialOpen={ false }
		>
			<TypographyContainerControlPopupWithPath
				path={ 'typography' }
				type={ WithDataPathTypes.STYLE }
				style={ ElementsEnum.OUTER }
			/>
			<TabContentAlignControl />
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
const TabContentAlignControl = ( {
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

const Panel = withComputedData( useComputed )( Panel_ );
export default Panel;
export { TabContentAlignControl };
