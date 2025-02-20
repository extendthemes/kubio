import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { experimentalLabal } from '../common/template-part/experimental-label';
import metadata from './block.json';
import edit from './edit';
import { elementsByName } from './elements';

const settings = extendBlockMeta( metadata, {
	title: __( 'Footer', 'kubio' ),
	description: __(
		'You can replace the default page footer with a custom one using the footer template part. Various footers can be assigned to various pages.',
		'kubio'
	),
	__experimentalLabel: experimentalLabal(
		/* translators: Display footer name */
		__( '%s (Footer)', 'kubio' )
	),
	icon: BlockIcons.Footer,
	keywords: [ __( 'Footer', 'kubio' ) ],
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
		multiple: false,
	},
	edit,
} );

export { metadata, settings };
