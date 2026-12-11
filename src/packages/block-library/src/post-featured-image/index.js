import edit from './edit';
import save from './save';
import metadata from './block.json';
import { BlockIcons } from '@kubio/icons';
import { extendBlockMeta } from '@kubio/colibri';
import { elementsByName } from './elements';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Post Featured Image', 'kubio' ),
	description: __(
		'Add a relevant and catchy image to every blog article. Adjust its size, borders, shadow, and more.',
		'kubio'
	),
	keywords: [ __( 'featured image', 'kubio' ), __( 'cover image', 'kubio' ) ],
	icon: BlockIcons.PostFeaturedImage,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save,
} );

export { metadata, settings };
