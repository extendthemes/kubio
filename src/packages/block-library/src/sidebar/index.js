import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { experimentalLabal } from '../common/template-part/experimental-label';
import metadata from './block.json';
import edit from './edit';
import { elementsByName } from './elements';

const settings = extendBlockMeta( metadata, {
	title: __( 'Sidebar', 'kubio' ),
	description: __(
		'You can create separate sidebars for web pages, blog, and articles, in order to create different user journeys.',
		'kubio'
	),
	__experimentalLabel: experimentalLabal(
		/* translators: Display sidebar name */
		__( '%s (Sidebar)', 'kubio' )
	),
	icon: BlockIcons.Sidebar,
	keywords: [ __( 'Sidebar', 'kubio' ) ],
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
