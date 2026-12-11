import edit from './edit';
import { elementsByName } from '../text/elements';
import { metadata } from './metadata';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Post Summary', 'kubio' ),
	description: __(
		'Create a short enticing summary of your blog article to serve as a preview in your blog listing.',
		'kubio'
	),
	keywords: [ __( 'excerpt', 'kubio' ) ],
	icon: BlockIcons.PostExcerpt,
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
