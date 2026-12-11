import clsx from 'clsx';
import { __ } from '@wordpress/i18n';
// kubio: useDispatch for the settings button
import { useDispatch, useSelect } from '@wordpress/data';
import { useRef } from '@wordpress/element';
// kubio: removed the useViewportMatch import ( no parent selector )
import {
	getBlockType,
	hasBlockSupport,
	isReusableBlock,
	isTemplatePart,
} from '@wordpress/blocks';
// kubio: ToolbarButton for the settings button
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
// kubio start: the settings button toggles Kubio's block settings sidebar
import { KEEP_BLOCK_SETTINGS_SESSION_PROP, STORE_KEY } from '@kubio/constants';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { blockSettingsIcon } from '@kubio/icons';
// kubio end
import BlockMover from '../block-mover';
// kubio: Kubio's own parent selector ( an arrow icon, no inserter )
import BlockParentSelector from '../block-parent-selector';
import BlockControls from '../block-controls';
import __unstableBlockToolbarLastItem from './block-toolbar-last-item';
import BlockSettingsMenu from '../block-settings-menu';
import { ViewportVisibilityToolbar } from '../block-visibility';
import { BlockGroupToolbar } from '../convert-to-group-buttons';
import BlockEditVisuallyButton from '../block-edit-visually-button';
// kubio: removed the useShowHoveredOrFocusedGestures import ( no block outline on toolbar hover )
import { store as blockEditorStore } from '../../store';
import NavigableToolbar from '../navigable-toolbar';
import { useHasBlockToolbar } from './use-has-block-toolbar';
// kubio: removed the ChangeDesign and SwitchSectionStyle imports ( the toolbar regression to the Kubio toolbar removed
// change-design and switch-section-style )
import EditSectionButton from './edit-section-button';
import { unlock } from '../../lock-unlock';
import { deviceTypeKey } from '../../store/private-keys';
// kubio: removed the BlockToolbarIcon import ( Kubio's toolbar has no block switcher )
import { hasViewportBlockStyleState } from '../../hooks/block-style-state';

/**
 * Renders the block toolbar.
 *
 * @see https://github.com/WordPress/gutenberg/blob/HEAD/packages/block-editor/src/components/block-toolbar/README.md
 *
 * @param {Object}   props                             Components props.
 * @param {boolean}  props.hideDragHandle              Show or hide the Drag Handle for drag and drop functionality.
 * @param {boolean}  props.focusOnMount                Focus the toolbar when mounted.
 * @param {number}   props.__experimentalInitialIndex  The initial index of the toolbar item to focus.
 * @param {Function} props.__experimentalOnIndexChange Callback function to be called when the index of the focused toolbar item changes.
 * @param {string}   props.variant                     Style variant of the toolbar, also passed to the Dropdowns rendered from Block Toolbar Buttons.
 * @param {boolean}  props.showPlaceholder             While no block is selected, show the default block's icon and the mover, disabled.
 */
