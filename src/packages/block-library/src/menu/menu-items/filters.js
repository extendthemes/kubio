import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from '../../blocks-list';
import _ from 'lodash';

addFilter( 'kubio.savePresetInCloud.beforeSave', 'menuItems', ( block ) => {
	if ( block.name !== NamesOfBlocks.MENU_ITEMS ) {
		return block;
	}

	_.unset( block, 'attributes.location' );
	_.unset( block, 'attributes.id' );
	return block;
} );
