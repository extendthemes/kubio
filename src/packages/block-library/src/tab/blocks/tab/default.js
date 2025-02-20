import { composeBlockWithStyle } from '@kubio/core';
import NamesOfBlocks from '../../../blocks-list';

const tabItems = composeBlockWithStyle( NamesOfBlocks.TAB_ITEMS );
const tabNavigation = composeBlockWithStyle( NamesOfBlocks.TAB_NAVIGATION );
const TabDefault = [ tabNavigation, tabItems ];
export { TabDefault };
