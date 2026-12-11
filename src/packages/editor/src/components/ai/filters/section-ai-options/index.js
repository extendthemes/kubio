import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter, applyFilters } from '@wordpress/hooks';

import { getNamesOfBlocks } from '@kubio/block-library';
import { STORE_KEY } from '@kubio/constants';
import { useIsInButtonActionPage, useTemplatePartLock } from '@kubio/core';
import {
	KubioAI,
	PredesignedLayoutsIcon,
	RegenerateContentIcon,
} from '@kubio/icons';
import { findBlockByName } from '@kubio/utils';
import {
	Dropdown,
	MenuGroup,
	MenuItem,
	ToolbarButton,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useCallback, useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Icon, insertAfter, insertBefore } from '@wordpress/icons';
import classnames from 'classnames';
import _, { noop } from 'lodash';
import { useIsAISetupComplete } from '../../hooks/use-is-ai-setup-complete';
import { useAddSectionMenu } from './between-sections-inserter';
import { ProItem } from '@kubio/pro';
import GenerateSectionModal from './generate-section-modal';
import { useReplaceActions } from './use-replace-callbacks';

const { HERO, HEADER, NAVIGATION, SECTION, CONTENT } = getNamesOfBlocks();

const useIsUnlocked = ( { clientId } ) => {
	const { templatePartArea, templatePartWithSidebar } = useSelect(
		( select ) => {
			const { getBlockRootClientId, getBlock } =
				select( 'core/block-editor' );
			const parentClientId = getBlockRootClientId( clientId );
			const parentBlock = getBlock( parentClientId );
			const clientBlock = getBlock( clientId );

			const contentBlock = findBlockByName(
				clientBlock,
				'core/post-content'
			);
			const sidebarBlock = findBlockByName(
				clientBlock,
				'kubio/sidebar'
			);

			const isTemplatePartWithSidebar =
				contentBlock !== undefined && sidebarBlock !== undefined;

			const isTemplatePartArea = ( () => {
				const templatePartAreaByBlockName = {
					'kubio/header': 'header',
					'kubio/footer': 'footer',
					'kubio/sidebar': 'sidebar',
				};
				return _.get(
					templatePartAreaByBlockName,
					parentBlock?.name,
					false
				);
			} )();

			return {
				templatePartArea: isTemplatePartArea,
				templatePartWithSidebar: isTemplatePartWithSidebar,
			};
		},
		[ clientId ]
	);

	let { isUnlocked } = useTemplatePartLock( templatePartArea );

	//if the block is not in a template part mark is as unlocked
	if ( ! templatePartArea ) {
		isUnlocked = true;
	}

	return { isUnlocked, templatePartWithSidebar };
};

