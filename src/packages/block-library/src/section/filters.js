import { getNextSectionNameAndId } from './config';
import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from '../blocks-list';
import { __ } from '@wordpress/i18n';

// this filter tried to fix: http://mantis.extendstudio.net/view.php?id=0039571 - but it
addFilter(
	'kubio.beforeInsertBlock',
	NamesOfBlocks.SECTION,
	( item, hooks = {} ) => {
		if (
			item?.name === NamesOfBlocks.NAVIGATION ||
			item?.name === NamesOfBlocks.HERO
		) {
			const defaultName = NamesOfBlocks.NAVIGATION
				? __( 'Navigation', 'kubio' )
				: __( 'Hero', 'kubio' );
			const title = item.title ? item.title : defaultName;

			const { anchor, name } = getNextSectionNameAndId( title, hooks );
			item.initialAttributes.anchor = anchor;
			item.initialAttributes.attrs = { name };
		}
		return item;
	}
);
