import edit from './edit';

import metadata from './block.json';
import { BlockIcons } from '@kubio/icons';
import { extendBlockMeta } from '@kubio/colibri';
import { elementsByName } from './elements';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Post title', 'kubio' ),
	description: __(
		'Create beautiful post titles. Customize their typography, color, shadow, borders, and background.',
		'kubio'
	),
	keywords: [
		__( 'post', 'kubio' ),
		__( 'title', 'kubio' ),
		__( 'article', 'kubio' ),
	],
	icon: BlockIcons.PostTitle,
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
