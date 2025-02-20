import edit from './edit';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { elementsByName } from './elements';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Tab navigation item', 'kubio' ),
	icon: BlockIcons.Tab,
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
		lightBlockWrapper: true,
	},
	edit,
} );

export { metadata, settings };
