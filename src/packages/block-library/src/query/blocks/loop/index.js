import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { edit } from './edit';
import { elementsByName } from './elements';
import { metadata } from './metadata';
import { LoopSave } from './save';

const settings = extendBlockMeta( metadata, {
	title: __( 'Post list', 'kubio' ),
	description: __(
		'You can show off some of your most recent or popular blog posts on any page you’d like.',
		'kubio'
	),
	icon: BlockIcons.BlogPosts,
	keywords: [
		__( 'loop', 'kubio' ),
		__( 'query', 'kubio' ),
		__( 'posts', 'kubio' ),
		__( 'articles', 'kubio' ),
	],
	providesContext: {
		'kubio/parentKubio': 'kubio',
	},
	attributes: {
		notFound: {
			default: __( 'No {post_title} found!', 'kubio' ),
		},
	},
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save: LoopSave,
} );

export { metadata, settings };
