import {
	convertTemplateFormatToBlock,
	createBlockWithDataHelper,
} from '@kubio/core';

import { logoDefault } from './logo';
import { menuDefault } from './menu';
import { ctaDefault } from './cta';
import { spacingDefault } from './spacing';

const NavigationColumnFactory = () => {
	const column = createBlockWithDataHelper( 'kubio/column', () => {} );
	column.innerBlocks = convertTemplateFormatToBlock( [
		logoDefault,
		menuDefault(),
	] );
	return column;
};

export {
	NavigationColumnFactory,
	logoDefault,
	menuDefault,
	ctaDefault,
	spacingDefault,
};
