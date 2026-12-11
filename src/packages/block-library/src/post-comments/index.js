import edit from './edit';
import { elementsByName, elementsGroups } from './elements';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';

import { kubioMigrations } from './migrations';
import { variations } from './variations';

const settings = extendBlockMeta( metadata, {
	title: __( 'Post Comments', 'kubio' ),
	keywords: [ __( 'comment', 'kubio' ) ],
	icon: BlockIcons.PostComments,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
			elementsGroups,
		},
		reusable: false,
		html: false,
	},
	edit,
	kubioMigrations,
	variations,
} );

export { metadata, settings };
