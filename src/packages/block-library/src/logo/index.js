import edit from './edit';

import metadata from './block.json';
import { BlockIcons } from '@kubio/icons';
import { extendBlockMeta } from '@kubio/colibri';
import { elementsByName } from './elements';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Logo', 'kubio' ),
	description: __(
		'Make sure your visual identity is clear to your website visitors by adding your logo in a visible place.',
		'kubio'
	),
	keywords: [ __( 'logo', 'kubio' ), __( 'symbol', 'kubio' ) ],
	icon: BlockIcons.Logo,
	apiVersion: 2,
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
