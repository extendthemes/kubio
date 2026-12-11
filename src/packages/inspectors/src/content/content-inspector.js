import {
	InspectorControls,
	useBlockEditContext,
} from '@wordpress/block-editor';
// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
import { __experimentalStyleProvider as StyleProvider } from '@wordpress/components';
import { KubioInGutenbergTabResponsiveFill } from '../gutenberg-responsive-style-slot-fill';
import { useShowGutenbergResponsiveSlotFill } from '../use-show-gutenberg-responsive-slot-fill';
const ContentInspectorControls = ( props ) => {
	const context = useBlockEditContext();
	const { isSelected } = context;

	const { children } = props;

	const showResponsiveInspector = useShowGutenbergResponsiveSlotFill();
	const InspectorComponentBasedOnResponsive = showResponsiveInspector
		? KubioInGutenbergTabResponsiveFill
		: InspectorControls;
	return (
		isSelected && (
			<InspectorComponentBasedOnResponsive>
				<StyleProvider document={ document }>
					{ children }
				</StyleProvider>
			</InspectorComponentBasedOnResponsive>
		)
	);
};

export { ContentInspectorControls };
