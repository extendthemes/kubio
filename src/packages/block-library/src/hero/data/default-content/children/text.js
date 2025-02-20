import NamesOfBlocks from '../../../../blocks-list';
import { composeBlockWithStyle } from '@kubio/core';
import { __ } from '@wordpress/i18n';
const attributes = {
	content: __( 'And the subtitle is better.', 'kubio' ),
};

const props = {
	type: 'lead',
};

const textDefault = composeBlockWithStyle( NamesOfBlocks.TEXT, {
	props,
	attributes,
} );

export { textDefault };
