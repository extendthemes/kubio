import edit from './edit';
import { elementsByName } from './elements';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Post Categories', 'kubio' ),
	description: __(
		'Add categories to your blog articles in order to make it easier for users to browse similar topics.',
		'kubio'
	),
	keywords: [ __( 'category', 'kubio' ) ],
	icon: BlockIcons.PostCategories,
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
} );

export { metadata, settings };
