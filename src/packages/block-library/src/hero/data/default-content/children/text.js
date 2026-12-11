import NamesOfBlocks from '../../../../blocks-list';
import { composeBlockWithStyle } from '@kubio/core';
import { __ } from '@wordpress/i18n';
const attributes = {
	content: __(
		'Say in two or three sentences what you do, who it is for and what makes it different. Visitors read this first, so keep it plain and specific.',
		'kubio'
	),
};

const props = {
	type: 'lead',
};

const textDefault = composeBlockWithStyle( NamesOfBlocks.TEXT, {
	props,
	attributes,
} );

export { textDefault };
