import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { SectionElementsEnum } from '../../../../../section/elements';
import { RangeWithUnitWithPath } from '@kubio/controls';
import { withComputedData } from '@kubio/core';

const SpacingSection_ = ( { computed } = {} ) => {
	const defaultValue = {
		unit: 'px',
		value: 0,
	};
	return (
		<PanelBody title={ __( 'Spacing', 'kubio' ) } initialOpen={ false }>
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
		</PanelBody>
	);
};

const useComputed = ( dataHelper ) => {};

const SpacingSection = withComputedData( useComputed )( SpacingSection_ );

export { SpacingSection };
