// kubio: every __() in this file uses the 'kubio' text domain
import { __ } from '@wordpress/i18n';
import {
	getBlockType,
	getUnregisteredTypeHandlerName,
	// kubio: Kubio blocks show no inspector tabs
	hasBlockSupport,
	store as blocksStore,
} from '@wordpress/blocks';
// kubio: removed the `MenuGroup` / `MenuItem` / `check` / `useDispatch` imports ( the block card and its states menu are not rendered )
import { __unstableMotion as motion } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useRef } from '@wordpress/element';
import { Text } from '@wordpress/ui';
import EditContents from './edit-contents';
import { PrivateBlockInspectorEditOriginal } from './edit-original-slot-fill';
import SkipToSelectedBlock from '../skip-to-selected-block';
// kubio: removed the `BlockCard` and `useBlockDisplayInformation` imports ( Kubio's sidebar has its own block header )
import MultiSelectionInspector from '../multi-selection-inspector';
import BlockVariationTransforms from '../block-variation-transforms';
// kubio: keep the fork-only BlockInfo slot ( a private API key )
import BlockInfo from '../block-info-slot-fill';
import { store as blockEditorStore } from '../../store';
import BlockStyles from '../block-styles';
import { ListViewContentPopover } from '../inspector-controls/list-view-content-popover';
import InspectorControls from '../inspector-controls';
import { BlockInspectorPreTabsSlot } from './inspector-pre-tabs-slot-fill';
import { default as InspectorControlsTabs } from '../inspector-controls-tabs';
import { SectionStyleControls } from '../inspector-controls-tabs/styles-tab';
import useInspectorControlsTabs from '../inspector-controls-tabs/use-inspector-controls-tabs';
import { PrivateInspectorControlsStyleStateAdvanced } from '../inspector-controls/groups';
import InspectorControlsLastItem from '../inspector-controls/last-item';
import AdvancedControls from '../inspector-controls-tabs/advanced-controls-panel';
import PositionControls from '../inspector-controls-tabs/position-controls-panel';
import useBlockInspectorAnimationSettings from './useBlockInspectorAnimationSettings';
// kubio: removed the `BlockStatesControl` import ( it lived in the block card )
import { BlockStateBadges } from '../../hooks/states';
import ContentTab from '../inspector-controls-tabs/content-tab';
import ViewportVisibilityInfo from '../block-visibility/viewport-visibility-info';
import { unlock } from '../../lock-unlock';
import {
	BlockStyleStateProvider,
	hasPseudoBlockStyleState,
	hasViewportBlockStyleState,
	isDefaultBlockStyleState,
} from '../../hooks/block-style-state';

function StyleInspectorSlots( {
	showAdvancedControls = true,
	showPositionControls = true,
	showBindingsControls = true,
} ) {
	return (
		<>
			<InspectorControls.Slot />
			<InspectorControls.Slot
				group="typography"
				label={ __( 'Typography', 'kubio' ) }
			/>
			<InspectorControls.Slot
				group="color"
				label={ __( 'Color', 'kubio' ) }
				className="color-block-support-panel__inner-wrapper"
			/>
			<InspectorControls.Slot
				group="background"
				label={ __( 'Background', 'kubio' ) }
				className="background-block-support-panel__inner-wrapper"
			/>
			<InspectorControls.Slot
				group="layout"
				label={ __( 'Layout', 'kubio' ) }
			/>
			<InspectorControls.Slot
				group="dimensions"
				label={ __( 'Dimensions', 'kubio' ) }
			/>
			<InspectorControls.Slot
				group="border"
				label={ __( 'Borders', 'kubio' ) }
			/>
			<InspectorControls.Slot
				group="elements"
				label={ __( 'Elements', 'kubio' ) }
				className="elements-block-support-panel__inner-wrapper"
			/>
			{ showPositionControls && <PositionControls /> }
			<InspectorControls.Slot group="styles" />
			{ showBindingsControls && (
				<InspectorControls.Slot group="bindings" />
			) }
			{ showAdvancedControls && (
				<div>
					<AdvancedControls />
				</div>
			) }
		</>
	);
}

