import { AIWizard } from '@kubio/ai';
import { usePageTitle } from '@kubio/core';
import { useUIVersion } from '@kubio/core-hooks';
import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { KubioAI, SwitchPages } from '@kubio/icons';
import { fromHtmlEntities } from '@kubio/utils';
import { BlockToolbar } from '@wordpress/block-editor';
import { Button, Flex, FlexItem, Icon, Tooltip } from '@wordpress/components';
import { useViewportMatch } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { useCallback, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { cog, listView } from '@wordpress/icons';
import { PinnedItems } from '@wordpress/interface';
import classnames from 'classnames';
import _, { get } from 'lodash';
import { STORE_KEY } from '../../store/constants';
import { useIsAIPageGenerating } from '../ai/hooks/use-is-page-generator';
import {
	MENU_PAGES,
	MENU_ROOT,
} from '../navigation-sidebar/navigation-panel/constants';
import SaveButton from '../save-button';
import { AddBlockButton } from '../secondary-sidebar/inserter-sidebar';
import { EasyModeToggle } from './easy-mode-toggle';
import MoreMenu from './more-menu';
import { PredefinedLayouts } from './predefined-layouts';
import { PreviewOptions } from './preview-options';
import RedoButton from './undo-redo/redo';
import UndoButton from './undo-redo/undo';
import { ProItem } from '@kubio/pro';
import { AI_IN_PRO } from '@kubio/utils';
import { EditorHeaderToolbarSlotFill } from './toolbar-slotfill';

export default function Header( { openEntitiesSavedStates } ) {
	const {
		deviceType,
		isEditorSidebarOpened,
		shortcut,
		getBlockSelectionStart,
		isListViewOpen,
		listViewShortcut,
		isAICapabilityEnabled,
	} = useSelect( ( select ) => {
		const {
			__experimentalGetPreviewDeviceType,
			isFeatureActive,
			getEditedPostType,
			getEditedPostId,
			isInserterOpened,
			getTemplateId,
			getTemplatePartId,
			getEntity,
			getPage,
			getShowOnFront,
			isListViewOpened,
			isAICapabilityEnabled: isAICap,
		} = select( STORE_KEY );
		const { getEntityRecord } = select( 'core' );
		const { __experimentalGetTemplateInfo: getTemplateInfo } =
			select( 'core/editor' );

		const _templateId = getTemplateId();
		const _templatePartId = getTemplatePartId();

		const postType = getEditedPostType();
		const postId = getEditedPostId();
		const record = getEntityRecord( 'postType', postType, postId );

		let _entityTitle;

		if ( postType === 'wp_template' ) {
			_entityTitle = record?.title
				? record?.title?.raw
				: getTemplateInfo( record ).title;
		} else {
			_entityTitle = record?.slug;
		}

		const { getShortcutRepresentation } = select(
			'core/keyboard-shortcuts'
		);

		return {
			isListViewOpen: isListViewOpened(),
			deviceType: __experimentalGetPreviewDeviceType(),
			entityTitle: _entityTitle,
			hasFixedToolbar: isFeatureActive( 'fixedToolbar' ),
			template: record,
			templateType: postType,
			isInserterOpen: isInserterOpened(),

			templateId: _templateId,
			templatePartId: _templatePartId,
			entity: getEntity(),
			page: getPage(),
			showOnFront: getShowOnFront(),
			isEditorSidebarOpened: select( STORE_KEY ).isEditorSidebarOpened(),
			shortcut: getShortcutRepresentation(
				'core/edit-post/toggle-sidebar'
			),
			getBlockSelectionStart:
				select( 'core/block-editor' ).getBlockSelectionStart,
			listViewShortcut: getShortcutRepresentation(
				'kubio/edit-site/toggle-list-view'
			),
			isAICapabilityEnabled: isAICap(),
		};
	}, [] );

	const {
		__experimentalSetPreviewDeviceType: setPreviewDeviceType,
		openSidebar,
		closeSidebar,
	} = useDispatch( STORE_KEY );

	const { hideInsertionPoint } = useDispatch( 'core/block-editor' );

	const setDevice = useCallback( ( value ) => {
		hideInsertionPoint();
		setPreviewDeviceType( value );
	}, [] );

	const isLargeViewport = useViewportMatch( 'medium' );
	const displayBlockToolbar = false;
	// const displayBlockToolbar =
	// 	!isLargeViewport || deviceType !== 'Desktop' || hasFixedToolbar;
	const toggleGeneralSidebar = isEditorSidebarOpened
		? () => {
				closeSidebar();
				setIsListViewOpened( false );
		  }
		: () => {
				openSidebar(
					getBlockSelectionStart() ? `block-inspector` : `document`
				);
				setIsListViewOpened( false );
		  };

	const pageTitle = usePageTitle();

	const { isNavigationOpened } = useSelect( STORE_KEY );
	const {
		setIsNavigationPanelOpened,
		openNavigationPanelToMenu,
		setIsListViewOpened,
	} = useDispatch( STORE_KEY );

	const { uiVersion: KUBIO_UI_VERSION } = useUIVersion();

	const showTemplateInSidebar = () => {
		if ( isNavigationOpened() ) {
			setIsNavigationPanelOpened( false );
		} else if ( KUBIO_UI_VERSION === 2 ) {
			openNavigationPanelToMenu( MENU_PAGES );
		} else {
			openNavigationPanelToMenu( MENU_ROOT );
		}
	};

	const toggleListView = useCallback( () => {
		setIsListViewOpened( ! isListViewOpen );
	}, [ setIsListViewOpened, isListViewOpen ] );

	let displayToggleMainSidebar = true;

	switch ( KUBIO_UI_VERSION ) {
		case 2:
			displayToggleMainSidebar = false;
			break;
	}

	const isEditorReady = useGetGlobalSessionProp( 'ready', false );

	const isStarterSitesFeatureEnabled = get(
		window,
		[ 'kubioUtilsData', 'enable_starter_sites' ],
		true
	);

	const [ isAIModalVisible, toggleAIModal ] = useState( false );
	const [ , setIsAIGeneratingStarted ] = useIsAIPageGenerating();
	const onWizardFinished = () => {
		toggleAIModal( false );
		setIsAIGeneratingStarted( true );
	};
	const { isPage, isBlog, isWooPage } = useSelect( ( select ) => {
		const { getPage = _.noop, getIsBlogPage = _.noop } =
			select( 'kubio/edit-site' ) || {};
		const page = getPage();

		return {
			isPage: _.get( page, 'context.postType' ) === 'page',
			isBlog: getIsBlogPage(),
			isWooPage: select( STORE_KEY ).getIsWooCommercePage(),
		};
	}, [] );

	const pageSupportsAIGenerate = isPage && ! isBlog && ! isWooPage;
	const GeneratePageComponent = AI_IN_PRO ? ProItem : Button;
	return (
		<div className="edit-site-header">
			<div className="edit-site-header_start">
				<div className="edit-site-header__toolbar">
					{ isLargeViewport && (
						<>
							{ KUBIO_UI_VERSION === 1 && <AddBlockButton /> }
							<UndoButton />
							<RedoButton />

							<Button
								className="edit-site-header-toolbar__list-view-toggle"
								icon={ listView }
								isPressed={ isListViewOpen }
								/* translators: button label text should, if possible, be under 16 characters. */
								label={ __( 'List View', 'kubio' ) }
								onClick={ toggleListView }
								shortcut={ listViewShortcut }
							/>

							{ isEditorReady && isStarterSitesFeatureEnabled && (
								<PredefinedLayouts
									buttonIconOnly={ isAICapabilityEnabled }
								/>
							) }

							{ pageSupportsAIGenerate &&
								isAICapabilityEnabled && (
									<Tooltip
										text={ __(
											'AI page generation',
											'kubio'
										) }
									>
										<GeneratePageComponent
											tag={ Button }
											isProItem={ AI_IN_PRO }
											urlArgs={ {
												source: 'AI',
												content: 'generate-ai-page',
											} }
											icon={ KubioAI }
											className={
												'kubio-ai-button-in-header kubio-ai-button'
											}
											onClick={ () =>
												toggleAIModal( true )
											}
										>
											{ __( 'Generate page', 'kubio' ) }
										</GeneratePageComponent>
									</Tooltip>
								) }

							<EditorHeaderToolbarSlotFill.Slot />

							{ isAIModalVisible && (
								<AIWizard
									onFinish={ onWizardFinished }
									onCancel={ () => toggleAIModal( false ) }
									isRegenerate={ true }
								/>
							) }
						</>
					) }
					{ displayBlockToolbar && (
						<div className="edit-site-header-toolbar__block-toolbar">
							<BlockToolbar hideDragHandle />
						</div>
					) }
				</div>
			</div>

			<div className="edit-site-header_center">
				<div className="edit-site-document-actions">
					<div className="edit-site-document-actions__title-wrapper">
						<Button
							className="edit-site-document-actions__title"
							onClick={ showTemplateInSidebar }
							isPressed={ isNavigationOpened() }
							iconPosition={ 'right' }
							showTooltip={ true }
							label={
								isNavigationOpened()
									? __(
											'Close the site content panel',
											'kubio'
									  )
									: __( 'Change page', 'kubio' )
							}
						>
							<Flex align="center" justify="center">
								<FlexItem
									className={
										'edit-site-document-entity-title'
									}
								>
									<span
										className="kubio-entity-title-text"
										dangerouslySetInnerHTML={ {
											__html: sprintf(
												// translators: Editing current page
												__( 'Editing: %s', 'kubio' ),
												sprintf(
													'<span class="kubio-entity-title-name">%s</span>',
													fromHtmlEntities(
														pageTitle ??
															__(
																'Page',
																'kubio'
															)
													)
												)
											),
										} }
									/>
								</FlexItem>
								<FlexItem>
									<Icon icon={ SwitchPages } size={ 22 } />
								</FlexItem>
							</Flex>
						</Button>
					</div>
				</div>
			</div>

			<div className="edit-site-header_end">
				<div className="edit-site-header__actions">
					{ /* <EasyModeToggle /> */ }
					<PreviewOptions
						deviceType={ deviceType }
						setDeviceType={ setDevice }
					/>
					<SaveButton
						openEntitiesSavedStates={ openEntitiesSavedStates }
					/>
					{ displayToggleMainSidebar && (
						<Button
							icon={ cog }
							label={ __( 'Settings', 'kubio' ) }
							onClick={ toggleGeneralSidebar }
							isPressed={ isEditorSidebarOpened }
							aria-expanded={ isEditorSidebarOpened }
							className={ 'kubio-secondary-panel-toggler' }
							shortcut={ shortcut }
						/>
					) }
					<PinnedItems.Slot scope="kubio/edit-site" />
					<MoreMenu />
				</div>
			</div>
		</div>
	);
}
