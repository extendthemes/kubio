import { PanelBody, FormToggle } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { compose } from '@wordpress/compose';
import { widthTypesOptions } from '../../../section/config';
import {
	CustomHeightControl,
	SelectControlWithPath,
	VerticalAlignControlWithPath,
} from '@kubio/controls';
import { SectionElementsEnum } from '../../../section/elements';
import { HeightTypesEnum } from '@kubio/style-manager';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { QueryLayoutControl } from './controls/query-layout-control';

const LayoutSection_ = ( { computed } ) => {
	const { heightProps, showContentPosition } = computed;

	return (
		<PanelBody title={ __( 'Layout structure', 'kubio' ) }>
			<QueryLayoutControl />
			<SelectControlWithPath
				options={ widthTypesOptions }
				label={ __( 'Container width', 'kubio' ) }
				type={ WithDataPathTypes.PROP }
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
					type={ WithDataPathTypes.PROP }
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
