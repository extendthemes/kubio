import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../blocks-list';

import { variationsFilter as offscreenContentVariationsFilter } from '../offscreen-content/variations-filter';

const variationsFilter = ( variation = {}, asTemplate = false ) => ( {
	...variation,
	innerBlocks: variation?.innerBlocks?.length
		? variation.innerBlocks
		: [
				composeBlockWithStyle(
					NamesOfBlocks.MENU_OFFSCREEN_CONTENT,
					{},
					offscreenContentVariationsFilter( null, asTemplate )
						.innerBlocks,
					asTemplate
				),
		  ],
} );

export { variationsFilter };
