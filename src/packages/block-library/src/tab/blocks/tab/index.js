import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
import { variationsFilter } from './variations-filter';
import edit from './edit';
import { elementsByName } from './elements';
import save from './save';
import { kubioMigrations } from './migrations';

const settings = extendBlockMeta( metadata, {
	title: __( 'Tabs', 'kubio' ),
	keywords: [ __( 'tab', 'kubio' ) ],
	icon: BlockIcons.Tab,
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
	variationsFilter,
	innerBlocksDisableInBetweenInserter: true,
	kubioMigrations,
} );

export { metadata, settings };
