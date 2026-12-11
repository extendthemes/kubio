import edit from './edit';
import { elementsByName } from './elements';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Author Name', 'kubio' ),
	keywords: [ __( 'post author name', 'kubio' ), __( 'world', 'kubio' ) ],
	icon: BlockIcons.PostAuthorName,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
			isGutentagQuickInsertDefault: true,
		},
		reusable: false,
		html: false,
	},
	edit,
} );

export { metadata, settings };
