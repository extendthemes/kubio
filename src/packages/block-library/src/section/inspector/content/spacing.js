import { __ } from '@wordpress/i18n';
import { SectionElementsEnum } from '../../elements';
import { RangeWithUnitWithPath, KubioPanelBody } from '@kubio/controls';
import { useGlobalDataStyle } from '@kubio/global-data';
import { withComputedData } from '@kubio/core';
const SpacingSection_ = ( { computed, withPanel = true } = {} ) => {
	const { globalTopSpacing, globalBottomSpacing } = computed;
	const content = (
		<>
			<RangeWithUnitWithPath
				label={ __( 'Top spacing', 'kubio' ) }
				path="padding.top"
				max={ 200 }
				defaultValue={ globalTopSpacing }
				style={ SectionElementsEnum.OUTER }
				type="style"
			/>
			<RangeWithUnitWithPath
				label={ __( 'Bottom spacing', 'kubio' ) }
				path="padding.bottom"
				max={ 200 }
				defaultValue={ globalBottomSpacing }
				style={ SectionElementsEnum.OUTER }
				type="style"
			/>
		</>
	);

	if ( ! withPanel ) {
		return content;
	}

	return (
		<KubioPanelBody
			title={ __( 'Spacing', 'kubio' ) }
			initialOpen={ false }
		>
			{ content }
		</KubioPanelBody>
	);
};

const useComputed = () => {
	const { globalStyle } = useGlobalDataStyle();
	const sectionSpacingOptions = {
		styledComponent: 'sectionSpacing',
	};

	const globalTopSpacing = globalStyle.getStyle(
		'padding.top',
		{},
		sectionSpacingOptions
	);
	const globalBottomSpacing = globalStyle.getStyle(
		'padding.bottom',
		{},
		sectionSpacingOptions
	);
	return {
		globalTopSpacing,
		globalBottomSpacing,
	};
};

const SpacingSection = withComputedData( useComputed )( SpacingSection_ );

export { SpacingSection };
