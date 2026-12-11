import { BlockIcons } from '@kubio/icons';
import edit from './edit';
import save from './save';
import { elementsByName } from './elements';

import metadata from './block.json';
import { variationsFilter } from './variations-filter';

import { __ } from '@wordpress/i18n';
import { extendBlockMeta } from '@kubio/colibri';

const settings = extendBlockMeta( metadata, {
	title: __( 'Buttons', 'kubio' ),
	icon: BlockIcons.Button,
	keywords: [
		__( 'button', 'kubio' ),
		__( 'cta', 'kubio' ),
		__( 'call to action', 'kubio' ),
	],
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
	save,
	innerBlocksDisableInBetweenInserter: true,
	// a button / link can be dragged to another group ( use-block-drop-zone )
	innerBlocksAllowItemsDrop: true,
	variationsFilter,
} );

export { metadata, settings };