function StyleStateInspectorSlots( {
	blockName,
	clientId,
	contentClientIds,
	isSectionBlock,
	selectedBlockStyleState,
} ) {
	const isViewportStyleState =
		hasViewportBlockStyleState( selectedBlockStyleState ) &&
		! hasPseudoBlockStyleState( selectedBlockStyleState );
	const showSectionStyleControls =
		isSectionBlock && blockName !== 'core/template-part';
	return (
		<>
			{ showSectionStyleControls && (
				<BlockStyleStateProvider value={ selectedBlockStyleState }>
					<SectionStyleControls
						blockName={ blockName }
						clientId={ clientId }
						contentClientIds={ contentClientIds }
					/>
				</BlockStyleStateProvider>
			) }
			{ ! showSectionStyleControls && (
				<>
					<InspectorControls.Slot
						group="typography"
						label={ __( 'Typography', 'kubio' ) }
					/>
					<InspectorControls.Slot
						group="color"
						label={ __( 'Color', 'kubio' ) }
						className="color-block-support-panel__inner-wrapper"
					/>
					<InspectorControls.Slot
						group="background"
						label={ __( 'Background', 'kubio' ) }
						className="background-block-support-panel__inner-wrapper"
					/>
					{ isViewportStyleState && (
						<InspectorControls.Slot
							group="layout"
							label={ __( 'Layout', 'kubio' ) }
						/>
					) }
					<InspectorControls.Slot
						group="dimensions"
						label={ __( 'Dimensions', 'kubio' ) }
					/>
					<InspectorControls.Slot
						group="border"
						label={ __( 'Borders', 'kubio' ) }
					/>
					<InspectorControls.Slot
						group="elements"
						label={ __( 'Elements', 'kubio' ) }
						className="elements-block-support-panel__inner-wrapper"
					/>
					{ isViewportStyleState && <PositionControls /> }
				</>
			) }
			{ ! isDefaultBlockStyleState( selectedBlockStyleState ) && (
				<InspectorControls.Slot group="style-state" />
			) }
			{ ! isDefaultBlockStyleState( selectedBlockStyleState ) && (
				<PrivateInspectorControlsStyleStateAdvanced.Slot />
			) }
		</>
	);
}

