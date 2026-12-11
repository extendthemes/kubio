/**
 * The parts of @wordpress/interface 4.18 the Kubio editor uses ( the layout with the drawer, the fullscreen mode, the
 * header slots ). Copied, not imported: the bundled package also registered its old `core/interface` store, which
 * wp-editor already registers, and called the deprecated `withPluginContext` on load.
 */
export { default as InterfaceSkeleton } from './interface-skeleton';
export { default as FullscreenMode } from './fullscreen-mode';
export { default as PinnedItems } from './pinned-items';
export { default as ActionItem } from './action-item';
