import { createSlotFill } from '@wordpress/components';

import { useBlockEditContext } from '@wordpress/block-editor';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useIsBlockPreview } from '@kubio/core';

const { Fill, Slot } = createSlotFill( 'AdvancedInspectorControls' );

const ifBlockEditSelectedAdvancedInspectorControls = createHigherOrderComponent(
	( OriginalComponent ) => {
		return ( props ) => {
			const context = useBlockEditContext();
			const { isSelected } = context;
			if ( isSelected ) {
				return <OriginalComponent { ...props } />;
			}
			return null;
		};
	},
	'ifBlockEditSelectedAdvancedInspectorControls'
);

const ifNotBlockPreview = createHigherOrderComponent( ( OriginalComponent ) => {
	return ( props ) => {
		const isPreviewMode = useIsBlockPreview();
		if ( ! isPreviewMode ) {
			return <OriginalComponent { ...props } />;
		}
		return <></>;
	};
}, 'ifNotBlockPreview' );

const AdvancedInspectorControls = compose( [
	ifNotBlockPreview,
	ifBlockEditSelectedAdvancedInspectorControls,
] )( Fill );

AdvancedInspectorControls.Slot = Slot;
export { AdvancedInspectorControls };
