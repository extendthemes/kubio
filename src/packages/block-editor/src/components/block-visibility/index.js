export { default as BlockVisibilityModal } from './modal';
export { default as useBlockVisibility } from './use-block-visibility';
export { default as ViewportVisibilityToolbar } from './viewport-toolbar';
import ViewportVisibilityToolbar from './viewport-toolbar';
import BlockVisibilityViewportMenuItem from './viewport-menu-item';
export { default as ViewportVisibilityInfo } from './viewport-visibility-info';
export { getBlockVisibilityLabel } from './utils';

const BlockVisibilityMenuItem = BlockVisibilityViewportMenuItem;
const BlockVisibilityToolbar = ViewportVisibilityToolbar;
export {
	BlockVisibilityViewportMenuItem,
	BlockVisibilityMenuItem,
	BlockVisibilityToolbar,
};
