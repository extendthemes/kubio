import { elementsByName } from '../button/elements';
import { metadata } from './metadata';
import { __ } from '@wordpress/i18n';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';

import edit from './edit';

import { RichText } from '@wordpress/block-editor';

const settings = extendBlockMeta( metadata, {
	title: __( 'Pagination Nav Button', 'kubio' ),
	description: __(
		'Adjust your blog pagination with nice buttons. Choose your icons and stylize them the way you need.',
		'kubio'
	),
	keywords: [ __( 'pagination', 'kubio' ), __( 'navigation', 'kubio' ) ],
	icon: BlockIcons.PaginationNavButton,
	apiVersion: 3,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,

	save: ( { attributes } ) => <RichText.Content value={ attributes.text } />,
} );

export { metadata, settings };
