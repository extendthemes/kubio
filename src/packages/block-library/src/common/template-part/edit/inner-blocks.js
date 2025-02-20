/**
 * WordPress dependencies
 */
import { InnerBlocks } from '@wordpress/block-editor';
import { useEntityBlockEditor } from '@wordpress/core-data';
import NamesOfBlocks from '../../../blocks-list';
import { useKubioInnerBlockProps } from '../../hooks/use-kubio-inner-block-props';

const ALLOWED_BLOCKS = [ NamesOfBlocks.SECTION, NamesOfBlocks.NAVIGATION ];

export default function TemplatePartInnerBlocks( {
	postId: id,
	hasInnerBlocks,
	tagName: TagName,
	blockProps,
	innerBlocksProps,
	displayAppender = false,
	innerBlocks,
} ) {
	const [ blocks, onInput, onChange ] = useEntityBlockEditor(
		'postType',
		'wp_template_part',
		{ id }
	);

	const templatePartInnerBlocks =
		! blocks.length && innerBlocks?.length ? innerBlocks : blocks;

	const innerBlocksPropsWithDefaults = useKubioInnerBlockProps( blockProps, {
		value: templatePartInnerBlocks,
		onInput,
		onChange,
		renderAppender: hasInnerBlocks
			? displayAppender
			: InnerBlocks.ButtonBlockAppender,

		allowedBlocks: ALLOWED_BLOCKS,
		...innerBlocksProps,
	} );
	return <TagName { ...innerBlocksPropsWithDefaults } />;
}
