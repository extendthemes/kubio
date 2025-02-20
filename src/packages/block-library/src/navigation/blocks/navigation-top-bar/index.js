import edit from './edit';
import save from './save';
import { elementsByName } from './elements';

import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../../blocks-list';
import './right-click-menu-items';

const settings = extendBlockMeta( metadata, {
	title: __( 'Top Bar', 'kubio' ),
	icon: BlockIcons.Navigation,
	keywords: [],
	parent: [ NamesOfBlocks.NAVIGATION ],
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		anchor: true,
		reusable: false,
		html: false,
		multiple: false,
	},
	edit,
	save,
} );

export { metadata, settings };
