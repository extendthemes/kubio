import edit from './edit';

import metadata from './block.json';
import { BlockIcons } from '@kubio/icons';
import { extendBlockMeta } from '@kubio/colibri';
import { elementsByName } from './elements';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Post Metadata', 'kubio' ),
	description: __(
		'Add details to your blog articles such as author, publishing date, and comments.',
		'kubio'
	),
	keywords: [
		__( 'meta', 'kubio' ),
		__( 'metadata', 'kubio' ),
		__( 'description', 'kubio' ),
	],
	icon: BlockIcons.PostMetadata,
	apiVersion: 3,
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
