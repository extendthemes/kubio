import edit from './edit';
import metadata from './block.json';
import { extendBlockMeta } from '@kubio/colibri';
import { elementsByName } from './elements';
import { BlockIcons } from '@kubio/icons';
import { RichText } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

const settings = extendBlockMeta( metadata, {
	title: __( 'Icon list item', 'kubio' ),
	icon: BlockIcons.IconList,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
		lightBlockWrapper: true,
	},
	edit,
	save: ( { attributes } ) => <RichText.Content value={ attributes.text } />,
	// the item text has no style of its own ( the list styles the text of all its items ): the text formats of the
	// toolbar style the text itself, the whole text when nothing is selected
	kubioTypographyPath: () => ( { inline: true } ),
} );

export { metadata, settings };
