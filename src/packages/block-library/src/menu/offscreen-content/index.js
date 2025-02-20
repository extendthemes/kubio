import { InnerBlocks } from '@wordpress/block-editor';
import NamesOfBlocks from '../../blocks-list';
import edit from './edit';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';
import { elementsByName } from './elements';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';

const settings = extendBlockMeta( metadata, {
	title: __( 'Offscreen Menu Content', 'kubio' ),
	parent: [ NamesOfBlocks.MENU_OFFSCREEN ],
	icon: BlockIcons.Offscreen,
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save: () => <InnerBlocks.Content />,
	displayAdvancedPanelFor: ( clientId, select ) => {
		const { getBlockParents, getBlock } = select( 'core/block-editor' );
		const parents = getBlockParents( clientId );
		const offscreenBlock = parents
			.map( ( parentBlock ) => {
				const block = getBlock( parentBlock );

				if (
					[ NamesOfBlocks.MENU_OFFSCREEN ].indexOf( block.name ) !==
					-1
				) {
					return block;
				}

				return false;
			} )
			.filter( Boolean )
			.pop();

		return offscreenBlock.clientId;
	},
} );

export { metadata, settings };
