import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter, applyFilters } from '@wordpress/hooks';

import { STORE_KEY } from '@kubio/constants';
import { AI_IN_PRO } from '@kubio/utils';
import { useTemplatePartLock } from '@kubio/core';
import {
	KubioAI,
	PredesignedLayoutsIcon,
	RegenerateContentIcon,
} from '@kubio/icons';
import { Button } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useCallback, useMemo, useState, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _, { noop } from 'lodash';
import { useIsAISetupComplete } from '../../hooks/use-is-ai-setup-complete';
import './between-sections-inserter';
import { DropdownWithHoverWithDescription } from './dropdown-with-hover-with-description';
import { useReplaceActions } from './use-replace-callbacks';
import GenerateSectionModal from './generate-section-modal';
import { getNamesOfBlocks } from '@kubio/block-library';
import { findBlockByName } from '@kubio/utils';
import { ProItem } from '@kubio/pro';

const { HERO, HEADER, NAVIGATION } = getNamesOfBlocks();

const withSectionHoverControls = createHigherOrderComponent(
	( SectionHoverControls ) => ( props ) => {
		const { replaceDesignFromGallery: replaceDesignFromGalleryBase } =
			useReplaceActions();

		const [ aiSetupModal, aiCheckSetup, isAIConnected ] =
			useIsAISetupComplete();

		const [ summaryModalVisible, setSummaryModalVisible ] =
			useState( false );
		const replaceRef = useRef( null );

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
					label: __( 'Surprise me', 'kubio' ),
					description: __(
						'Kubio AI chooses a section and writes the content for you.',
						'kubio'
					),
					icon: KubioAI,
					onClick: replaceDesign,
				},
				{
					label: __( 'Hand pick a design', 'kubio' ),
					description: __(
						'You choose a section, Kubio AI writes your content.',
						'kubio'
					),
					icon: PredesignedLayoutsIcon,
					onClick: replaceDesignFromGallery,
				},
				{
					label: __( 'Regenerate content', 'kubio' ),
					description: __(
						'Kubio AI will keep the same design but regenerate the text and images.',
						'kubio'
					),
					icon: RegenerateContentIcon,
					onClick: replaceContent,
				},
			];
		}, [ replaceDesign, replaceDesignFromGallery, replaceContent ] );

		const blockName = props?.dataHelper?.blockName;
		const clientId = props?.dataHelper?.clientId;
		const { isUnlocked, templatePartWithSidebar } = useIsUnlocked( {
			clientId,
		} );
		let askForSummary = false;

		const previousSummary = props?.dataHelper?.getAttribute?.(
			'kubioAI.meta.summary',
			''
		);

		if ( replaceRef.current?.type === 'regenerate' ) {
			askForSummary = true;
		} else if ( ! [ HERO, HEADER, NAVIGATION ].includes( blockName ) ) {
			askForSummary = ! previousSummary;
		}

		const beforeSettingsButton = useCallback(
			( { buttonBaseClass } ) => {
				const showRegenerateButton = applyFilters(
					'kubio.section-ai-options.showRegenerateButton',
					true,
					blockName
				);
				//Disable for navigation as the menu it does not have room because of this.
				if ( ! showRegenerateButton ) {
					return <></>;
				}

				const showSimpleButton =
					! isAIConnected ||
					! isUnlocked ||
					AI_IN_PRO ||
					templatePartWithSidebar;
				const toggleButton = (
					<ProItem
						isProItem={ AI_IN_PRO }
						urlArgs={ {
							source: 'AI',
							content: 'regenerate-design',
						} }
						tag={ Button }
						className={ `${ buttonBaseClass } kubio-ai-design-section-button kubio-ai-button` }
						icon={ KubioAI }
						label={ __( 'Regenerate design', 'kubio' ) }
						onClick={ ! isUnlocked ? noop : aiCheckSetup }
					>
						{ __( 'Regenerate', 'kubio' ) }
					</ProItem>
				);

				return (
					<>
						{ showSimpleButton && toggleButton }
						{ ! showSimpleButton && (
							<DropdownWithHoverWithDescription
								menuItems={ menuItems }
								toggleButton={ toggleButton }
								className="kubio-dropdown-with-hover__section-options--ai"
							/>
						) }
					</>
				);
			},
			[
				blockName,
				isAIConnected,
				isUnlocked,
				templatePartWithSidebar,
				aiCheckSetup,
				menuItems,
			]
		);

		const isAIEnabled = useSelect( ( select ) => {
			return select( STORE_KEY ).isAICapabilityEnabled();
		}, [] );

		return (
			<>
				{ aiSetupModal }
				{ summaryModalVisible && (
					<GenerateSectionModal
						setVisible={ setSummaryModalVisible }
						sectionRef={ replaceRef }
						onChangeSection={ onChangeSection }
						askForSummary={ askForSummary }
					/>
				) }
				<SectionHoverControls
					{ ...props }
					beforeSettingsButton={
						isAIEnabled ? beforeSettingsButton : undefined
					}
				/>
			</>
		);
	},
	'withSectionHoverControls'
);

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
		[]
	);

	let { isUnlocked } = useTemplatePartLock( templatePartArea );

	//if the block is not in a template part mark is as unlocked
	if ( ! templatePartArea ) {
		isUnlocked = true;
	}

	return { isUnlocked, templatePartWithSidebar };
};

addFilter(
	'kubio.components.section-hover-options',
	'kubio/control/section-hover-controls',
	withSectionHoverControls,
	4
);