export function PrivateBlockToolbar( {
	hideDragHandle,
	focusOnMount,
	__experimentalInitialIndex,
	__experimentalOnIndexChange,
	variant = 'unstyled',
	showPlaceholder = false,
} ) {
	const {
		blockClientIds,
		// kubio: Kubio's toolbar conditions
		isContentOnlyEditingMode,
		hasParentPattern,
		isDefaultEditingMode,
		blockType,
		toolbarKey,
		shouldShowVisualToolbar,
		showParentSelector,
		isUsingBindings,
		isSectionContainer,
		hasContentOnlyLocking,
		showShuffleButton,
		showSlots,
		showGroupButtons,
		showBlockVisibilityButton,
		showSwitchSectionStyleButton,
		areSelectedBlocksHiddenOnViewport,
		showStyleStateSlot,
		canEdit,
		// kubio: the settings sidebar state
		isSettingsSidebarOpened,
	} = useSelect( ( select ) => {
		const { canEditBlock } = select( blockEditorStore );
		const {
			getBlockName,
			getBlockMode,
			getSelectedBlockClientIds,
			isBlockValid,
			getBlockEditingMode,
			getBlockAttributes,
			getSettings,
			getTemplateLock,
			getParentSectionBlock,
			getEnabledBlockParents,
			// kubio: hasParentPattern
			getBlockParentsByBlockName,
			isZoomOut,
			isSectionBlock,
			isBlockHiddenAtViewport,
			getSelectedBlockStyleState,
			isResponsiveEditing,
		} = unlock( select( blockEditorStore ) );
		const selectedBlockClientIds = getSelectedBlockClientIds();
		const selectedBlockClientId = selectedBlockClientIds[ 0 ];
		const parentSection = getParentSectionBlock( selectedBlockClientId );
		// The parent is the nearest one shown in List View and the breadcrumb,
		// skipping any disabled blocks in between.
		const parentClientId = getEnabledBlockParents(
			selectedBlockClientId,
			true
		)[ 0 ];
		const parentBlockName = getBlockName( parentClientId );
		const parentBlockType = getBlockType( parentBlockName );
		const editingMode = getBlockEditingMode( selectedBlockClientId );
		const _isDefaultEditingMode = editingMode === 'default';
		const _blockName = getBlockName( selectedBlockClientId );
		const isValid = selectedBlockClientIds.every( ( id ) =>
			isBlockValid( id )
		);
		const isVisual = selectedBlockClientIds.every(
			( id ) => getBlockMode( id ) === 'visual'
		);
		const _isUsingBindings =
			selectedBlockClientIds.length > 0 &&
			selectedBlockClientIds.every(
				( clientId ) =>
					!! getBlockAttributes( clientId )?.metadata?.bindings
			);

		// If one or more selected blocks are locked, do not show the BlockGroupToolbar.
		const _hasTemplateLock = selectedBlockClientIds.some(
			( id ) => getTemplateLock( id ) === 'contentOnly'
		);

		const _isZoomOut = isZoomOut();
		const _isSectionBlock = isSectionBlock( selectedBlockClientId );
		const _canEditBlock = canEditBlock( selectedBlockClientId );
		const _showSwitchSectionStyleButton =
			_canEditBlock && ( _isZoomOut || _isSectionBlock );

		const _currentDeviceType =
			getSettings()?.[ deviceTypeKey ]?.toLowerCase() || 'desktop';
		const _areSelectedBlocksHiddenOnViewport =
			selectedBlockClientIds.length > 0 &&
			selectedBlockClientIds.every( ( id ) =>
				isBlockHiddenAtViewport( id, _currentDeviceType )
			);
		// kubio: only for the core blocks; a Kubio block keeps its own toolbar controls on tablet / mobile
		const _isEditingResponsiveStyleState =
			!! selectedBlockClientId &&
			! _blockName?.startsWith( 'kubio/' ) &&
			isResponsiveEditing() &&
			hasViewportBlockStyleState(
				getSelectedBlockStyleState( selectedBlockClientId )
			);

		return {
			blockClientIds: selectedBlockClientIds,
			// kubio start: Kubio's toolbar conditions ( 7c233eb44, 4920bcadc ) need the content only mode and a parent pattern
			isContentOnlyEditingMode: editingMode === 'contentOnly',
			hasParentPattern: selectedBlockClientIds.every(
				( clientId ) =>
					getBlockParentsByBlockName( clientId, 'core/block', true )
						.length > 0
			),
			// kubio end
			isDefaultEditingMode: _isDefaultEditingMode,
			blockType: selectedBlockClientId && getBlockType( _blockName ),
			shouldShowVisualToolbar: isValid && isVisual,
			toolbarKey: `${ selectedBlockClientId }${ parentClientId }`,
			showParentSelector:
				! _isZoomOut &&
				parentBlockType &&
				( editingMode !== 'contentOnly' || !! parentSection ) &&
				getBlockEditingMode( parentClientId ) !== 'disabled' &&
				hasBlockSupport(
					parentBlockType,
					'__experimentalParentSelector',
					true
				) &&
				selectedBlockClientIds.length === 1 &&
				// kubio: no parent selector to the post content or a template part ( a section's parent, locked in the
				// Kubio editor )
				! [ 'core/post-content', 'core/template-part' ].includes(
					parentBlockName
				),
			isUsingBindings: _isUsingBindings,
			isSectionContainer: _isSectionBlock,
			hasContentOnlyLocking: _hasTemplateLock,
			showShuffleButton: _isZoomOut,
			showSlots: ! _isZoomOut && ! _isEditingResponsiveStyleState,
			showStyleStateSlot: ! _isZoomOut && _isEditingResponsiveStyleState,
			showGroupButtons: ! _isZoomOut,
			showBlockVisibilityButton: ! _isZoomOut,
			showSwitchSectionStyleButton: _showSwitchSectionStyleButton,
			areSelectedBlocksHiddenOnViewport:
				_areSelectedBlocksHiddenOnViewport,
			canEdit: _canEditBlock,
			// kubio: the settings sidebar state
			isSettingsSidebarOpened:
				select( STORE_KEY ).getKubioNavigationActiveButton() ===
				'block-settings',
		};
	}, [] );

	// kubio start: the settings button toggles Kubio's block settings sidebar
	const { setKubioNavigationActiveButton } = useDispatch( STORE_KEY );
	// opened, the block settings stay on for the next selections this page load ( navigation-sidebar ); closed from
	// here they stop ( user, 2026-11-20 )
	const [ , setKeepBlockSettings ] = useGlobalSessionProp(
		KEEP_BLOCK_SETTINGS_SESSION_PROP,
		false
	);

	const openSettingsSidebar = () => {
		if ( isSettingsSidebarOpened ) {
			setKeepBlockSettings( false );
		}
		setKubioNavigationActiveButton(
			isSettingsSidebarOpened ? null : 'block-settings'
		);
	};
	// kubio end

	const toolbarWrapperRef = useRef( null );

	const nodeRef = useRef();
	// kubio: removed the hover / focus gestures ( no block outline on toolbar hover ) and the large viewport check
	// ( no parent selector )

	const hasBlockToolbar = useHasBlockToolbar();
	const isPlaceholder = showPlaceholder && ! blockClientIds.length;
	if ( ! hasBlockToolbar && ! isPlaceholder ) {
		return null;
	}

	const isMultiToolbar = blockClientIds.length > 1;
	const isSynced =
		isReusableBlock( blockType ) || isTemplatePart( blockType );

	// Shifts the toolbar to make room for the parent block selector.
	const classes = clsx( 'block-editor-block-contextual-toolbar', {
		'has-parent': showParentSelector,
		'is-placeholder': isPlaceholder,
	} );

	const innerClasses = clsx( 'block-editor-block-toolbar', {
		'is-synced': isSynced,
		'is-connected': isUsingBindings,
	} );

	return (
		<NavigableToolbar
			focusEditorOnEscape
			shouldUseKeyboardFocusShortcut={ ! isPlaceholder }
			className={ classes }
			/* translators: accessibility text for the block toolbar */
			// kubio: the kubio text domain
			aria-label={ __( 'Block tools', 'kubio' ) }
			// The variant is applied as "toolbar" when undefined, which is the black border style of the dropdown from the toolbar popover.
			variant={ variant === 'toolbar' ? undefined : variant }
			focusOnMount={ focusOnMount }
			__experimentalInitialIndex={ __experimentalInitialIndex }
			__experimentalOnIndexChange={ __experimentalOnIndexChange }
			// Resets the index whenever the active block changes so
			// this is not persisted. See https://github.com/WordPress/gutenberg/pull/25760#issuecomment-717906169
			key={ toolbarKey }
		>
			<div ref={ toolbarWrapperRef } className={ innerClasses }>
				{ showParentSelector && ! isMultiToolbar && (
					<BlockParentSelector />
				) }
				{ /* kubio: the controls group only in the default editing mode, a content only block outside a pattern, or a synced block ( Kubio's toolbar, 7c233eb44 ) */ }
				{ ( shouldShowVisualToolbar ||
					isMultiToolbar ||
					isPlaceholder ) &&
					( isPlaceholder ||
						isDefaultEditingMode ||
						( isContentOnlyEditingMode && ! hasParentPattern ) ||
						isSynced ) && (
					// kubio: no hover / focus gestures
					<div ref={ nodeRef }>
						<ToolbarGroup className="block-editor-block-toolbar__block-controls">
							{ /* kubio: removed the BlockToolbarIcon ( the block switcher ) */ }
							{ ! isPlaceholder &&
								isDefaultEditingMode &&
								showBlockVisibilityButton && (
									<ViewportVisibilityToolbar
										clientIds={ blockClientIds }
									/>
								) }
							{ /* kubio: no lock button, the lock is in the options menu ( ⋮ ) and on the breadcrumb ( user, 2026-12-02 ) */ }
							{ /* kubio: the mover only in the default editing mode */ }
							{ ( isPlaceholder || isDefaultEditingMode ) && (
								<BlockMover
									clientIds={ blockClientIds }
									hideDragHandle={ hideDragHandle }
								/>
							) }
						</ToolbarGroup>
					</div>
				) }
				{ ! areSelectedBlocksHiddenOnViewport &&
					! hasContentOnlyLocking &&
					shouldShowVisualToolbar &&
					isMultiToolbar &&
					showGroupButtons && <BlockGroupToolbar /> }
				{ ! isPlaceholder && ! isMultiToolbar && canEdit && (
					<EditSectionButton clientId={ blockClientIds[ 0 ] } />
				) }
				{ /* kubio: removed the ChangeDesign ( zoom out shuffle ) and SwitchSectionStyle buttons */ }
				{ ! isPlaceholder &&
					! areSelectedBlocksHiddenOnViewport &&
					shouldShowVisualToolbar && (
						<>
							{ ! isSectionContainer && (
								<>
									{ showSlots && (
										<>
											<BlockControls.Slot
												group="parent"
												className="block-editor-block-toolbar__slot"
											/>
											<BlockControls.Slot
												group="block"
												className="block-editor-block-toolbar__slot"
											/>
											<BlockControls.Slot className="block-editor-block-toolbar__slot" />
											<BlockControls.Slot
												group="inline"
												className="block-editor-block-toolbar__slot"
											/>
										</>
									) }
									{ showStyleStateSlot && (
										<BlockControls.Slot
											group="style-state"
											className="block-editor-block-toolbar__slot"
										/>
									) }
								</>
							) }
							{ showSlots && (
								<>
									<BlockControls.Slot
										group="other"
										className="block-editor-block-toolbar__slot"
									/>
									<__unstableBlockToolbarLastItem.Slot />
								</>
							) }
						</>
					) }
				<BlockEditVisuallyButton clientIds={ blockClientIds } />
				{ /* kubio start: the button that opens Kubio's block settings sidebar */ }
				<ToolbarGroup>
					<ToolbarButton
						icon={ blockSettingsIcon }
						onClick={ openSettingsSidebar }
						isPressed={ isSettingsSidebarOpened }
						label={ __( 'All block settings', 'kubio' ) }
						className="block-editor-block-toolbar__settings"
					/>
				</ToolbarGroup>
				{ /* kubio end */ }
				{ /* kubio: the options menu only in the default editing mode */ }
				{ ( isPlaceholder || isDefaultEditingMode ) && (
					<BlockSettingsMenu clientIds={ blockClientIds } />
				) }
			</div>
		</NavigableToolbar>
	);
}

/**
 * Private prop of BlockToolbar: while no block is selected, show the default
 * block's icon, the mover and the options menu, disabled.
 */
export const showPlaceholderKey = Symbol( 'showPlaceholder' );

/**
 * Renders the block toolbar.
 *
 * @see https://github.com/WordPress/gutenberg/blob/HEAD/packages/block-editor/src/components/block-toolbar/README.md
 *
 * @param {Object}  props                Components props.
 * @param {boolean} props.hideDragHandle Show or hide the Drag Handle for drag and drop functionality.
 * @param {string}  props.variant        Style variant of the toolbar, also passed to the Dropdowns rendered from Block Toolbar Buttons.
 */
export default function BlockToolbar( props ) {
	const { hideDragHandle, variant } = props;
	return (
		<PrivateBlockToolbar
			hideDragHandle={ hideDragHandle }
			variant={ variant }
			showPlaceholder={ !! props[ showPlaceholderKey ] }
			focusOnMount={ undefined }
			__experimentalInitialIndex={ undefined }
			__experimentalOnIndexChange={ undefined }
		/>
	);
}
