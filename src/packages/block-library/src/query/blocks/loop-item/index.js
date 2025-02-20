import { extendBlockMeta } from '@kubio/colibri';
import { InnerBlocks } from '@wordpress/block-editor';
import { addFilter } from '@wordpress/hooks';
import { sprintf, __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../../blocks-list';
import {
	DEFAULT_ITEM_TEMPLATE_SLUG,
	POST_ITEM_TEMPLATE_LABELS,
} from '../../hooks/const';
import { edit } from './edit';
import { elementsByName } from './elements';
import { metadata } from './metadata';
import { BlockIcons } from '@kubio/icons';

const settings = extendBlockMeta( metadata, {
	title: __( 'Post item template', 'kubio' ),
	__experimentalLabel: ( attributes ) => {
		if ( attributes.slug === DEFAULT_ITEM_TEMPLATE_SLUG ) {
			return __( 'Post item template', 'kubio' );
		}

		return sprintf(
			// translators: %s - is the template name e.g. Default item template , Odd item template
			__( '%s item template', 'kubio' ),
			POST_ITEM_TEMPLATE_LABELS[ attributes.slug ]
		);
	},
	icon: BlockIcons.PostItemTemplate,
	keywords: [],
	apiVersion: 2,
	supports: {
		kubio: {
			elementsByName,
		},
		reusable: false,
		html: false,
	},
	edit,
	save: () => <InnerBlocks.Content />,
} );

const blogContentBlocks = [ NamesOfBlocks.LOOP_ITEM ];

addFilter(
	'kubio.should-allow-unlink',
	'kubio.should-allow-unlink.loop-item-content',
	( currentValue, { name } ) => {
		if ( blogContentBlocks.indexOf( name ) !== -1 ) {
			return false;
		}

		return currentValue;
	}
);

export { metadata, settings };