const AIToolbarDropdown = ( { dataHelper } ) => {
	const { blockName } = dataHelper;

	const isRegenerateContentDisabled = useMemo( () => {
		return dataHelper?.getAttribute?.( 'attrs.isPlaceholder', false );
	}, [ dataHelper ] );

	const { replaceDesignFromGallery: replaceDesignFromGalleryBase } =
		useReplaceActions();

	const [ summaryModalVisible, setSummaryModalVisible ] = useState( false );
	const replaceRef = useRef( null );

	let askForSummary = false;

	const previousSummary = dataHelper?.getAttribute?.(
		'kubioAI.meta.summary',
		''
	);

	if ( replaceRef.current?.type === 'regenerate' ) {
		askForSummary = true;
	} else if ( ! [ HERO, HEADER, NAVIGATION ].includes( blockName ) ) {
		askForSummary = ! previousSummary;
	}

	const replaceDesign = useCallback( () => {
		replaceRef.current = {
			type: 'surprise',
		};

		setSummaryModalVisible( true );
	}, [] );

	// Regenerate
	const replaceContent = useCallback( () => {
		replaceRef.current = {
			type: 'regenerate',
		};

		setSummaryModalVisible( true );
	}, [ replaceRef ] );

	const replaceDesignFromGallery = useCallback( () => {
		replaceDesignFromGalleryBase( ( pattern, insert ) => {
			replaceRef.current = {
				type: 'hand-pick',
				pattern,
				insert,
			};
			setSummaryModalVisible( true );
		} );
	}, [ replaceDesignFromGalleryBase, replaceRef ] );

	const onChangeSection = () => {
		setSummaryModalVisible( false );
		replaceDesignFromGallery();
	};

	const menuItems = useMemo( () => {
		return [
			{
				name: 'surprise-me',
				label: __( 'Surprise me', 'kubio' ),
				description: __(
					'Kubio AI chooses a section and writes the content for you.',
					'kubio'
				),
				icon: KubioAI,
				onClick: replaceDesign,
			},
			{
				name: 'hand-pick',
				label: __( 'Hand pick a design', 'kubio' ),
				description: __(
					'You choose a section, Kubio AI writes your content.',
					'kubio'
				),
				icon: PredesignedLayoutsIcon,
				onClick: replaceDesignFromGallery,
				className: 'kubio-select-from-template-gallery-button',
			},
			{
				name: 'regenerate-content',
				label: __( 'Regenerate content', 'kubio' ),
				description: __(
					'Kubio AI will keep the same design but regenerate the text and images.',
					'kubio'
				),
				icon: RegenerateContentIcon,
				onClick: replaceContent,
			},
		].filter( ( item ) => {
			if ( item.name === 'regenerate-content' ) {
				return ! isRegenerateContentDisabled;
			}

			return true;
		} );
	}, [
		replaceDesign,
		replaceDesignFromGallery,
		replaceContent,
		isRegenerateContentDisabled,
	] );

	return (
		<>
			{ summaryModalVisible && (
				<GenerateSectionModal
					setVisible={ setSummaryModalVisible }
					sectionRef={ replaceRef }
					onChangeSection={ onChangeSection }
					askForSummary={ askForSummary }
				/>
			) }
			<Dropdown
				renderToggle={ ( { isOpen, onToggle } ) => (
					<ToolbarButton
						className="kubio-ai-toolbar-button"
						icon={ KubioAI }
						label={ __( 'AI section', 'kubio' ) }
						isPressed={ isOpen }
						onClick={ onToggle }
					/>
				) }
				// the look of the "Add section" menu between sections ( its classes, dropdown-with-hover-with-description.js )
				popoverProps={ {
					className:
						'kubio-ai-toolbar-button__dropdown-popover kubio-ai-design-section-button__dropdown__popup',
				} }
				// an item opens the library or a modal: close the menu first, it stayed on top of them
				renderContent={ ( { onClose } ) => (
					<MenuGroup>
						{ menuItems.map( ( item ) => (
							<MenuItem
								key={ item.name }
								onClick={ () => {
									onClose();
									item.onClick();
								} }
							>
								<div
									className={ classnames(
										'kubio-ai-design-section-button__dropdown',
										item.className
									) }
								>
									<div className="kubio-ai-design-section-button__dropdown__icon">
										<Icon icon={ item.icon } />
									</div>
									<div className="kubio-ai-design-section-button__dropdown__content">
										<div className="kubio-ai-design-section-button__dropdown__content__label">
											{ item.label }
										</div>
										<div className="kubio-ai-design-section-button__dropdown__content__description">
											{ item.description }
										</div>
									</div>
								</div>
							</MenuItem>
						) ) }
					</MenuGroup>
				) }
			/>
		</>
	);
};

// the section's AI is off while editing a template part on its own, on a section holding the post content, and where
// a filter says so ( the navigation ); shared by the toolbar button and the section's cog
const useIsRegenerateDisabled = ( { clientId, blockName } ) => {
	const { isEditingTemplatePart, hasPostContentChild } = useSelect(
		( select ) => {
			const { getEditedPostType } = select( 'kubio/edit-site' );
			const { getBlock } = select( 'core/block-editor' );

			const postType = getEditedPostType();
			const block = getBlock( clientId );
			const postContent = findBlockByName( block, 'core/post-content' );

			return {
				isEditingTemplatePart: postType === 'wp_template_part',
				hasPostContentChild: !! postContent,
			};
		},
		[ clientId ]
	);

	return useMemo( () => {
		const showRegenerateButton = applyFilters(
			'kubio.section-ai-options.showRegenerateButton',
			true,
			blockName
		);

		return (
			! showRegenerateButton ||
			isEditingTemplatePart ||
			hasPostContentChild
		);
	}, [ blockName, hasPostContentChild, isEditingTemplatePart ] );
};

