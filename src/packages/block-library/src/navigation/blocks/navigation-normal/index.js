import edit from './edit';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { InnerBlocksSave } from '../../../common/utils';
import { elementsByName } from './elements';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Navigation Normal Items', 'kubio' ),
	icon: BlockIcons.Section,
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		inserter: false,
		reusable: false,
		html: false,
	},
	edit,
	save: InnerBlocksSave,
} );

export { metadata, settings };
