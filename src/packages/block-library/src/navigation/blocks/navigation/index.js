import edit from './edit';
import { elementsByName } from './elements';
import { template } from './component';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { InnerBlocksSave } from '../../../common/utils';
import { BlockIcons } from '@kubio/icons';
import './right-click-menu-items';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Navigation', 'kubio' ),
	description: __(
		'If you’ve accidentally removed your navigation, you can re-add a navigation to your page with this block. The navigation block has 5 available layouts.',
		'kubio'
	),
	icon: BlockIcons.Navigation,
	apiVersion: 2,
	keywords: [],
	parent: [ 'kubio/header' ],
	supports: {
		kubio: {
			elementsByName,
		},
		anchor: false,
		reusable: false,
		html: false,
		multiple: false,
	},
	edit,
	save: InnerBlocksSave,
	innerBlocksDisableInBetweenInserter: true,
} );

export { metadata, settings, template };
