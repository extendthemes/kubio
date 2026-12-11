import { __ } from '@wordpress/i18n';
import { SectionElementsEnum } from '../../../../../section/elements';
import { RangeWithUnitWithPath, KubioPanelBody } from '@kubio/controls';
import { withComputedData } from '@kubio/core';

const SpacingSection_ = ( { withPanel = true } = {} ) => {
	const defaultValue = {
		unit: 'px',
		value: 0,
	};
	const content = (
		<>
			<RangeWithUnitWithPath
				label={ __( 'Top spacing', 'kubio' ) }
				path="padding.top"
				max={ 200 }
				defaultValue={ defaultValue }
				style={ SectionElementsEnum.OUTER }
				type="style"
			/>
			<RangeWithUnitWithPath
				label={ __( 'Bottom spacing', 'kubio' ) }
				path="padding.bottom"
				max={ 200 }
				defaultValue={ defaultValue }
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

const useComputed = () => {};

const SpacingSection = withComputedData( useComputed )( SpacingSection_ );

export { SpacingSection };
