import edit from './edit';
import { elementsByName } from './elements';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Post Comments Form', 'kubio' ),
	description: __(
		'Customize your comments form fields, labels, buttons, links, background, and more.',
		'kubio'
	),
	keywords: [ __( 'comment', 'kubio' ) ],
	icon: BlockIcons.PostCommentsForm,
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