function BlockInspector() {
	const {
		selectedBlockCount,
		renderedBlockName,
		renderedBlockClientId,
		blockType,
		isSectionBlock,
		isSectionBlockInSelection,
		hasBlockStyles,
		// kubio: removed `editedContentOnlySection`, `showStateOnCanvas` and `blockStatesEditingEnabled` ( only the block cards used them )
		blockEditingMode,
		selectedBlockStyleState,
		isResponsiveEditing,
	} = useSelect( ( select ) => {
		const {
			getSettings,
			getSelectedBlockClientId,
			getSelectedBlockClientIds,
			getSelectedBlockCount,
			getBlockName,
			getParentSectionBlock,
			isSectionBlock: _isSectionBlock,
			getEditedContentOnlySection,
			isWithinEditedContentOnlySection,
			getBlockEditingMode,
			getSelectedBlockStyleState,
			isSelectedBlockStyleStateShownOnCanvas,
			isResponsiveEditing: _isResponsiveEditing,
		} = unlock( select( blockEditorStore ) );
		const { getBlockStyles } = select( blocksStore );
		const _selectedBlockClientId = getSelectedBlockClientId();
		const isWithinEditedSection = isWithinEditedContentOnlySection(
			_selectedBlockClientId
		);
		// kubio: a block with Kubio support keeps its own inspector inside a section ( Kubio's tabs around it are for that block )
		const _renderedBlockClientId =
			isWithinEditedSection ||
			( _selectedBlockClientId &&
				hasBlockSupport(
					getBlockName( _selectedBlockClientId ),
					'kubio'
				) )
				? _selectedBlockClientId
				: getParentSectionBlock( _selectedBlockClientId ) ||
				  _selectedBlockClientId;
		const _renderedBlockName =
			_renderedBlockClientId && getBlockName( _renderedBlockClientId );
		const _blockType =
			_renderedBlockName && getBlockType( _renderedBlockName );
		const selectedBlockClientIds = getSelectedBlockClientIds();
		const _isSectionBlockInSelection = selectedBlockClientIds.some(
			( id ) => _isSectionBlock( id )
		);
		const blockStyles =
			_renderedBlockName && getBlockStyles( _renderedBlockName );
		const _hasBlockStyles = blockStyles && blockStyles.length > 0;

		return {
			selectedBlockCount: getSelectedBlockCount(),
			renderedBlockClientId: _renderedBlockClientId,
			renderedBlockName: _renderedBlockName,
			blockType: _blockType,
			isSectionBlockInSelection: _isSectionBlockInSelection,
			isSectionBlock: _isSectionBlock( _renderedBlockClientId ),
			hasBlockStyles: _hasBlockStyles,
			editedContentOnlySection: getEditedContentOnlySection(),
			blockEditingMode: getBlockEditingMode( _renderedBlockClientId ),
			selectedBlockStyleState: _renderedBlockClientId
				? getSelectedBlockStyleState( _renderedBlockClientId )
				: undefined,
			showStateOnCanvas: isSelectedBlockStyleStateShownOnCanvas(
				_renderedBlockClientId
			),
			isResponsiveEditing: _isResponsiveEditing(),
			blockStatesEditingEnabled: getSettings().blockStatesEditingEnabled,
		};
	}, [] );

	// Separate useSelect for contentClientIds with proper dependencies
	const contentClientIds = useSelect(
		( select ) => {
			if ( ! isSectionBlock || ! renderedBlockClientId ) {
				return [];
			}

			const {
				getClientIdsOfDescendants,
				getBlockEditingMode,
				shouldRenderBlockListView,
			} = unlock( select( blockEditorStore ) );

			const descendants = getClientIdsOfDescendants(
				renderedBlockClientId
			);

			// Exclude items from the content tab that are already present in the
			// List View tab.
			const listViewDescendants = new Set();
			descendants.forEach( ( clientId ) => {
				if ( shouldRenderBlockListView( clientId ) ) {
					const listViewChildren =
						getClientIdsOfDescendants( clientId );
					listViewChildren.forEach( ( childId ) =>
						listViewDescendants.add( childId )
					);
				}
			} );

			return descendants.filter( ( current ) => {
				return (
					! listViewDescendants.has( current ) &&
					getBlockEditingMode( current ) === 'contentOnly'
				);
			} );
		},
		[ isSectionBlock, renderedBlockClientId ]
	);

	const availableTabs = useInspectorControlsTabs(
		blockType?.name,
		contentClientIds,
		isSectionBlock,
		hasBlockStyles
	);
	const hasMultipleTabs = availableTabs?.length > 1;

	// The block inspector animation settings will be completely
	// removed in the future to create an API which allows the block
	// inspector to transition between what it
	// displays based on the relationship between the selected block
	// and its parent, and only enable it if the parent is controlling
	// its children blocks.
	const blockInspectorAnimationSettings =
		useBlockInspectorAnimationSettings( blockType );

	const hasSelectedBlocks = selectedBlockCount > 1;
	const isBlockStyleStateSelected = ! isDefaultBlockStyleState(
		selectedBlockStyleState
	);

	if ( hasSelectedBlocks && ! isSectionBlockInSelection ) {
		return (
			<div className="block-editor-block-inspector">
				<MultiSelectionInspector />
				{ hasMultipleTabs ? (
					<InspectorControlsTabs tabs={ availableTabs } />
				) : (
					// kubio: the slots sit in a Kubio tabs wrapper ( the sidebar CSS targets it )
					<div className="block-editor-block-inspector__tabs kubio-core-blocks-tabs">
						<StyleInspectorSlots
							showAdvancedControls={ false }
							showPositionControls={ false }
							showBindingsControls={ false }
						/>
					</div>
				) }
			</div>
		);
	}

	if ( hasSelectedBlocks && isSectionBlockInSelection ) {
		return (
			<div className="block-editor-block-inspector">
				<MultiSelectionInspector />
			</div>
		);
	}

	const isRenderedBlockUnregistered =
		renderedBlockName === getUnregisteredTypeHandlerName();

	/*
	 * If the rendered block is of an unregistered type, avoid showing it as an actual selection
	 * because we want the user to focus on the unregistered block warning, not block settings.
	 */
	const shouldShowWarning =
		! blockType || ! renderedBlockClientId || isRenderedBlockUnregistered;

	if ( shouldShowWarning ) {
		return (
			<span className="block-editor-block-inspector__no-blocks">
				{ __( 'No block selected.', 'kubio' ) }
			</span>
		);
	}

	return (
		<BlockInspectorSingleBlockWrapper
			animate={ blockInspectorAnimationSettings }
			wrapper={ ( children ) => (
				<AnimatedContainer
					blockInspectorAnimationSettings={
						blockInspectorAnimationSettings
					}
					renderedBlockClientId={ renderedBlockClientId }
				>
					{ children }
				</AnimatedContainer>
			) }
		>
			<BlockInspectorSingleBlock
				renderedBlockClientId={ renderedBlockClientId }
				blockName={ blockType.name }
				isSectionBlock={ isSectionBlock }
				availableTabs={ availableTabs }
				contentClientIds={ contentClientIds }
				hasBlockStyles={ hasBlockStyles }
				// kubio: removed the `editedContentOnlySection`, `showStateOnCanvas` and `blockStatesEditingEnabled` props ( only the block cards used them )
				blockEditingMode={ blockEditingMode }
				selectedBlockStyleState={ selectedBlockStyleState }
				isResponsiveEditing={ isResponsiveEditing }
				isBlockStyleStateSelected={ isBlockStyleStateSelected }
			/>
		</BlockInspectorSingleBlockWrapper>
	);
}

const BlockInspectorSingleBlockWrapper = ( { animate, wrapper, children } ) => {
	return animate ? wrapper( children ) : children;
};

