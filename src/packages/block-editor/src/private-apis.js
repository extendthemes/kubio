// kubio: the fork uses its vendored global-styles-engine ( the npm one opts in to private APIs under a name WP 7.0 rejects )
import { privateApis as globalStylesEnginePrivateApis } from './global-styles-engine';
import * as globalStyles from './components/global-styles';
import { ExperimentalBlockEditorProvider } from './components/provider';
import { lock, unlock } from './lock-unlock';
import { getRichTextValues } from './components/rich-text/get-rich-text-values';
import ResizableBoxPopover from './components/resizable-box-popover';
import { default as PrivateQuickInserter } from './components/inserter/quick-inserter';
import {
	SEARCH_RANK,
	normalizeString,
	searchItems,
	// kubio start: the 7.1 keys 7.2 removed ( core 7.0 / 7.1 scripts still unlock them )
	extractWords,
	getNormalizedSearchTerms,
	// kubio end
} from './utils/search-ranking';
import { getPopulatedCategories } from './components/inserter/block-patterns-tab/utils';
import { PrivateListView } from './components/list-view';
import InspectorControlsLastItem from './components/inspector-controls/last-item';
import { PrivateBlockInspectorEditOriginal } from './components/block-inspector/edit-original-slot-fill';
import { useHasBlockToolbar } from './components/block-toolbar/use-has-block-toolbar';
import { showPlaceholderKey as blockToolbarShowPlaceholderKey } from './components/block-toolbar';
import {
	cleanEmptyObject,
	usePrivateStyleOverride,
	// kubio: the fork-only useStyleOverride key
	useStyleOverride,
} from './hooks/utils';
import {
	isDefaultBlockStyleState,
	// kubio start: the 7.1 keys 7.2 removed ( block-library 7.0 / 7.1 style states )
	getStyleForState,
	setStyleForState,
	// kubio end
} from './hooks/block-style-state';
import BlockQuickNavigation from './components/block-quick-navigation';
import { LayoutStyle } from './components/block-list/layout';
import BlockManager from './components/block-manager';
import { BlockRemovalWarningModal } from './components/block-removal-warning-modal';
import {
	setBackgroundStyleDefaults,
	useLayoutClasses,
	useLayoutStyles,
	BlockStyleVariationOverridesWithConfig,
	useZoomOut,
	// kubio: the WP 7.0 name ( 7.0 wp-editor style revisions unlock it )
	__unstableBlockStyleVariationOverridesWithConfig,
} from './hooks';
import DimensionsTool from './components/dimensions-tool';
import ResolutionTool from './components/resolution-tool';
import TextAlignmentControl from './components/text-alignment-control';
import { usesContextKey } from './components/rich-text/format-edit';
import {
	ExperimentalBlockCanvas,
	BlockCanvasCover,
} from './components/block-canvas';
import { useFlashEditableBlocks } from './components/use-flash-editable-blocks';
import {
	selectBlockPatternsKey,
	reusableBlocksSelectKey,
	currentUserIdSelectKey,
	userPatternCategoriesSelectKey,
	globalStylesDataKey,
	globalStylesLinksDataKey,
	sectionRootClientIdKey,
	mediaEditKey,
	// kubio: the fork-only essentialFormatKey
	essentialFormatKey,
	getMediaSelectKey,
	deviceTypeKey,
	isIsolatedEditorKey,
	isNavigationOverlayContextKey,
	isNavigationPostEditorKey,
	mediaUploadOnSuccessKey,
	mediaSideloadFromUrlKey,
	openMediaEditorModalKey,
} from './store/private-keys';
import { requiresWrapperOnCopy } from './components/writing-flow/utils';
import { PrivateBlockPopover } from './components/block-popover';
import { PrivateInserterLibrary } from './components/inserter/library';
import { PrivatePublishDateTimePicker } from './components/publish-date-time-picker';
import useSpacingSizes from './components/spacing-sizes-control/hooks/use-spacing-sizes';
import useBlockDisplayTitle from './components/block-title/use-block-display-title';
import TabbedSidebar from './components/tabbed-sidebar';
import NoteIconSlotFill from './components/collab/note-icon-slot';
import NoteIconToolbarSlotFill from './components/collab/note-icon-toolbar-slot';
import HTMLElementControl from './components/html-element-control';
import {
	useBlockElementRef,
	useBlockElement,
} from './components/block-list/use-block-props/use-block-refs';
import { LinkPicker } from './components/link-picker';
import useRemoteUrlData from './components/link-control/use-rich-url-data';
import { PrivateBlockContext } from './components/block-list/private-block-context';
import useListViewPanelState from './components/use-list-view-panel-state';
import InnerContent from './components/inner-content';
import { useNativeUndo, usesNativeUndo } from './utils/native-undo';
import {
	isHashLink,
	isRelativePath,
} from './components/link-control/is-url-like';
import { isElementVisible } from './utils/dom';
// kubio start: the fork-only keys Kubio uses, and PrivateRichText ( a 7.1 key 7.2 removed )
import { useBlockEditingMode } from './components/block-editing-mode';
import BlockInfo from './components/block-info-slot-fill';
import { ComposedPrivateInserter as PrivateInserter } from './components/inserter';
import {
	default as ReusableBlocksRenameHint,
	useReusableBlocksRenameHint,
} from './components/inserter/reusable-block-rename-hint';
import { useCanBlockToolbarBeFocused } from './utils/use-can-block-toolbar-be-focused';
import { PrivateRichText } from './components/rich-text';
// kubio end

