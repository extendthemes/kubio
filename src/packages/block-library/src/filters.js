import { select } from '@wordpress/data';
import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from './blocks-list';

const { FOOTER, COPYRIGHT, MENU_OFFSCREEN_CONTENT } = NamesOfBlocks;

const REMOVE_LOCK = {
	remove: true,
};

// a guard against deleting the footer's copyright line by mistake
addFilter(
	'kubio.is_block_locked',
	'kubio.copyright_remove_guard',
	( locked, block ) => {
		const { getClientIdsOfDescendants, getBlockParents, getBlockName } =
			select( 'core/block-editor' );

		const parentNames = getBlockParents( block.clientId ).map(
			( clientId ) => getBlockName( clientId )
		);

		if (
			! parentNames.includes( FOOTER ) &&
			! parentNames.includes( MENU_OFFSCREEN_CONTENT )
		) {
			return locked;
		}

		if (
			block.name === COPYRIGHT ||
			getClientIdsOfDescendants( block.clientId ).some(
				( clientId ) => getBlockName( clientId ) === COPYRIGHT
			)
		) {
			return REMOVE_LOCK;
		}

		return locked;
	}
);
