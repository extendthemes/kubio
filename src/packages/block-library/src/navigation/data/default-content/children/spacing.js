import NamesOfBlocks from '../../../../blocks-list';
import { composeBlockWithStyle } from '@kubio/core';

const attributes = {};
const props = {};

const spacingDefault = composeBlockWithStyle( NamesOfBlocks.SPACER, {
	props,
	attributes,
} );

export { spacingDefault };