const AIToolbarButton = ( props ) => {
	const { clientId, blockName } = props.dataHelper;
	const [ aiSetupModal, aiCheckSetup, isAIConnected ] =
		useIsAISetupComplete();

	const { isUnlocked, templatePartWithSidebar } = useIsUnlocked( {
		clientId,
	} );

	const isRegenerateDisabled = useIsRegenerateDisabled( {
		clientId,
		blockName,
	} );

	if ( isRegenerateDisabled ) {
		return null;
	}

	const showConnectButton =
		! isAIConnected || ! isUnlocked || templatePartWithSidebar;

	return (
		<>
			{ aiSetupModal }
			{ showConnectButton && (
				<ToolbarButton
					className="kubio-ai-toolbar-button"
					icon={ KubioAI }
					label={ __( 'AI section', 'kubio' ) }
					onClick={ ! isUnlocked ? noop : aiCheckSetup }
				/>
			) }
			{ ! showConnectButton && <AIToolbarDropdown { ...props } /> }
		</>
	);
};

const withSectionAIToolbarOptions = createHigherOrderComponent(
	( CurrentExtras ) => ( props ) => {
		const { dataHelper } = props;
		const blockName = dataHelper?.blockName;

		// the "Kubio AI capabilities" switch hides the button
		const isAIEnabled = useSelect( ( select ) => {
			return select( STORE_KEY ).isAICapabilityEnabled();
		}, [] );
		// a button action's page ( Edit design ): no AI, the section belongs to that page
		const isInButtonActionPage = useIsInButtonActionPage(
			dataHelper?.clientId
		);

		if (
			isAIEnabled &&
			! isInButtonActionPage &&
			[ HERO, HEADER, NAVIGATION, SECTION ].includes( blockName )
		) {
			return (
				<>
					<AIToolbarButton { ...props } />
					<CurrentExtras { ...props } />
				</>
			);
		}

		if (
			blockName === SECTION &&
			! dataHelper.getParentClientId() &&
			dataHelper.hasDescendantOfType( CONTENT )
		) {
			return <CurrentExtras { ...props } />;
		}

		return <CurrentExtras { ...props } />;
	},
	'withSectionAIToolbarOptions'
);

addFilter(
	'kubio.ExtraToolbarControl',
	'kubio/ai/with-section-ai-toolbar-options',
	withSectionAIToolbarOptions
);

// the section's cog ( block-library section-cog ): "Regenerate content", the AI menu's item, with its modal
const withSectionCogRegenerate = createHigherOrderComponent(
	( SectionCog ) => ( props ) => {
		const { dataHelper, extraMenuItems = [] } = props;
		const { clientId, blockName } = dataHelper;

		const isAIEnabled = useSelect( ( select ) => {
			return select( STORE_KEY ).isAICapabilityEnabled();
		}, [] );
		const [ aiSetupModal, aiCheckSetup, isAIConnected ] =
			useIsAISetupComplete();
		const { isUnlocked, templatePartWithSidebar } = useIsUnlocked( {
			clientId,
		} );
		const isRegenerateDisabled = useIsRegenerateDisabled( {
			clientId,
			blockName,
		} );
		const isPlaceholder = dataHelper?.getAttribute?.(
			'attrs.isPlaceholder',
			false
		);

		const { replaceDesignFromGallery } = useReplaceActions();
		const [ summaryModalVisible, setSummaryModalVisible ] =
			useState( false );
		const replaceRef = useRef( null );

		const onRegenerate = useCallback( () => {
			// not connected yet: the AI setup ( a locked template part does nothing, like the toolbar button )
			if ( ! isAIConnected || ! isUnlocked || templatePartWithSidebar ) {
				if ( isUnlocked ) {
					aiCheckSetup();
				}
				return;
			}
			replaceRef.current = { type: 'regenerate' };
			setSummaryModalVisible( true );
		}, [
			aiCheckSetup,
			isAIConnected,
			isUnlocked,
			templatePartWithSidebar,
		] );

		// the modal's "change section": hand pick a design ( the AI menu's )
		const onChangeSection = useCallback( () => {
			setSummaryModalVisible( false );
			replaceDesignFromGallery( ( pattern, insert ) => {
				replaceRef.current = { type: 'hand-pick', pattern, insert };
				setSummaryModalVisible( true );
			} );
		}, [ replaceDesignFromGallery ] );

		const menuItems = useMemo( () => {
			if (
				! isAIEnabled ||
				isRegenerateDisabled ||
				isPlaceholder ||
				! [ HERO, HEADER, NAVIGATION, SECTION ].includes( blockName )
			) {
				return extraMenuItems;
			}
			return [
				...extraMenuItems,
				{
					name: 'regenerate-content',
					label: __( 'Regenerate content', 'kubio' ),
					description: __(
						'Kubio AI will keep the same design but regenerate the text and images.',
						'kubio'
					),
					icon: RegenerateContentIcon,
					onClick: onRegenerate,
				},
			];
		}, [
			blockName,
			extraMenuItems,
			isAIEnabled,
			isPlaceholder,
			isRegenerateDisabled,
			onRegenerate,
		] );

		return (
			<>
				{ aiSetupModal }
				{ summaryModalVisible && (
					<GenerateSectionModal
						setVisible={ setSummaryModalVisible }
						sectionRef={ replaceRef }
						onChangeSection={ onChangeSection }
						askForSummary
					/>
				) }
				<SectionCog { ...props } extraMenuItems={ menuItems } />
			</>
		);
	},
	'withSectionCogRegenerate'
);

