import { InnerBlocks } from '@wordpress/block-editor';
import NamesOfBlocks from '../../blocks-list';
import edit from './edit';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';
import { elementsByName } from './elements';
import { extendBlockMeta } from '@kubio/colibri';
import { variationsFilter } from './variations-filter';
import { BlockIcons } from '@kubio/icons';

const settings = extendBlockMeta( metadata, {
	title: __( 'Offscreen Menu', 'kubio' ),
	parent: [ NamesOfBlocks.DROPDOWN_MENU ],
	icon: BlockIcons.Offscreen,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save: () => <InnerBlocks.Content />,
	variationsFilter,
} );

export { metadata, settings };
