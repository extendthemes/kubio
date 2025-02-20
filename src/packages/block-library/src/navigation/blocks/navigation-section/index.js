import edit from './edit';
import { elementsByName } from './elements';

import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { InnerBlocksSave } from '../../../common/utils';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Navigation Section', 'kubio' ),
	icon: BlockIcons.Section,
	apiVersion: 2,
	keywords: [],
	supports: {
		kubio: {
			elementsByName,
		},
		anchor: false,
		reusable: false,
		html: false,
		inserter: false,
	},
	edit,
	save: InnerBlocksSave,
	innerBlocksDisableInBetweenInserter: true,
} );

export { metadata, settings };
