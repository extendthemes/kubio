import { extendBlockMeta } from '@kubio/colibri';
import { InnerBlocks } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
import edit from './edit';

const { name } = metadata;
export { metadata, name };

export const settings = extendBlockMeta( metadata, {
	title: __( 'Query', 'kubio' ),
	description: __(
		'Displays a list of posts as a result of a query.',
		'kubio'
	),
	edit,
	save: () => <InnerBlocks.Content />,
} );
