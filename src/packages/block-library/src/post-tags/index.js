import edit from './edit';
import { elementsByName } from './elements';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Post Tags', 'kubio' ),
	description: __(
		'Add relevant tags to every blog article. This way you will group them under the same index.',
		'kubio'
	),
	keywords: [ __( 'tag', 'kubio' ) ],
	icon: BlockIcons.PostTags,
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
