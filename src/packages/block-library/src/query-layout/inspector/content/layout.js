import { __ } from '@wordpress/i18n';
import { compose } from '@wordpress/compose';
import { widthTypesOptions } from '../../../section/config';
import {
	CustomHeightControl,
	SelectControlWithPath,
	VerticalAlignControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { SectionElementsEnum } from '../../../section/elements';
import { HeightTypesEnum } from '@kubio/style-manager';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { QueryLayoutControl } from './controls/query-layout-control';

export const QueryLayoutContentControls = ( {
	computed,
	showWidthControl = true,
} ) => {
	const { heightProps, showContentPosition } = computed;
	return (
		<>
			<QueryLayoutControl />
			{ showWidthControl && (
				<SelectControlWithPath
					options={ widthTypesOptions }
					label={ __( 'Container width', 'kubio' ) }
					type={ WithDataPathTypes.PROP }
					path="width"
				/>
			) }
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
		</>
	);
};

const LayoutSection_ = ( { computed } ) => {
	return (
		<KubioPanelBody title={ __( 'Layout structure', 'kubio' ) }>
			<QueryLayoutContentControls computed={ computed } />
		</KubioPanelBody>
	);
};

export const useComputed = ( dataHelper ) => {
	const heightProps = dataHelper.useStylePath( 'customHeight', {
		styledComponent: SectionElementsEnum.OUTER,
	} );

	return {
		showContentPosition: heightProps.value
			? heightProps?.value?.type !== HeightTypesEnum.FIT_TO_CONTENT
			: false,
		heightProps,
	};
};

const LayoutSection = compose( [ withComputedData( useComputed ) ] )(
	LayoutSection_
);

export { LayoutSection };
