import { PRO_BLOCKS } from '@kubio/utils';
import { __ } from '@wordpress/i18n';
import { isEmpty } from 'lodash';

const isPro = ( snippet ) => {
	const blockType = snippet[ 0 ].replace( 'kubio/', '' );
	if ( PRO_BLOCKS.includes( blockType ) ) {
		return true;
	}

	if ( ! isEmpty( snippet[ 2 ] ) ) {
		let returned = false;
		snippet[ 2 ].some( ( i ) => {
			if ( isPro( i ) ) {
				returned = true;
			}
			return false;
		} );
		return returned;
	}

	return false;
};

const getGetTemplatePartBlocks = ( entity ) => {
	return entity?.blocks || [];
};

const modalStateOptions = [
	{ label: __( 'Add new', 'kubio' ), value: 'add_new' },
	// translators: verb: update an existing item ( replace a saved block preset, or the current image with the one picked from the gallery )
	{ label: __( 'Update', 'kubio' ), value: 'update' },
];

export { isPro, getGetTemplatePartBlocks, modalStateOptions };