const AnimatedContainer = ( {
	blockInspectorAnimationSettings,
	renderedBlockClientId,
	children,
} ) => {
	const animationOrigin =
		blockInspectorAnimationSettings &&
		blockInspectorAnimationSettings.enterDirection === 'leftToRight'
			? -50
			: 50;

	return (
		<motion.div
			animate={ {
				x: 0,
				opacity: 1,
				transition: {
					ease: 'easeInOut',
					duration: 0.14,
				},
			} }
			initial={ {
				x: animationOrigin,
				opacity: 0,
			} }
			key={ renderedBlockClientId }
		>
			{ children }
		</motion.div>
	);
};

const BlockInspectorSingleBlock = ( {
	// The block that is displayed in the inspector. This is the block whose
	// controls and information are shown to the user.
	renderedBlockClientId,
	blockName,
	isSectionBlock,
	availableTabs,
	contentClientIds,
	hasBlockStyles,
	blockEditingMode,
	selectedBlockStyleState,
	isResponsiveEditing,
	// kubio: removed the `editedContentOnlySection`, `showStateOnCanvas` and `blockStatesEditingEnabled` props ( only the block cards used them )
} ) => {
	const listViewRef = useRef( null );
	// kubio start: Kubio blocks show no inspector tabs ( Kubio's sidebar has its own )
	const hasKubioSupport = hasBlockSupport( blockName, 'kubio' );
	const isKubioBlock = blockName.startsWith( 'kubio/' );
	const hasMultipleTabs = ! hasKubioSupport && availableTabs?.length > 1;
	// kubio end
	const isEditingStyleState =
		// kubio: Kubio blocks have their own states
		! isKubioBlock &&
		( ( hasViewportBlockStyleState( selectedBlockStyleState ) &&
			isResponsiveEditing ) ||
			hasPseudoBlockStyleState( selectedBlockStyleState ) );
	// When a style state is active, the badges replace the block description.
	const showStateBadges =
		blockEditingMode === 'default' && isEditingStyleState;
	// kubio: removed the block cards' data and the style state change handlers ( Kubio's sidebar has its own block header )

	return (
		<div className="block-editor-block-inspector">
			{ /* kubio: removed the parent and the block `BlockCard`s and their states menu ( Kubio's sidebar has its own block header ) */ }
			{ showStateBadges && (
				<div className="block-editor-block-inspector__state-badges">
					<Text
						variant="body-sm"
						className="block-editor-block-inspector__state-badges-text"
					>
						{
							/* translators: Instructive text shown before the style state badges in the block inspector; the badges indicate the style states the user is currently editing. */
							__( 'Editing:', 'kubio' )
						}
					</Text>
					<BlockStateBadges
						name={ blockName }
						value={ selectedBlockStyleState }
						isResponsiveEditing={ isResponsiveEditing }
					/>
				</div>
			) }
			<ViewportVisibilityInfo clientId={ renderedBlockClientId } />
			<EditContents clientId={ renderedBlockClientId } />
			<PrivateBlockInspectorEditOriginal.Slot
				fillProps={ { clientId: renderedBlockClientId } }
			/>
			{ ! isEditingStyleState && (
				<BlockVariationTransforms
					blockClientId={ renderedBlockClientId }
				/>
			) }
			{ /* kubio: keep the fork-only BlockInfo slot */ }
			<BlockInfo.Slot />
			<BlockInspectorPreTabsSlot />
			{ isEditingStyleState && (
				<StyleStateInspectorSlots
					clientId={ renderedBlockClientId }
					contentClientIds={ contentClientIds }
					isSectionBlock={ isSectionBlock }
					selectedBlockStyleState={ selectedBlockStyleState }
				/>
			) }
			{ ! isEditingStyleState && hasMultipleTabs && (
				<>
					<InspectorControlsTabs
						hasBlockStyles={ hasBlockStyles }
						clientId={ renderedBlockClientId }
						blockName={ blockName }
						tabs={ availableTabs }
						isSectionBlock={ isSectionBlock }
						contentClientIds={ contentClientIds }
					/>
				</>
			) }
			{ ! isEditingStyleState && ! hasMultipleTabs && (
				<>
					{ hasBlockStyles && (
						<BlockStyles clientId={ renderedBlockClientId } />
					) }
					<ContentTab contentClientIds={ contentClientIds } />
					<InspectorControls.Slot group="content" />
					<InspectorControls.Slot group="list" ref={ listViewRef } />
					<ListViewContentPopover listViewRef={ listViewRef } />
					{ ! isSectionBlock && (
						<StyleInspectorSlots
							// kubio: no Advanced panel for Kubio blocks and the post content ( Kubio's sidebar has its own )
							showAdvancedControls={
								! isKubioBlock &&
								blockName !== 'core/post-content'
							}
						/>
					) }
				</>
			) }
			{ ! isEditingStyleState && <InspectorControlsLastItem.Slot /> }
			<SkipToSelectedBlock key="back" />
		</div>
	);
};

/**
 * @see https://github.com/WordPress/gutenberg/blob/HEAD/packages/block-editor/src/components/block-inspector/README.md
 */
export default BlockInspector;
