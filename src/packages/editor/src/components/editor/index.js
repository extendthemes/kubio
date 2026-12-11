import { initializeGutentagPatterns } from '@kubio/block-patterns';
/**
 * WordPress dependencies
 */
import { AIDataProvider } from '@kubio/ai';
import { STORE_KEY } from '@kubio/constants';
import { markLastChangeAsPersistent } from '@kubio/core';
import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { KubioGlobalDataContextProvider } from '@kubio/global-data';
import {
	BlockBreadcrumb,
	BlockContextProvider,
	ToolsPanelContext,
} from '@wordpress/block-editor';
import { Popover, SlotFillProvider } from '@wordpress/components';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { EntityProvider } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import { FrontPageRevertNotice } from '../front-page-revert-popup';
import { WpmlTranslateModal } from '../multilanguage';

import {
	EditorNotices,
	store as editorStore,
	UnsavedChangesWarning,
} from '@wordpress/editor';
import { InlineNotices as NoticesInlineNotices } from '@wordpress/notices';
import {
	createPortal,
	memo,
	useEffect,
	useLayoutEffect,
	useMemo,
	useState,
} from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { FullscreenMode, InterfaceSkeleton } from '../interface';
import { ShortcutProvider } from '@wordpress/keyboard-shortcuts';
import { PluginArea } from '@wordpress/plugins';
import classNames from 'classnames';
import _, { isString } from 'lodash';
import {
	AIFromGetStarted,
	AIPageGenerator,
	BlackWizardOnboarding,
	BlackWizardSkeleton,
	EditorAiPostGenerateInterface,
	EmptyPageChecker,
	StartWithAIFrontPage,
	ZeroCreditsModal,
} from '../ai';
import { ClassicThemeBlockEditor, FSEThemeBlockEditor } from '../block-editor';
import { useResponsiveEditingSync } from '../block-editor/use-responsive-editing-sync';
import { KubioCustomSection } from '../custom-sections';
import { GuestAiGeneratedSitesEditor } from '../guest-ai-generated-sites-editor';
import KeyboardShortcuts from '../keyboard-shortcuts';
import { KubioBlogTemplate } from '../kubio-blog-template';
import NavigationSidebar, {
	NavigationPanelFrame,
	NavigationPanelSlot,
} from '../navigation-sidebar';
import { EditorSnackbars } from '../notices';
import { HoveredSectionProvider } from '../providers';
import URLQueryController from '../url-query-controller';
import { KubioEditorStateProvider } from './editor-state-provider';
import InitialSectionAction from './initial-section-action';

// wp.notices.InlineNotices replaces wp.editor.EditorNotices ( deprecated since WP 7.0 )
const InlineNotices = NoticesInlineNotices || EditorNotices;

const interfaceLabels = {
	secondarySidebar: __( 'Block Library', 'kubio' ),
	drawer: __( 'Navigation Sidebar', 'kubio' ),
};

