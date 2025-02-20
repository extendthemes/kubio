import edit from './edit';
import { elementsByName } from './elements';
import metadata from './block.json';
import { variationsFilter } from './variations-filter';
import { BlockIcons } from '@kubio/icons';
import { extendBlockMeta } from '@kubio/colibri';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Search', 'kubio' ),
	icon: BlockIcons.Search,
	keywords: [ __( 'find', 'kubio' ), __( 'search', 'kubio' ) ],
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
			isGutentagQuickInsertDefault: true,
		},
		reusable: false,
		html: false,
	},
	edit,
	variationsFilter,
} );

export { metadata, settings };
