import NamesOfBlocks from '../blocks-list';
import { BlockIcons } from '@kubio/icons';
import { BlockEditWithRecommendations } from './edit';
import { elementsByName } from './elements';
import './filters';
import metadata from './block.json';

const { BUTTON_GROUP, VIDEO, DOWN_ARROW } = NamesOfBlocks;

import { __ } from '@wordpress/i18n';
import { extendBlockMeta } from '@kubio/colibri';
import { RichText } from '@wordpress/block-editor';

const settings = extendBlockMeta( metadata, {
	title: __( 'Button', 'kubio' ),
	icon: BlockIcons.Button,
	keywords: [
		__( 'button', 'kubio' ),
		__( 'cta', 'kubio' ),
		__( 'call to action', 'kubio' ),
	],
	parent: [ BUTTON_GROUP, VIDEO, DOWN_ARROW ],
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},

	edit: BlockEditWithRecommendations,

	save: ( { attributes } ) => <RichText.Content value={ attributes.text } />,

	// the text styles of the formats ( toolbar, the Button text field ) fall back to the link styles, like the toolbar
	// Style popover: the paragraph ones showed another color
	kubioTypographyPath: () => {
		return {
			nodeType: 'a',
		};
	},
} );

export { metadata, settings };
