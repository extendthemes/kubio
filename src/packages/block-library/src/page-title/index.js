import edit from './edit';

import metadata from './block.json';
import { BlockIcons } from '@kubio/icons';
import { extendBlockMeta } from '@kubio/colibri';
import { elementsByName } from './elements';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Page Title', 'kubio' ),
	description: __(
		'This block automatically pulls the page’s name and makes it the page’s title',
		'kubio'
	),
	keywords: [ __( 'page title', 'kubio' ), __( 'title', 'kubio' ) ],
	icon: BlockIcons.PageTitle,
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
