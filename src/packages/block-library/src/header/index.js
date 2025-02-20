import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { experimentalLabal } from '../common/template-part/experimental-label';
import metadata from './block.json';
import edit from './edit';
import { elementsByName } from './elements';

const settings = extendBlockMeta( metadata, {
	title: __( 'Header', 'kubio' ),
	description: __(
		'You can replace the default page header with a custom one using the header template part. Create different headers for pages with different personalities.',
		'kubio'
	),
	__experimentalLabel: experimentalLabal(
		/* translators: Display header name */
		__( '%s (Header)', 'kubio' )
	),
	icon: BlockIcons.Header,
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
