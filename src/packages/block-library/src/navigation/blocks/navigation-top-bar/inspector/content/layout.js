import {
	CustomHeightControl,
	SelectControlWithPath,
	VerticalAlignControlWithPath,
} from '@kubio/controls';
import { withComputedData } from '@kubio/core';
import { HeightTypesEnum } from '@kubio/style-manager';
import { PanelBody } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { __ } from '@wordpress/i18n';
import { widthTypesOptions } from '../../../../../section/config';
import { SectionElementsEnum } from '../../../../../section/elements';

const LayoutSection_ = ( { computed } ) => {
	const { heightProps, showContentPosition } = computed;
	return (
		<PanelBody
			title={ __( 'Layout structure', 'kubio' ) }
			className={ 'kubio-section-layout-panel' }
		>
			<SelectControlWithPath
				options={ widthTypesOptions }
				label={ __( 'Container width', 'kubio' ) }
				type="prop"
				path="width"
			/>

			<CustomHeightControl
				label={ __( 'Container height', 'kubio' ) }
				{ ...heightProps }
			/>

			{ showContentPosition && (
				<VerticalAlignControlWithPath
					label={ __( 'Content position', 'kubio' ) }
					path="verticalAlign"
					type="prop"
				/>
			) }
		</PanelBody>
	);
};

const LayoutSection = compose( [
	withComputedData( ( dataHelper ) => {
		const heightProps = dataHelper.useStylePath( 'customHeight', {
			styledComponent: SectionElementsEnum.OUTER,
		} );

		return {
			showContentPosition: heightProps.value
				? heightProps?.value?.type !== HeightTypesEnum.FIT_TO_CONTENT
				: false,
			heightProps,
		};
	} ),
] )( LayoutSection_ );

export { LayoutSection };
