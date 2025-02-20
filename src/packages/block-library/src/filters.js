import { select } from '@wordpress/data';
import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from './blocks-list';
import { getBackendData } from '@kubio/utils';

const { FOOTER, COPYRIGHT, MENU_OFFSCREEN_CONTENT } = NamesOfBlocks;

const DEFAULT_BLOCK_LOCK = {
	remove: true,
};

const EXTENDED_BLOCK_LOCK = {
	...DEFAULT_BLOCK_LOCK,
	edit: true,
	move: true,
};

const NO_LOCK = {
	remove: false,
	edit: false,
	move: false,
};

const freeLockedSet = new Map();

// the next { is used to simulate a block indent for #if
{
	addFilter(
		'kubio.is_block_locked',
		'kubio.is_block_locked_free',
		( locked, block ) => {
			if ( getBackendData( 'activatedOnStage2' ) ) {
				if ( freeLockedSet.has( block.clientId ) ) {
					return freeLockedSet.get( block.clientId );
				}

				const { getClientIdsOfDescendants, getBlockParents, getBlock } =
					select( 'core/block-editor' );

				const parentBlockNames = getBlockParents( block.clientId ).map(
					( clientId ) => getBlock( clientId )?.name
				);

				if (
					parentBlockNames.includes( FOOTER ) ||
					parentBlockNames.includes( MENU_OFFSCREEN_CONTENT )
				) {
					let lockValue = DEFAULT_BLOCK_LOCK;

					if ( block.name === COPYRIGHT ) {
						lockValue = EXTENDED_BLOCK_LOCK;
					} else {
						const children = getClientIdsOfDescendants(
							block.clientId
						).map( ( id ) => getBlock( id )?.name );

						// add lock only for the parents of the copyright block
						if ( children.includes( COPYRIGHT ) ) {
							lockValue = DEFAULT_BLOCK_LOCK;
						} else {
							lockValue = NO_LOCK;
						}
					}

					freeLockedSet.set( block.clientId, lockValue );
					return lockValue;
				}
			}

			return locked;
		}
	);

	addFilter(
		'kubio.can_select_block',
		'kubio.is_copyright_block_unselectable_free',
		( selectable, block ) => {
			if (
				getBackendData( 'activatedOnStage2' ) &&
				block?.name === COPYRIGHT
			) {
				return false;
			}

			return selectable;
		}
	);
}
// the previous } is used to simulate a block indent for #if
