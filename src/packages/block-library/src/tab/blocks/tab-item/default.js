import { composeBlockWithStyle } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import NamesOfBlocks from '../../../blocks-list';

const TabItemDefault = [
	composeBlockWithStyle( NamesOfBlocks.TEXT, {
		attributes: {
			text: __( 'Tab content', 'kubio' ),
		},
	} ),
];
export { TabItemDefault };
