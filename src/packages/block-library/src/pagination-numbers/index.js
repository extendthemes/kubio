import { elementsByName } from './elements';
import metadata from './block.json';
import { __ } from '@wordpress/i18n';
import { extendBlockMeta } from '@kubio/colibri';
import { BlockIcons } from '@kubio/icons';
import { PaginationNumbersEdit as edit } from './edit';

const settings = extendBlockMeta( metadata, {
	title: __( 'Pagination Numbers', 'kubio' ),
	description: __(
		'Use numbers for your blog pagination to help your website visitors discover the content they need easily.',
		'kubio'
	),
	keywords: [ __( 'pagination', 'kubio' ), __( 'number', 'kubio' ) ],
	icon: BlockIcons.BlogPagination,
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
