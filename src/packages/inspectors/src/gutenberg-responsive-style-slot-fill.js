import { createSlotFill } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { useShowGutenbergResponsiveSlotFill } from './use-show-gutenberg-responsive-slot-fill';
import { InspectorControls } from '@wordpress/block-editor';

const {
	Slot: KubioInGutenbergTabResponsiveSlot,
	Fill: KubioInGutenbergTabResponsiveFill,
} = createSlotFill( Symbol( 'KubioInGutenbergResponsiveSlotFill' ) );

const SIDEBAR_SELECTOR = '.block-editor-block-inspector';
const GutenbergResponsiveStyleSlotFill = () => {
	const sidebar = document.querySelector( SIDEBAR_SELECTOR );

	const showResponsiveInspector = useShowGutenbergResponsiveSlotFill();
	if ( ! sidebar || ! showResponsiveInspector ) {
		return <></>;
	}
	return (
		<>
			<InspectorControls group="color">
				<div className="kubio-inspector kubio-responsive-inspector-in-gutenberg">
					<KubioInGutenbergTabResponsiveSlot />
				</div>
			</InspectorControls>
			<InspectorControls>
				<div className="kubio-inspector kubio-responsive-inspector-in-gutenberg">
					<KubioInGutenbergTabResponsiveSlot />
				</div>
			</InspectorControls>
		</>
	);
};

const withKubioOutsideKubioEditorForResponsiveControls =
	createHigherOrderComponent( ( BlockEdit ) => {
		return ( props ) => {
			const { isSelected, name } = props;
			const isKubioBlock = name.startsWith( 'kubio/' );
			if ( ! isKubioBlock ) {
				return <BlockEdit { ...props } />;
			}
			return (
				<>
					{ ! window.isKubioBlockEditor && isSelected && (
						<GutenbergResponsiveStyleSlotFill />
					) }
					<BlockEdit { ...props } />
				</>
			);
		};
	}, 'withKubioOutsideKubioEditorForResponsiveControls' );
// the default editor only, like the style inspector ( style/inspector.js )
if ( ! window.isKubioBlockEditor ) {
	addFilter(
		'editor.BlockEdit',
		'kubio.kubio-outside-kubio-editor-for-responsive-controls',
		withKubioOutsideKubioEditorForResponsiveControls,
		1
	);
}
export { KubioInGutenbergTabResponsiveFill };