addFilter(
	'kubio.components.section-cog',
	'kubio/ai/section-cog-regenerate',
	withSectionCogRegenerate
);

// the Add section choices in the cog's look ( its items: icon on the left, the Add section dropdown's description: user, 2026-11-20 )
const AddSectionCogMenu = ( { menuItems, onClose } ) => (
	<MenuGroup>
		{ menuItems.map(
			( {
				label,
				description,
				icon,
				onClick,
				className,
				isPro,
				urlArgs,
				...rest
			} ) => {
				const Component = isPro ? ProItem : MenuItem;
				return (
					<Component
						{ ...urlArgs }
						{ ...rest }
						tag={ MenuItem }
						key={ label }
						className={ classnames(
							'kubio-section-cog__item',
							className
						) }
						icon={ icon }
						iconPosition="left"
						// the cog's own items have none; its Add section submenu keeps the Add section dropdown's ( user, 2026-11-20 )
						info={ description }
						onClick={ async () => {
							onClose();
							await onClick();
						} }
					>
						{ label }
					</Component>
				);
			}
		) }
	</MenuGroup>
);

// the section's cog: Add section before / after, the between-sections inserter's menu ( that button is
// hidden while the block toolbar covers it ). Where the inserter shows: the Kubio editor, a section in the page content;
// never the hero ( user, 2026-11-20 )
const withSectionCogAddSection = createHigherOrderComponent(
	( SectionCog ) => ( props ) => {
		const { dataHelper, insertMenus = [] } = props;
		const { clientId, blockName } = dataHelper;

		const canAddSections = useSelect(
			( select ) => {
				if ( ! select( 'kubio/edit-site' ) || blockName === HERO ) {
					return false;
				}
				const { getBlock, getBlockRootClientId } =
					select( 'core/block-editor' );
				return (
					getBlock( getBlockRootClientId( clientId ) )?.name ===
					'core/post-content'
				);
			},
			[ clientId, blockName ]
		);

		const before = useAddSectionMenu( {
			sectionClientId: clientId,
			insertBefore: true,
		} );
		const after = useAddSectionMenu( {
			sectionClientId: clientId,
			insertBefore: false,
		} );

		const menus = useMemo( () => {
			if ( ! canAddSections ) {
				return insertMenus;
			}
			const renderMenu =
				( menuItems ) =>
				( { onClose } ) => (
					<AddSectionCogMenu
						menuItems={ menuItems }
						onClose={ onClose }
					/>
				);
			return [
				...insertMenus,
				{
					name: 'add-section-before',
					label: __( 'Add section before', 'kubio' ),
					// the + above the line: before ( core's icon names read the other way, user 2026-11-20 )
					icon: insertAfter,
					renderContent: renderMenu( before.menuItems ),
				},
				{
					name: 'add-section-after',
					label: __( 'Add section after', 'kubio' ),
					// the + below the line: after ( core's icon names read the other way, user 2026-11-20 )
					icon: insertBefore,
					renderContent: renderMenu( after.menuItems ),
				},
			];
		}, [ after.menuItems, before.menuItems, canAddSections, insertMenus ] );

		return (
			<>
				{ before.modals }
				{ after.modals }
				<SectionCog { ...props } insertMenus={ menus } />
			</>
		);
	},
	'withSectionCogAddSection'
);

addFilter(
	'kubio.components.section-cog',
	'kubio/ai/section-cog-add-section',
	withSectionCogAddSection
);