let updatedFullWidthTemplateByPostId = {};
const WithEditorCurrentEntity = createHigherOrderComponent(
	( WrappedComponent ) => {
		return ( { initialSettings } ) => {
			const {
				isFullscreenActive,
				settings,
				templateId,
				templateType,
				page,
				isListViewOpen,
				isFSETemplate,
				showBlockInspector,
			} = useSelect( ( select ) => {
				const {
					isFeatureActive,
					getSettings,
					getEditedPostType,
					getEditedPostId,
					getPage,
					isListViewOpened,
					getKubioNavigationActiveButton,
				} = select( STORE_KEY );

				const postType = getEditedPostType();
				const postId = getEditedPostId();

				// The currently selected entity to display. Typically template or template part.
				return {
					isFullscreenActive: isFeatureActive( 'fullscreenMode' ),
					settings: getSettings(),
					templateType: postType,
					page: getPage(),
					templateId: postId,
					isFSETemplate: !! postId && !! postType,
					isListViewOpen: isListViewOpened(),
					showBlockInspector:
						getKubioNavigationActiveButton() === 'block-inspector',
				};
			}, [] );

			const {
				postId,
				post,
				currentTemplateId,
				isKubioTheme,
				pageTemplates,
			} = useSelect(
				( select ) => {
					const postId_ = _.get( page, [ 'context', 'postId' ] );
					const postType = _.get( page, [ 'context', 'postType' ] );
					const { getEntityRecords, getEntityRecord } =
						select( 'core' );

					const {
						getTemplateId = _.noop,
						getAvailablePageTemplates,
					} = select( 'kubio/edit-site' );

					if ( ! postId_ || ! postType ) {
						return {
							postId: null,
							currentTemplateId: null,
							isKubioTheme: null,
							post: {},
							pageTemplates: [],
						};
					}

					const isTemplate = [
						'wp_template',
						'wp_template_part',
					].includes( postType );

					// Ideally the initializeEditor function should be called using the ID of the REST endpoint.
					// to avoid the special case.
					let postObject;
					if ( isTemplate ) {
						const posts = getEntityRecords( 'postType', postType, {
							wp_id: postId_,
						} );
						postObject = posts?.[ 0 ];
					} else {
						postObject = getEntityRecord(
							'postType',
							postType,
							parseInt( postId_ )
						);
					}
					const currentTemplateId_ = getTemplateId();

					const { getEditorSettings } = select( editorStore );
					const isKubioTheme_ =
						getEditorSettings().supportsTemplateMode;

					return {
						postId: postId_,
						currentTemplateId: currentTemplateId_,
						isKubioTheme: isKubioTheme_,
						pageTemplates: getAvailablePageTemplates?.(),
						post: postObject || null,
					};
				},
				[ page ]
			);

			const { createInfoNotice } = useDispatch( 'core/notices' );

			const { editEntityRecord } = useDispatch( 'core' );
			const { updateEditorSettings, setEditedPost } =
				useDispatch( 'core/editor' );

			// Keep the defaultTemplateTypes in the core/editor settings too,
			// so that they can be selected with core/editor selectors in any editor.
			// This is needed because edit-site doesn't initialize with EditorProvider,
			// which internally uses updateEditorSettings as well.
			const { defaultTemplateTypes } = settings;
			useEffect( () => {
				updateEditorSettings( {
					...initialSettings,
					defaultTemplateTypes,
				} );
			}, [
				defaultTemplateTypes,
				initialSettings,
				updateEditorSettings,
			] );

			// setup editor with post data for page settings.
			useLayoutEffect( () => {
				const id = _.get( page, [ 'context', 'postId' ] );
				const type = _.get( page, [ 'context', 'postType' ] );
				if ( id && type ) {
					setEditedPost( type, id );
				}
				// eslint-disable-next-line react-hooks/exhaustive-deps
			}, [ page?.context?.postId, page?.context?.postType ] );
			useLayoutEffect( () => {
				if ( ! postId ) {
					return;
				}
				//when changing page reset the check
				updatedFullWidthTemplateByPostId = {};
			}, [ postId ] );
			const fullWidthTemplateSlug = pageTemplates?.find?.( ( item ) =>
				item.value?.includes?.( 'full-width' )
			)?.value;
			//full width template is set from php. This logic is used to make an edit to the template so it updates
			//on save
			useLayoutEffect( () => {
				if (
					post &&
					post.type === 'page' &&
					// if post was marked as saved in kubio we should not change the template on the next open
					! post.meta?.saved_in_kubio &&
					isString( currentTemplateId )
				) {
					//for third party themes the full width template is called kubio-full-width
					const currentTemplateSlug =
						currentTemplateId?.split?.( '//' )?.[ 1 ];
					const templateIsFullWidth =
						currentTemplateSlug &&
						currentTemplateSlug === fullWidthTemplateSlug;
					const postContent = _.get( post, [ 'content', 'raw' ] );
					const postSavedTemplate = _.get( post, 'template' );
					const postId_ = _.get( post, 'id' );
					const postType = _.get( post, 'type' );
					if (
						! postContent &&
						templateIsFullWidth &&
						postSavedTemplate === '' &&
						! updatedFullWidthTemplateByPostId[ postId_ ]
					) {
						updatedFullWidthTemplateByPostId[ postId_ ] = true;
						markLastChangeAsPersistent();
						editEntityRecord( 'postType', postType, postId_, {
							template: fullWidthTemplateSlug,
						} );
						createInfoNotice(
							__(
								'New empty page detected. Page template was set to "Full Width"',
								'kubio'
							),
							{
								type: 'snackbar',
							}
						);
					}
				}
				// eslint-disable-next-line react-hooks/exhaustive-deps
			}, [
				currentTemplateId,
				editEntityRecord,
				isKubioTheme,
				post,
				postId,
				fullWidthTemplateSlug,
			] );

			const props = {
				startGeneratingAIFrontPage:
					initialSettings.startGeneratingAIFrontPage,
				isListViewOpen,
				isFullscreenActive,
				templateId,
				templateType,
				page,
				isFSETemplate,
				startWithAIFrontPage: settings.startWithAIFrontPage || false,
				__experimentalGlobalStylesBaseStyles:
					settings.__experimentalGlobalStylesBaseStyles,
				__experimentalGlobalStylesUserEntityId:
					settings.__experimentalGlobalStylesUserEntityId,
				showBlockInspector,
			};

			return (
				<>
					<WrappedComponent { ...props } />
					<URLQueryController />
				</>
			);
		};
	},
	'WithEditorCurrentEntity'
);

