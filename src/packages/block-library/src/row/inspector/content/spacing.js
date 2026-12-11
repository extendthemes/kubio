import { __ } from '@wordpress/i18n';
import {
	HorizontalAlignControlWithPath,
	SeparatorHorizontalLine,
	SpacingWithPath,
	VerticalAlignControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { withComputedData } from '@kubio/core';

const SpacingSection_ = ( {
	computed,
	supportsHorizontalPosition = true,
	withPanel = true,
} ) => {
	const { equalHeight } = computed;
	const content = (
		<>
			<SpacingWithPath
				path="layout.horizontalGap"
				type="prop"
				media="current"
				label={ __( 'Horizontal spacing', 'kubio' ) }
			/>

			<SpacingWithPath
				path="layout.verticalGap"
				type="prop"
				media="current"
				label={ __( 'Vertical spacing', 'kubio' ) }
			/>

			<SpacingWithPath
				path="layout.horizontalInnerGap"
				type="prop"
				media="current"
				label={ __( 'Horizontal inner spacing', 'kubio' ) }
			/>

			<SpacingWithPath
				path="layout.verticalInnerGap"
				type="prop"
				media="current"
				label={ __( 'Vertical inner spacing', 'kubio' ) }
			/>

			<SeparatorHorizontalLine />

			{ ! equalHeight && (
				<VerticalAlignControlWithPath
					path="layout.verticalAlign"
					type="prop"
					media="current"
					label={ __( 'Columns vertical position', 'kubio' ) }
				/>
			) }

			{ supportsHorizontalPosition && (
				<HorizontalAlignControlWithPath
					path="layout.horizontalAlign"
					type="prop"
					media="current"
					label={ __( 'Columns horizontal position', 'kubio' ) }
				/>
			) }
		</>
	);

	if ( ! withPanel ) {
		return content;
	}

	return (
		<KubioPanelBody
			initialOpen={ false }
			title={ __( 'Spacing and alignment', 'kubio' ) }
		>
			{ content }
		</KubioPanelBody>
	);
};
const SpacingSection = withComputedData( ( dataHelper ) => {
	return {
		equalHeight: dataHelper.getPropInMedia( 'layout.equalHeight' ),
	};
} )( SpacingSection_ );
export { SpacingSection };
