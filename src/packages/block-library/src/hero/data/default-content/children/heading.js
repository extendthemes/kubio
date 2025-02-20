import NamesOfBlocks from '../../../../blocks-list';
import { composeBlockWithStyle } from '@kubio/core';
import { __ } from '@wordpress/i18n';

const attributes = {
	content: __( 'Your awesome site title goes here.', 'kubio' ),
	kubio: {
		props: {
			level: 1,
		},
	},
};

const props = {};

const headingDefault = composeBlockWithStyle( NamesOfBlocks.HEADING, {
	props,
	attributes,
} );

export { headingDefault };