function Editor( props ) {
	useResponsiveEditingSync();
	const {
		__experimentalGlobalStylesUserEntityId,
		templateId,
		templateType,
		page,
		isFSETemplate,
		startWithAIFrontPage,
		startGeneratingAIFrontPage,
	} = props;

	const isReady = useGetGlobalSessionProp( 'ready', false );

	const blockContext = useMemo( () => {
		return {
			...page?.context,
		};
	}, [ page ] );

	useEffect( () => initializeGutentagPatterns(), [] );

	const { createErrorNotice } = useDispatch( 'core/notices' );
	const [ , setClassicThemeIframeRefreshKey ] = useState( 1 );

	//use this hack to reload the iframe to have fewer side effects even if it's uglier
	//is usefull for siteleads integration on non fse themes to refresh the iframe when changes to the widget is made
	top.kubioOnReloadClassicThemeIframeContent = () => {
		// eslint-disable-next-line no-restricted-syntax -- a new state value to force a re-render, not an id
		setClassicThemeIframeRefreshKey( Math.random() );
	};
	function onPluginAreaError( name ) {
		createErrorNotice(
			sprintf(
				/* translators: %s: plugin name */
				__(
					'The "%s" plugin has encountered an error and cannot be rendered.',
					'kubio'
				),
				name
			)
		);
	}

	const blockContextContent = (
		<KubioEditorStateProvider
			blockContext={ blockContext }
			templateId={ templateId }
			templateType={ templateType }
			page={ page }
		>
			<AIDataProvider>
				<KubioGlobalDataContextProvider>
					<HoveredSectionProvider>
						<ToolsPanelContext>
							<BlockContextProvider value={ blockContext }>
								<KeyboardShortcuts.Register />
								<BlackWizardSkeleton>
									<BlackWizardOnboarding />
									<EditorAiPostGenerateInterface />
									<InterfaceSkeleton
										labels={ interfaceLabels }
										drawer={ <NavigationSidebar /> }
										secondarySidebar={
											<NavigationPanelFrame>
												<NavigationPanelSlot />
											</NavigationPanelFrame>
										}
										notices={ <EditorSnackbars /> }
										content={
											<>
												<InlineNotices />
												{ isFSETemplate && (
													<FSEThemeBlockEditor />
												) }
												{ ! isFSETemplate && (
													<ClassicThemeBlockEditor />
												) }
												<KeyboardShortcuts />
												<div
													id={
														'kubio-toolbar-boundary'
													}
												/>
											</>
										}
										footer={
											<>
												<BlockBreadcrumb />
											</>
										}
									/>
								</BlackWizardSkeleton>
								{ createPortal(
									<div className="kubio-popover-slot-container">
										<Popover.Slot />
										<Popover.Slot name="kubio-popover-slot" />
									</div>,
									document.body
								) }
								<PluginArea onError={ onPluginAreaError } />
								<AIPageGenerator />
								<InitialSectionAction />
							</BlockContextProvider>
						</ToolsPanelContext>
					</HoveredSectionProvider>
				</KubioGlobalDataContextProvider>
				<EmptyPageChecker />
				<AIFromGetStarted enabled={ startGeneratingAIFrontPage } />
				<GuestAiGeneratedSitesEditor />
			</AIDataProvider>
		</KubioEditorStateProvider>
	);

	return (
		<div className={ classNames( 'kubio-editor-wrapper' ) }>
			<SlotFillProvider>
				<FullscreenMode isActive />
				<UnsavedChangesWarning />
				<ShortcutProvider style={ { height: '100%' } }>
					<EntityProvider kind="root" type="site">
						{ isFSETemplate && (
							<EntityProvider
								kind="postType"
								type={ templateType }
								id={ templateId }
							>
								<EntityProvider
									kind="postType"
									type="wp_global_styles"
									id={
										__experimentalGlobalStylesUserEntityId
									}
								>
									{ blockContextContent }
								</EntityProvider>
							</EntityProvider>
						) }
						{ ! isFSETemplate && blockContextContent }
					</EntityProvider>
				</ShortcutProvider>

				{ isReady && (
					<>
						<KubioCustomSection />
						<KubioBlogTemplate
							blockContext={ blockContext }
							templateId={ templateId }
							templateType={ templateType }
							page={ page }
						/>
						<WpmlTranslateModal />
						<FrontPageRevertNotice />
					</>
				) }
				{ startWithAIFrontPage && <StartWithAIFrontPage /> }
				<ZeroCreditsModal />
			</SlotFillProvider>
		</div>
	);
}

export default compose( WithEditorCurrentEntity, memo )( Editor );
