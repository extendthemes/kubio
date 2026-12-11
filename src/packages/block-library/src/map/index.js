import edit from './edit';
import { elementsByName } from './elements';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';

const settings = extendBlockMeta( metadata, {
	title: __( 'Map', 'kubio' ),
	description: __(
		'Embed Google Maps, insert your desired address, adjust zoom, height, and hover behavior.',
		'kubio'
	),
	icon: BlockIcons.Map,
	keywords: [
		__( 'map', 'kubio' ),
		__( 'google map', 'kubio' ),
		__( 'location', 'kubio' ),
		__( 'address', 'kubio' ),
	],
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
} );

export { metadata, settings };
