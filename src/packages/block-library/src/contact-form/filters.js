import NamesOfBlocks from '../blocks-list';
import { addFilter } from '@wordpress/hooks';
import _ from 'lodash';

addFilter( 'kubio.savePresetInCloud.beforeSave', 'contactForm', ( block ) => {
	if ( block.name !== NamesOfBlocks.CONTACT_FORM ) {
		return block;
	}

	_.unset( block, 'attributes.shortcode' );
	_.unset( block, 'attributes.formId' );
	return block;
} );