const { getDuotoneFilter } = unlock( globalStylesEnginePrivateApis );

/**
 * Private `@wordpress/block-editor` APIs.
 */
// kubio: also exported as `experiments`
const experiments = {};
lock( experiments, {
	...globalStyles,
	PrivateBlockInspectorEditOriginal,
	ExperimentalBlockCanvas,
	BlockCanvasCover,
	ExperimentalBlockEditorProvider,
	getDuotoneFilter,
	getRichTextValues,
	PrivateQuickInserter,
	SEARCH_RANK,
	normalizeString,
	PrivateListView,
	ResizableBoxPopover,
	InspectorControlsLastItem,
	useHasBlockToolbar,
	blockToolbarShowPlaceholderKey,
	cleanEmptyObject,
	isDefaultBlockStyleState,
	usePrivateStyleOverride,
	BlockQuickNavigation,
	LayoutStyle,
	BlockManager,
	BlockRemovalWarningModal,
	useLayoutClasses,
	useLayoutStyles,
	DimensionsTool,
	ResolutionTool,
	TabbedSidebar,
	TextAlignmentControl,
	usesContextKey,
	useFlashEditableBlocks,
	HTMLElementControl,
	useZoomOut,
	globalStylesDataKey,
	globalStylesLinksDataKey,
	selectBlockPatternsKey,
	requiresWrapperOnCopy,
	PrivateInserterLibrary,
	reusableBlocksSelectKey,
	currentUserIdSelectKey,
	userPatternCategoriesSelectKey,
	PrivateBlockPopover,
	PrivatePublishDateTimePicker,
	useSpacingSizes,
	useBlockDisplayTitle,
	BlockStyleVariationOverridesWithConfig,
	setBackgroundStyleDefaults,
	sectionRootClientIdKey,
	NoteIconSlotFill,
	NoteIconToolbarSlotFill,
	mediaEditKey,
	getMediaSelectKey,
	deviceTypeKey,
	isIsolatedEditorKey,
	isNavigationOverlayContextKey,
	isNavigationPostEditorKey,
	mediaUploadOnSuccessKey,
	mediaSideloadFromUrlKey,
	openMediaEditorModalKey,
	useBlockElement,
	useBlockElementRef,
	LinkPicker,
	useRemoteUrlData,
	PrivateBlockContext,
	useListViewPanelState,
	isHashLink,
	isRelativePath,
	InnerContent,
	useNativeUndo,
	usesNativeUndo,
	isElementVisible,
	getPopulatedCategories,
	searchItems,
	// kubio start: the 7.1 keys 7.2 removed ( core 7.0 / 7.1 scripts still unlock them )
	getStyleForState,
	setStyleForState,
	PrivateRichText,
	extractWords,
	getNormalizedSearchTerms,
	// kubio end
	// kubio start: the WP 7.0 names 7.1 renamed ( 7.0 wp-editor unlocks them: the notes slots, the style revisions )
	CommentIconSlotFill: NoteIconSlotFill,
	CommentIconToolbarSlotFill: NoteIconToolbarSlotFill,
	__unstableBlockStyleVariationOverridesWithConfig,
	// kubio end
	// kubio start: the fork-only keys Kubio uses
	BlockInfo,
	PrivateInserter,
	ReusableBlocksRenameHint,
	useReusableBlocksRenameHint,
	essentialFormatKey,
	useBlockEditingMode,
	useCanBlockToolbarBeFocused,
	useStyleOverride,
	// kubio end
} );

// kubio start: the fork also exports `experiments`, `lock` and `unlock` ( gutentag-block-editor.js re-exports them )
const privateApis = experiments;

export { experiments, lock, privateApis, unlock };
// kubio end
