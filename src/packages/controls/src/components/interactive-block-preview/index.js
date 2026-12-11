/**
 * WordPress dependencies
 */
import { BlockEditorProvider } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';

const EMPTY_OVERRIDES = {};

/**
 * Blocks drawn in the canvas from a nested block editor store of their own ( kept out of the page ), whose content
 * still takes clicks: unlike the block editor's BlockPreview it is neither inert nor in an iframe, so the blocks keep
 * the canvas styles, the parent's block context and their own mouse handlers ( e.g. the tab titles switching tabs ).
 *
 * The nested store gets the page editor's own settings. A provider without them writes an empty mediaUpload into the
 * shared upload-media store ( client-side media processing ), and every upload after it fails with
 * "mediaUpload is not a function".
 *
 * Nothing done in the nested store reaches the page: the blocks' own handlers send the selection to the real block.
 *
 * @param {Object}  props
 * @param {Array}   props.blocks   The blocks to draw.
 * @param {Object}  props.settings Settings over the page editor's ( keep the object stable ).
 * @param {Element} props.children The block list to draw them with ( e.g. <BlockList renderAppender={ false } /> ).
 */
export function InteractiveBlockPreview( {
	blocks,
	settings: overrides = EMPTY_OVERRIDES,
	children,
} ) {
	const editorSettings = useSelect(
		( select ) => select( 'core/block-editor' ).getSettings(),
		[]
	);
	const settings = useMemo(
		() => ( { ...editorSettings, ...overrides } ),
		[ editorSettings, overrides ]
	);
	return (
		<BlockEditorProvider value={ blocks } settings={ settings }>
			{ children }
		</BlockEditorProvider>
	);
}

export default InteractiveBlockPreview;
