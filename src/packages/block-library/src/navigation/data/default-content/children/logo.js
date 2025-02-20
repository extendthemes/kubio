import NamesOfBlocks from '../../../../blocks-list';
import { composeBlockWithStyle } from '@kubio/core';

const attributes = {};
const props = {};

const logoDefault = composeBlockWithStyle( NamesOfBlocks.LOGO, {
	props,
	attributes,
} );

export { logoDefault };
