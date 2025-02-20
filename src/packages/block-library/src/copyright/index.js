import edit from './edit';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { __ } from '@wordpress/i18n';
import { elementsByName } from './elements';
import { BlockIcons } from '@kubio/icons';
import { RichText } from '@wordpress/block-editor';

const settings = extendBlockMeta( metadata, {
	title: __( 'Copyright Text', 'kubio' ),
	description: __(
		'Add a stylish copyright notice to your website whenever it becomes available to the public.',
		'kubio'
	),
	keywords: [ __( 'copyright', 'kubio' ), __( 'trademark', 'kubio' ) ],
	icon: BlockIcons.Copyright,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save: ( { attributes } ) => (
		<RichText.Content value={ attributes.template } />
	),
} );

export { metadata, settings };
