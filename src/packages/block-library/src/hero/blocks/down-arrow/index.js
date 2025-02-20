import edit from './edit';
import save from './save';
import { elementsByName } from './elements';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import './right-click-menu-items';

const settings = extendBlockMeta( metadata, {
	title: __( 'Down Arrow', 'kubio' ),
	icon: BlockIcons.DownArrow,
	keywords: [],
	parent: [ 'kubio/hero' ],
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
		inserter: true,
		multiple: false,
	},
	edit,
	save,
	displayAdvancedPanelFor: ( clientId, select ) => {
		const { getBlocks } = select( 'core/block-editor' );
		const innerBlock = getBlocks( clientId )[ 0 ];

		return innerBlock.clientId;
	},
} );

export { metadata, settings };
