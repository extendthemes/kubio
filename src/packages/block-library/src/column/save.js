import { InnerBlocks } from '@wordpress/block-editor';

export default function save() {
	return (
		// <ColumnSave blockType={blockType} {...props} save={true}>
		<InnerBlocks.Content />
		// </ColumnSave>
	);
}
