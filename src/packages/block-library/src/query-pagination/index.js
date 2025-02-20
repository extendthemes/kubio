import { extendBlockMeta } from '@kubio/colibri';
import { __ } from '@wordpress/i18n';
import { metadata } from './metadata';
import { QueryPaginationEdit as edit } from './edit';
import save from '../row/save';
import { elementsByName } from '../row/elements';
import { variations } from './variations';
import { BlockIcons } from '@kubio/icons';

const settings = extendBlockMeta( metadata, {
	title: __( 'Pagination', 'kubio' ),
	description: __(
		'Use buttons only or buttons with numbers pagination to help your website visitors navigate your blog.',
		'kubio'
	),
	keywords: [ __( 'page', 'kubio' ), __( 'pagination', 'kubio' ) ],
	icon: BlockIcons.PostNavigationBar,
	providesContext: {
		'kubio/parentKubio': 'kubio',
	},
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save,
	variations,
} );

export { metadata, settings };
