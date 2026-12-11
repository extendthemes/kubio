import { initGenerationSession, useAIData } from '@kubio/ai';
import { AI_READY_TAG, STORE_KEY } from '@kubio/constants';

import {
	kubioCloneDeep,
	getNextSectionNameAndIdForPattern,
	onOpenTemplateGalleryWithParams,
	transformTemplateToBlock,
} from '@kubio/utils';
import { composeBlockWithStyle, useOwnerDocumentContext } from '@kubio/core';
import { BlockIcons, KubioAI, libraryLayoutsIcon } from '@kubio/icons';
import { Button } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import {
	forwardRef,
	useCallback,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import { plus } from '@wordpress/icons';
import _ from 'lodash';
import { useIsAISetupComplete } from '../../hooks/use-is-ai-setup-complete';
import { toggleGeneratingClass } from '../../hooks/use-is-block-generating';
import { contentSectionReplaceDesign } from './content-section-generators';
import { DropdownWithHoverWithDescription } from './dropdown-with-hover-with-description';
import GenerateSectionModal from './generate-section-modal';

const useHandleInsert = ( {
	sectionClientId,
	insertBefore = true,
	shouldUseSectionClientId = false,
	aiIntermediateCallback = null,
} ) => {
	const { newSectionIndex, parentClientId } = useSelect(
		( select ) => {
			const { getBlockIndex, getBlockRootClientId, getBlockOrder } =
				select( 'core/block-editor' );
			const parentId = getBlockRootClientId( sectionClientId );

			let nextIndex = getBlockIndex( sectionClientId );
			if ( ! insertBefore ) {
				nextIndex++;
			}
			if ( shouldUseSectionClientId ) {
				nextIndex = getBlockOrder( sectionClientId ).length;
			}

			return {
				newSectionIndex: nextIndex,
				parentClientId: shouldUseSectionClientId
					? sectionClientId
					: parentId,
			};
		},
		[ sectionClientId ]
	);

	const { insertBlock, replaceBlocks, selectBlock } =
		useDispatch( 'core/block-editor' );

	const { ownerDocument } = useOwnerDocumentContext();
	const [ { pageContext, siteContext, pageTitle } ] = useAIData();

	const onGenerateAiSection = useCallback(
		( { onCallback } = {} ) => {
			let onActionFunc = async ( section, summary = '' ) => {
				const sectionTemplate = kubioCloneDeep( section.content );

				const newBlock = transformTemplateToBlock( sectionTemplate );

				await insertBlock(
					newBlock,
					newSectionIndex,
					parentClientId,
					true
				);

				ownerDocument.defaultView.requestIdleCallback( async () => {
					const endGenerationSession = initGenerationSession();
					toggleGeneratingClass(
						ownerDocument,
						newBlock.clientId,
						true,
						true
					);

					try {
						await contentSectionReplaceDesign(
							{
								pageContext,
								siteContext,
								pageTitle,
								clientId: newBlock.clientId,
								sectionCategory: section.categories
									.at( 0 )
									.replace( 'kubio-content/', '' ),
								replaceBlocks,
								selectBlock,
								summary,
							},
							sectionTemplate
						);
					} catch ( e ) {
						throw e;
					} finally {
						toggleGeneratingClass(
							ownerDocument,
							newBlock.clientId,
							true,
							false
						);
						onCallback?.();
					}
					// don't select any block after ai generation

					endGenerationSession();
				} );
			};

			if ( aiIntermediateCallback ) {
				const originalActionFunc = onActionFunc;
				onActionFunc = ( section ) =>
					aiIntermediateCallback( section, originalActionFunc );
			}

			const templateGalleryParams = {
				page: 'sections',
				disabledPages: [ 'starterSite', 'pages' ],
				sections: {
					internalTag: AI_READY_TAG,
					categoryType: 'kubio-content',
					onActionFunc,
				},
			};

			onOpenTemplateGalleryWithParams( templateGalleryParams );
		},
		[
			aiIntermediateCallback,
			insertBlock,
			newSectionIndex,
			ownerDocument,
			pageContext,
			pageTitle,
			parentClientId,
			replaceBlocks,
			selectBlock,
			siteContext,
		]
	);

	const onInsertNormalSection = useCallback( () => {
		const templateGalleryParams = {
			page: 'sections',
			disabledPages: [ 'starterSite', 'pages' ],
			sections: {
				categoryType: 'kubio-content',
				onActionFunc: async ( section ) => {
					const sectionTemplate = kubioCloneDeep( section.content );

					let newBlock = transformTemplateToBlock( sectionTemplate );

					const { anchor, name } =
						getNextSectionNameAndIdForPattern( section );

					newBlock = _.merge( {}, newBlock, {
						attributes: {
							anchor,
							attrs: {
								name,
							},
						},
					} );
					await insertBlock(
						newBlock,
						newSectionIndex,
						parentClientId,
						true
					);
				},
			},
		};

		onOpenTemplateGalleryWithParams( templateGalleryParams );
	}, [ insertBlock, newSectionIndex, parentClientId ] );

	// an empty section ( the Kubio Library's blank section ): it shows its layout picker, the columns or a predesigned
	// section
	const onInsertBlankSection = useCallback( async () => {
		let newBlock = transformTemplateToBlock(
			composeBlockWithStyle( 'kubio/section', {}, [] )
		);

		const { anchor, name } = getNextSectionNameAndIdForPattern( {
			categories: [ 'kubio-content/blank' ],
		} );

		newBlock = _.merge( {}, newBlock, {
			attributes: {
				anchor,
				attrs: {
					name,
				},
			},
		} );
		await insertBlock( newBlock, newSectionIndex, parentClientId, true );
	}, [ insertBlock, newSectionIndex, parentClientId ] );

	return { onGenerateAiSection, onInsertNormalSection, onInsertBlankSection };
};

/**
 * The "Add section" menu ( AI section / templates gallery / blank section ) for a place next to a section, with the
 * AI summary modal it can open. Used by the between-sections inserter and the section cog's Add section before / after.
 *
 * @param {Object}   props
 * @param {string}   props.sectionClientId The section the new one goes next to.
 * @param {boolean}  props.insertBefore    Before the section ( else after ).
 * @param {Function} props.onActionStarted Called when an AI generation starts.
 * @param {Function} props.onActionEnded   Called when it ends.
 * @return {{menuItems: Array, modals: Object}} The menu items and the modals to render.
 */
const useAddSectionMenu = ( {
	sectionClientId,
	insertBefore = true,
	onActionStarted,
	onActionEnded,
} ) => {
	const aiInsertRef = useRef();
	const [ isSummaryModalVisible, setShowSummaryModal ] = useState( false );
	const aiIntermediateCallback = useCallback( ( pattern, insert ) => {
		aiInsertRef.current = {
			type: 'hand-pick',
			pattern,
			insert,
		};

		setShowSummaryModal( true );
	}, [] );

	const { onGenerateAiSection, onInsertNormalSection, onInsertBlankSection } =
		useHandleInsert( {
			sectionClientId,
			insertBefore,
			aiIntermediateCallback,
		} );

	const [ aiSetupModal, aiCheckSetup ] = useIsAISetupComplete();
	const isAIEnabled = useSelect( ( select ) => {
		return select( STORE_KEY ).isAICapabilityEnabled();
	}, [] );

	const onGenerateAiSectionWithCheck = useCallback( () => {
		onActionStarted?.();
		aiCheckSetup( () =>
			onGenerateAiSection( {
				onCallback: () => {
					onActionEnded?.();
				},
			} )
		);
	}, [ aiCheckSetup, onGenerateAiSection, onActionStarted, onActionEnded ] );

	const onChangeSection = useCallback( () => {
		setShowSummaryModal( false );
		onGenerateAiSectionWithCheck();
	}, [ onGenerateAiSectionWithCheck ] );

	const menuItems = useMemo( () => {
		return [
			! isAIEnabled
				? null
				: {
						label: __( 'Generate a new AI section', 'kubio' ),
						description: __(
							'Choose a section and let Kubio AI generate your content.',
							'kubio'
						),
						icon: KubioAI,
						onClick: onGenerateAiSectionWithCheck,
				  },
			{
				label: __( 'Select from templates gallery', 'kubio' ),
				description: __(
					'Choose a section and write your content.',
					'kubio'
				),
				// the left bar's Library icon ( user, 2026-11-20 )
				icon: libraryLayoutsIcon,
				onClick: onInsertNormalSection,
				className: 'kubio-select-from-template-gallery-button',
			},
			{
				label: __( 'Blank section', 'kubio' ),
				description: __(
					'Add an empty section and choose its columns.',
					'kubio'
				),
				icon: BlockIcons.Section,
				onClick: onInsertBlankSection,
				className: 'kubio-add-blank-section-button',
			},
		].filter( Boolean );
	}, [
		isAIEnabled,
		onGenerateAiSectionWithCheck,
		onInsertNormalSection,
		onInsertBlankSection,
	] );

	const modals = (
		<>
			{ aiSetupModal }
			{ isSummaryModalVisible && (
				<GenerateSectionModal
					setVisible={ setShowSummaryModal }
					sectionRef={ aiInsertRef }
					onChangeSection={ onChangeSection }
					askForSummary={ true }
					isNewSection={ true }
				/>
			) }
		</>
	);

	return { menuItems, modals };
};

const BetweenSectionsInserter = forwardRef( ( props, ref ) => {
	const {
		sectionClientId,
		disabled,
		insertBefore = true,
		blockTitle,
		hasSingleBlockType,
		dropdownRef,
		onDropdownClose,
		onDropdownOpen,
		onActionStarted,
		onActionEnded,
		...rest
	} = props;

	const label = hasSingleBlockType
		? sprintf(
				// translators: %s: the name of the block when there is only one
				__( 'Add %s', 'kubio' ),
				blockTitle
		  )
		: __( 'Add block', 'kubio' );

	const { menuItems, modals } = useAddSectionMenu( {
		sectionClientId,
		insertBefore,
		onActionStarted,
		onActionEnded,
	} );

	const toggleButton = (
		<div className="kubio-between-sections-inserter__container">
			<Button
				ref={ ref }
				icon={ plus }
				label={ label }
				isPrimary
				tooltipPosition="bottom"
				className="kubio-between-sections-inserter"
				aria-haspopup={ false }
				aria-expanded={ false }
				disabled={ disabled }
				{ ...rest }
			>
				{ __( 'Add section', 'kubio' ) }
			</Button>
		</div>
	);
	return (
		<>
			{ modals }

			<DropdownWithHoverWithDescription
				menuItems={ menuItems }
				toggleButton={ toggleButton }
				ref={ dropdownRef }
				onClose={ onDropdownClose }
				onOpen={ onDropdownOpen }
				popoverProps={ {
					position: 'bottom',
				} }
			/>
		</>
	);
} );

addFilter(
	'kubio.BetweenSectionsInserter',
	'BetweenSectionsInserter',
	() => BetweenSectionsInserter
);

export { BetweenSectionsInserter, useAddSectionMenu, useHandleInsert };
