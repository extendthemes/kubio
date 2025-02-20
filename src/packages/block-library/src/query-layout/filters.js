import { getNextSectionNameAndId } from '../section/config';
import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from '../blocks-list';
import { __ } from '@wordpress/i18n';

addFilter(
	'kubio.beforeInsertBlock',
	NamesOfBlocks.QUERY_LAYOUT,
	( item, hooks = {} ) => {
		if ( item?.name !== NamesOfBlocks.QUERY_LAYOUT ) {
			return item;
		}

		const title = __( 'Blog Layout', 'kubio' );

		const { anchor, name } = getNextSectionNameAndId( title, hooks );
		item.initialAttributes.anchor = anchor;
		item.initialAttributes.attrs = { name };

		return item;
	}
);
