import { name as navigation } from './navigation/block.json';
import { name as navigationTopBar } from './navigation-top-bar/block.json';
import { name as navigationSection } from './navigation-section/block.json';
import { name as navigationItems } from './navigation-normal/block.json';
import { name as navigationStickyItems } from './navigation-sticky/block.json';

const NamesOfBlocks = {
	NAVIGATION: navigation,
	NAVIGATION_SECTION: navigationSection,
	NAVIGATION_ITEMS: navigationItems,
	NAVIGATION_STICKY_ITEMS: navigationStickyItems,
	NAVIGATION_TOP_BAR: navigationTopBar,
};

export { NamesOfBlocks };
