import {
	useEffect,
	useMemo,
	useRef,
	useState,
	useCallback,
	useLayoutEffect,
} from '@wordpress/element';
import { contentSectionReplaceContent } from '../../../../filters/section-ai-options/content-section-generators';
import { headerReplaceContent } from '../../../../filters/section-ai-options/header-generator';
import { useSelect, useDispatch, select as rootSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import { KubioLoader } from '@kubio/icons';
import { resolveSelect } from '@wordpress/data';
import _ from 'lodash';
import { useContactFormApi } from '@kubio/block-library';
import { DEFAULT_PLUGIN_FOR_PURPOSE } from '@kubio/constants';
import {
	useAIData,
	initGenerationSession,
	saveAiGeneralSettings,
	createSiteStructureAndUpdateMenu,
	getGeneratedDataStoredInTheDatabase,
	createSiteStructureAndUpdateMenuForBlog,
	generateBlogStructure,
	saveArticlesByCategory,
} from '@kubio/ai';
import { OnboardingKubioBlinkingLoader } from '../components/onboarding-kubio-blinking-loader';
import { GenerateOverlay } from '../../../../ai-page-generator/generate-overlay';
import { usePrimaryMenuBlockEditor } from '@kubio/menu-data';
import { onAddContactFormShortcodeToPregeneratedContent } from './utils';
import {
	sleep,
	kubioCloneDeep,
	getBackendData,
	getColorPalettesAreEqual,
	transformTemplateToBlock,
	getSectionIsHeroAccent,
} from '@kubio/utils';
import { __, sprintf } from '@wordpress/i18n';
import { addFilter, removeFilter } from '@wordpress/hooks';
import { BlackWizardSectionsQueue } from '../black-wizard-section-queue';
import {
	businessNamePlaceholder,
	getShouldReplacePlaceholderTextOnInsert,
} from '../utils';
import { useEntityProp } from '@wordpress/core-data';
import { useSiteLogoImages } from '@kubio/global-data';
import { useTypographyStep } from '../components/typography';
import { typographyPresets } from '../components/typography/config';
import { useColorSchemeStep } from '../components/color-scheme';
import { useGlobalDataColors, useGlobalDataStyle } from '@kubio/global-data';

import { WEBSITE_TYPES } from '@kubio/constants';
import {
	onStoreUsedImages,
	onLoadPexelsImagesIfCached,
	getPregeneratedStructure,
	onReplacePlaceholderTextsFromAi,
	getContentSectionsWithDescription,
	getUsedColorSchemeAndTypography,
	getSectionsBasedOnAiCategories,
	getBlackWizardSectionCategory,
	onGenerateInnerHeader,
	addOnboardingGeneratingClass,
	removeOnboardingGeneratingClass,
} from './utils';
import { installAndActivatePlugin } from '@kubio/core';
import { UserPreferencesModal } from './user-preferences-modal';
import { getInnerHeaderEntity } from '../../../../../../components/ai/hooks/set-inner-header';

import { serialize } from '@wordpress/blocks';

let isGenerating = false;
let preferenceModalClosed = false;
const importDesignIndex = getBackendData( 'importDesignIndex' );
const BlackWizardGenerator = ( { onFinish } ) => {
	const [ currentlyGeneratingMessage, setCurrentlyGeneratingMessage ] =
		useState( __( '', 'kubio' ) );
	const [ showUserPreferencesModal, setShowUserPreferencesModal ] =
		useState( false );

	const ownerDocument = useMemo( () => {
		const iframe = document.querySelector( '.kubio-iframe' );
		return iframe?.contentDocument;
	}, [] );
	const [ pregeneratedData, setPregeneratedData ] = useState();
	const [ pregeneratedDataLoaded, setPregeneratedDataLoaded ] =
		useState( false );

	const [ aiData, setAIData ] = useAIData();
	const {
		pageContext,
		siteContext,
		pageTitle,
		getAIDataInRealTime,
		frontPageEntity,
	} = aiData;
	const { replaceBlocks, replaceInnerBlocks } =
		useDispatch( 'core/block-editor' );

	const siteContextWithDummyData = useMemo( () => {
		return {
			//fallback if lang  is not provided
			language: 'en_US',
			...siteContext,
			business_name: businessNamePlaceholder,
		};
	}, [ siteContext ] );
	const websiteType = siteContextWithDummyData?.structure_type;
	const hasIndustry = !! _.get( siteContext, 'industry' );

	useEffect( () => {
		if ( ! hasIndustry ) {
			onFinish();
		}
	}, [] );
	const initialBusinessName = useMemo( () => {
		return siteContext?.business_name;
	}, [] );
	const { postContentClientId, contentSectionsBlocks, currentTheme } =
		useSelect( ( select ) => {
			const { getClientIdsWithDescendants, getBlock, getBlocks } =
				select( 'core/block-editor' );

			const { currentPageHasFSETemplate } = select( STORE_KEY ) || {};

			const isCurrentTemplateFSE = currentPageHasFSETemplate?.();

			let postContentClientId = null;
			const currentTheme = select( 'core' ).getCurrentTheme().stylesheet;
			if ( isCurrentTemplateFSE ) {
				postContentClientId = getClientIdsWithDescendants().find(
					( clientId ) =>
						getBlock( clientId )?.name === 'core/post-content'
				);

				if ( postContentClientId ) {
					return {
						postContentClientId,
						contentSectionsBlocks: getBlocks( postContentClientId ),
						currentTheme,
					};
				}
			}

			return {
				postContentClientId: null,
				contentSectionsBlocks: [],
				currentTheme,
			};
		}, [] );

	const headerBlock = useSelect( ( select ) => {
		const {
			getClientIdsWithDescendants,
			getBlock,
			getBlocks: getBlocks_,
		} = select( 'core/block-editor' );

		const getClientIdByBlockName = ( blockName ) => {
			const names = _.castArray( blockName );
			const block = getClientIdsWithDescendants()
				.map( ( clientId ) => getBlock( clientId ) )
				.find( ( b ) => names.includes( b.name ) );

			return block?.clientId;
		};
		const getHeaderClientId = () => {
			return getClientIdByBlockName( 'kubio/header' );
		};
		const headerClientId = getHeaderClientId();
		if ( ! headerClientId ) {
			return null;
		}
		const headerBlock = getBlock( headerClientId );
		return headerBlock;
	}, [] );
	const { setPalette } = useGlobalDataColors();
	const { globalStyle } = useGlobalDataStyle();
	const { editEntityRecord, saveEntityRecord } = useDispatch( 'core' );
	const { setLogoImage } = useSiteLogoImages();
	const [ , setTitle ] = useEntityProp( 'root', 'site', 'title' );

	const { getBlockOrder, getBlock } = rootSelect( 'core/block-editor' );
	const getSectionGenerateParamsFromBlock = ( {
		block,
		siteContext,
		pageContext,
		categoryWithSavedItems,
	} ) => {
		const isHeader = block.name === 'kubio/header';

		const extraParams = {};
		let anchor = block?.attributes?.anchor;
		if ( isHeader ) {
			extraParams.innerBlocks = kubioCloneDeep(
				getBlockOrder( block.clientId ).map( getBlock )
			);
			const hero = extraParams.innerBlocks?.[ 1 ];
			anchor = hero?.attributes?.anchor;
			if ( categoryWithSavedItems ) {
				_.set(
					hero,
					[
						'attributes',
						'kubioAI',
						'meta',
						'blogCategoryAttributes',
					],
					categoryWithSavedItems
				);
			}
		}
		const params = {
			sectionCategory: getBlackWizardSectionCategory( block ),
			clientId: block.clientId,
			pageContext,
			siteContext,
			pageTitle,
			replaceBlocks,
			block,

			setAIData,
			summary: block?.attributes?.kubioAI?.meta?.summary,
			isGuest: true,
			sectionParams: {
				anchor,
				theme: currentTheme,
				importDesignIndex,
			},
			pregeneratedStructure: getPregeneratedStructure( anchor ),
			shouldUpdateAnchorAndName: false,
			...extraParams,
		};

		return params;
	};

	const firstSectionGeneratedNodeRef = useRef();
	const generateSection = async ( {
		block,
		siteContext,
		pageContext,
		categoryWithSavedItems,
	} ) => {
		await onBeforeInsert( {
			block,
			siteContext,
			pageContext,
			pageTitle,
			setCurrentlyGeneratingMessage,
			websiteType,
		} );
		const { clientId } = block;
		const node = ownerDocument?.querySelector(
			`[data-block="${ clientId }"]`
		);
		if ( ! node ) {
			return;
		}

		if ( ! firstSectionGeneratedNodeRef.current ) {
			firstSectionGeneratedNodeRef.current = node;
		}
		const params = getSectionGenerateParamsFromBlock( {
			block,
			siteContext,
			pageContext,
			categoryWithSavedItems,
		} );

		const hasPregeneratedStructure = params?.pregeneratedStructure;
		if ( ! hasPregeneratedStructure ) {
			return;
		}
		//const sectionCategory = params.sectionCategory;
		//node?.scrollIntoView( { behavior: 'smooth', block: 'center' } );
		// setCurrentlyGeneratingMessage(
		// 	makeSectionGeneratingText( sectionCategory )
		// );
		//toggleGeneratingClass( ownerDocument, clientId, false, true );

		try {
			switch ( block.name ) {
				case 'kubio/header':
					await headerReplaceContent( {
						...params,
						skipNavigationGeneration: true,
					} );
					break;
				default:
					await contentSectionReplaceContent( params );
					break;
			}
		} catch ( e ) {
			console.error( e );
		}

		//start inner header generation after a few sections finished generating
		if ( params.sectionCategory === 'about' ) {
			onGenerateInnerHeader( {
				siteContext,
				pageContext,
				pageTitle,
				currentTheme,
			} );
		}

		//toggleGeneratingClass( ownerDocument, clientId, false, false );
		//await sleep( 1000 );
	};
	const { bodyTypographyHolders } = useTypographyStep();
	const { activePaletteColors, mergedPalettes } = useColorSchemeStep();
	const { setItems: setMenuItems } = usePrimaryMenuBlockEditor();
	const { saveEditedEntityRecord } = useDispatch( 'core' );

	const customizerColorScheme = useMemo( () => {
		let customizerColorScheme = siteContext?.customizerData?.colorScheme;
		if ( ! customizerColorScheme ) {
			return null;
		}
		customizerColorScheme = _.cloneDeep( customizerColorScheme );
		customizerColorScheme = customizerColorScheme.map( ( item ) => {
			return {
				...item,
				color: item.color.map( ( color ) => parseInt( color ) ),
			};
		} );
		return customizerColorScheme;
	}, [] );
	const customizerTypography = useMemo( () => {
		return siteContext.customizerData?.typography;
	}, [] );
	const setGlobals = async () => {
		const aiInRealTime = getAIDataInRealTime();
		const { pageContext, siteContext, pageTitle, record, isFrontPage } =
			aiInRealTime;

		editEntityRecord( 'postType', record.type, record.id, {
			meta: {
				saved_in_kubio: true,
			},
			title: pageTitle,
			kubio_ai_page_context: pageContext,
		} );

		//Update website logo
		if ( siteContext.website_logo?.id ) {
			setLogoImage( siteContext.website_logo.id );
		}

		if ( initialBusinessName ) {
			setTitle( initialBusinessName );
		}

		//data from the cutomizer workflow
		if ( customizerColorScheme ) {
			setPalette( customizerColorScheme );
		}

		//data from the cutomizer workflow
		if ( customizerTypography ) {
			globalStyle.setStyle(
				'typography.holders',
				_.cloneDeep( customizerTypography ),
				{
					styledComponent: 'body',
					media: 'desktop',
				}
			);
		}
	};
	const onSaveChanges = async () => {
		await sleep( 2000 );
		const { getEntityRecordEdits, __experimentalGetDirtyEntityRecords } =
			resolveSelect( 'core' );
		const dirtyRecords = await __experimentalGetDirtyEntityRecords();

		// Remove site object and decouple into its edited pieces.
		const dirtyRecordsWithoutSite = dirtyRecords.filter(
			( record ) => ! ( record.kind === 'root' && record.name === 'site' )
		);

		const siteEdits = await getEntityRecordEdits( 'root', 'site' );

		const siteEditsAsEntities = [];
		for ( const property in siteEdits ) {
			siteEditsAsEntities.push( {
				kind: 'root',
				name: 'site',
				property,
			} );
		}
		const dirtyRecordsWithSiteItems = [
			...dirtyRecordsWithoutSite,
			...siteEditsAsEntities,
		];

		for ( const dirtyEntityRecord of dirtyRecordsWithSiteItems ) {
			await saveEditedEntityRecord(
				dirtyEntityRecord.kind,
				dirtyEntityRecord.name,
				dirtyEntityRecord.key
			);
		}
	};

	const onBeforeGenerating = () => {
		if ( isGenerating || ! hasIndustry ) {
			return;
		}
		isGenerating = true;
		addOnboardingGeneratingClass();
		top.skipSaveAiData = true;

		addFilter(
			'kubio.aiFetch.isGuest',
			'blackWizardGenerator',
			( value ) => {
				return true;
			}
		);
		setShowUserPreferencesModal( true );
	};

	//to not call endpoints for data that is already in the database we initially load all the data we need from the
	//database then we add the result to the request so that we don't redo all the logic to handle this use case we add a
	//filter so we just skip the ajax call and spoon fed the results
	const onAddPrefetchedResponsesToApiCalls = ( pregeneratedData = {} ) => {
		addFilter(
			'kubio.aiFetch.prefetchedResponse',
			'blackWizardGenerator',
			( response, { endpoint, ...params } ) => {
				switch ( endpoint ) {
					case 'get-default-homepage-sections-used-images':
						const imageResponse = pregeneratedData?.images;
						if ( ! _.isEmpty( imageResponse ) ) {
							return imageResponse;
						}
						break;
					case 'get-default-homepage-sections-summaries-by-anchor':
						const summaries = pregeneratedData?.summaries;
						if ( ! _.isEmpty( summaries ) ) {
							return summaries;
						}
						break;
					case 'generate-section-content':
					case 'rephrase-section-content':
						const sectionsByAnchor = pregeneratedData?.sections;
						const endpointAnchor = params?.sectionParams?.anchor;
						const sectionResponse =
							sectionsByAnchor?.[ endpointAnchor ];
						if ( ! _.isEmpty( sectionResponse ) ) {
							return sectionResponse;
						}
						break;

					case 'generate-site-structure':
						//when generated with but not saved by designer
						let innerPages = pregeneratedData?.innerPages;
						if ( ! _.isEmpty( innerPages ) ) {
							return innerPages;
						}

						//when saved by designer
						innerPages =
							pregeneratedData?.generatedPage?.innerPages;
						if ( ! _.isEmpty( innerPages ) ) {
							return innerPages;
						}
						break;
				}
				return response;
			},
			9999,
			2
		);
	};

	const clearPrefetchedResponsesToApiCalls = () => {
		removeFilter(
			'kubio.aiFetch.prefetchedResponse',
			'blackWizardGenerator'
		);
	};
	const onAfterGenerating = () => {
		isGenerating = false;
		top.skipSaveAiData = false;

		removeFilter(
			'kubio.rephraseSectionTemplate.onReplacePlaceholderTextsFromAi',
			'blackWizardGenerator'
		);
		removeFilter(
			'kubio.fillSectionTemplate.beforeFillSectionContent',
			'blackWizardGenerator'
		);

		removeFilter( 'kubio.aiFetch.isGuest', 'blackWizardGenerator' );
		removeOnboardingGeneratingClass();
		clearPrefetchedResponsesToApiCalls();
	};
	const onCreatePagesPostsAndMenu = ( pageNamesToGenerate ) => {
		const menuParams = {
			localAIData: {
				...aiData,
				siteContext: siteContextWithDummyData,
			},
			frontPageEntity,

			setMenuItems,
			blogPageEntity: aiData.blogPageEntity,
			addBlogToMenu: true,
			theme: currentTheme,
			importDesignIndex,
			setCurrentlyGeneratingMessage,
			generatingMessage: __( 'Preparing site structure', 'kubio' ),
			pageNamesPregenerated: pageNamesToGenerate,
			usePregeneratedInnerPages: true,
		};
		switch ( websiteType ) {
			case WEBSITE_TYPES.MULTIPAGE:
				return createSiteStructureAndUpdateMenu( menuParams );

			case WEBSITE_TYPES.BLOG:
				return createSiteStructureAndUpdateMenuForBlog( menuParams );
		}
	};

	const getColorSchemeAndTypographyForBlackWizard = () => {
		const paletteUsed = customizerColorScheme
			? customizerColorScheme
			: activePaletteColors;

		const fontsUsed = customizerTypography
			? customizerTypography
			: bodyTypographyHolders;
		const colorSchemeAndTypography = getUsedColorSchemeAndTypography( {
			bodyTypographyHolders: fontsUsed,

			activePaletteColors: paletteUsed,
			mergedPalettes,
		} );

		return colorSchemeAndTypography;
	};
	const startGenerating = async ( { pageNamesToGenerate } ) => {
		top.isInitialBlackWizardOnboardingGenerating = true;
		setGlobals();

		const colorSchemeAndTypography =
			getColorSchemeAndTypographyForBlackWizard();
		const generatedPage = pregeneratedData?.generatedPage;
		const pregeneratedDataFeatureEnabled = false;
		if (
			! _.isEmpty( generatedPage?.content ) &&
			pregeneratedDataFeatureEnabled
		) {
			await startGeneratingFromPregeneratedData( {
				pageNamesToGenerate,
				generatedPage,
			} );
		} else {
			await startGeneratingWithAi( {
				pageNamesToGenerate,
				colorSchemeAndTypography,
				pregeneratedData,
			} );
		}

		top.isInitialBlackWizardOnboardingGenerating = false;
	};

	const startGeneratingFromPregeneratedData = async ( {
		pageNamesToGenerate,
		generatedPage,
	} ) => {
		addFilter(
			'kubio.rephraseSectionTemplate.beforeFillSectionContent',
			'blackWizardGenerator',
			onReplacePlaceholderTextsFromAi( initialBusinessName )
		);
		addFilter(
			'kubio.fillSectionTemplate.beforeFillSectionContent',
			'blackWizardGenerator',
			onReplacePlaceholderTextsFromAi( initialBusinessName )
		);

		const onReplaceContent = async () => {
			setCurrentlyGeneratingMessage( 'Preparing content' );

			const onReplacePlaceholderTitle = ( generatedPage ) => {
				let generatedPageString = JSON.stringify( generatedPage );
				if ( getShouldReplacePlaceholderTextOnInsert() ) {
					const replaceRegex = new RegExp(
						businessNamePlaceholder,
						'g'
					);
					generatedPageString = generatedPageString.replace(
						replaceRegex,
						initialBusinessName
					);
				}

				return JSON.parse( generatedPageString );
			};
			const updatedGeneratedPage =
				onReplacePlaceholderTitle( generatedPage );
			const {
				content: contentTemplates,
				heroAccent: heroAccentTemplate,
				frontHeader: frontHeaderTemplates,
				innerHeader: innerHeaderTemplates,
			} = updatedGeneratedPage || {};

			const heroAccentSection = contentSectionsBlocks.find(
				getSectionIsHeroAccent
			);
			let heroAccentBlock;
			if ( ! _.isEmpty( heroAccentSection ) ) {
				if ( ! _.isEmpty( heroAccentTemplate ) ) {
					heroAccentBlock =
						transformTemplateToBlock( heroAccentTemplate );
				} else {
					await generateSection( {
						block: heroAccentSection,
						siteContext: siteContextWithDummyData,
					} );

					//let some time for it to update
					await sleep( 100 );
					const heroAccentSectionNode =
						ownerDocument.body.querySelector(
							'.wp-block-post-content [data-slug="hero-accent"]'
						);
					if ( heroAccentSectionNode ) {
						const clientId =
							heroAccentSectionNode.getAttribute( 'data-block' );
						if ( clientId ) {
							heroAccentBlock = getBlock( clientId );
						}
					}
				}
			}

			if ( ! _.isEmpty( contentTemplates ) && postContentClientId ) {
				const contentBlocks = contentTemplates.map(
					transformTemplateToBlock
				);
				onAddContactFormShortcodeToPregeneratedContent( contentBlocks );
				if ( heroAccentBlock ) {
					contentBlocks.unshift( heroAccentBlock );
				}
				replaceInnerBlocks( postContentClientId, contentBlocks );
			}
			if (
				! _.isEmpty( frontHeaderTemplates ) &&
				headerBlock?.clientId
			) {
				const frontHeaderBlocks = frontHeaderTemplates.map(
					transformTemplateToBlock
				);
				replaceInnerBlocks( headerBlock?.clientId, frontHeaderBlocks );
			} else {
				await generateSection( {
					block: headerBlock,
					siteContext: siteContextWithDummyData,
				} );
			}
			const innerHeaderEntity = await getInnerHeaderEntity();
			if (
				! _.isEmpty( innerHeaderTemplates ) &&
				innerHeaderEntity?.id
			) {
				const innerHeaderBlocks = innerHeaderTemplates.map(
					transformTemplateToBlock
				);
				const innerHeaderContent = serialize( innerHeaderBlocks );

				editEntityRecord(
					'postType',
					'wp_template_part',
					innerHeaderEntity?.id,
					{
						content: innerHeaderContent,
					}
				);
			} else {
				await onGenerateInnerHeader( {
					siteContext: siteContextWithDummyData,
					pageContext,
					pageTitle,
					currentTheme,
				} );
			}
		};

		let categories = [];
		let otherPages = [];

		let pagesAndCategories = {};
		try {
			await onReplaceContent();
			pagesAndCategories =
				await onCreatePagesPostsAndMenu( pageNamesToGenerate );
		} catch ( e ) {
			console.error( e );
		}
		let aiDataInRealTime = kubioCloneDeep( getAIDataInRealTime() );
		otherPages = pagesAndCategories?.pages;
		categories = pagesAndCategories?.categories;

		aiDataInRealTime = {
			...aiDataInRealTime,
			siteContext: {
				...siteContextWithDummyData,
				otherPages,
				categories,
			},
		};
		onAfterGenerating();

		_.set(
			aiDataInRealTime,
			'siteContext.business_name',
			initialBusinessName
		);
		_.set( aiDataInRealTime, 'siteContext.otherPages', otherPages );
		_.unset( aiDataInRealTime, 'siteContext.customizerData' );
		saveAiGeneralSettings( aiDataInRealTime.siteContext );

		onSaveChanges();

		onFinish();
	};
	const startGeneratingWithAi = async ( {
		pageNamesToGenerate,
		colorSchemeAndTypography,
		pregeneratedData,
	} ) => {
		let mergedSiteContext = kubioCloneDeep( siteContextWithDummyData );
		let categories = [];
		let otherPages = [];
		let categoryWithSavedItems = null;

		let pexelsImagesLoadedFromCache = false;
		const endGenerationSession = initGenerationSession();
		let contentSectionsWithDescription = contentSectionsBlocks;

		let pagesAndCategories = {};
		try {
			pagesAndCategories =
				await onCreatePagesPostsAndMenu( pageNamesToGenerate );
		} catch ( e ) {
			console.error( e );
		}
		otherPages = pagesAndCategories?.pages;
		categories = pagesAndCategories?.categories;
		categoryWithSavedItems = pagesAndCategories.categoryWithSavedItems;
		mergedSiteContext = {
			...mergedSiteContext,
			otherPages,
			categories,
		};
		let aiDataInRealTimeTemp = kubioCloneDeep( getAIDataInRealTime() );
		aiDataInRealTimeTemp = {
			...aiDataInRealTimeTemp,
			siteContext: mergedSiteContext,
		};
		top.skipSaveAiData = false;
		saveAiGeneralSettings( aiDataInRealTimeTemp.siteContext );
		setAIData( aiDataInRealTimeTemp );

		top.skipSaveAiData = true;
		try {
			const promise1 = getContentSectionsWithDescription( {
				sections: contentSectionsBlocks,
				setCurrentlyGeneratingMessage,
				pageTitle,
				siteContext: mergedSiteContext,
				pageContext,
				currentTheme,
				initialBusinessName,
				colorSchemeAndTypography,
				categories,
				websiteType,
			} );

			const promise2 = await onLoadPexelsImagesIfCached( {
				siteContext,
				theme: currentTheme,
				importDesignIndex,
			} );
			const [ result1, result2 ] = await Promise.allSettled( [
				promise1,
				promise2,
			] );
			if ( result1.status === 'fulfilled' ) {
				contentSectionsWithDescription = result1.value;
			}

			if ( result2.status === 'fulfilled' ) {
				pexelsImagesLoadedFromCache = result2.value;
			}

			//replace the page with the filtered out sections in the order selected by AI
			replaceInnerBlocks(
				postContentClientId,
				contentSectionsWithDescription
			);
		} catch ( e ) {
			console.error( e );
		}

		const sections = [
			headerBlock,
			//contentSectionsWithDescription[ 0 ],
			...contentSectionsWithDescription,
		].filter( Boolean );

		addFilter(
			'kubio.rephraseSectionTemplate.beforeFillSectionContent',
			'blackWizardGenerator',
			onReplacePlaceholderTextsFromAi( initialBusinessName )
		);
		addFilter(
			'kubio.fillSectionTemplate.beforeFillSectionContent',
			'blackWizardGenerator',
			onReplacePlaceholderTextsFromAi( initialBusinessName )
		);

		try {
			const pregeneratedSectionsByAnchor =
				pregeneratedData?.sections || {};
			let allSectionsArePregenerated = true;
			const sectionQueueItems = sections.map( ( block, index ) => {
				let anchor = block?.attributes?.anchor;

				const isHeader = block.name === 'kubio/header';
				if ( isHeader ) {
					const innerBlocks = getBlockOrder( block.clientId ).map(
						getBlock
					);
					const hero = innerBlocks?.[ 1 ];
					anchor = hero?.attributes?.anchor;
				}
				//if any section needs request to server to generate than we use the animation for insertion. If all sections
				//all ready then we skip the animation for a faster response
				if ( ! anchor || ! pregeneratedSectionsByAnchor?.[ anchor ] ) {
					allSectionsArePregenerated = false;
				}
				const sectionCategory = getBlackWizardSectionCategory( block );
				return {
					isHeader,
					index,
					block,
					category: sectionCategory,
					slug: anchor,
					contentIndex: isHeader ? 0 : index - 1,
				};
			} );

			const blogCustomNotifier = ( item ) => {
				const blogCategory = _.get(
					item,
					'block.attributes.kubioAI.meta.blogCategoryAttributes',
					false
				);

				if ( ! blogCategory ) {
					return null;
				}

				return sprintf(
					/* translators: %s: category name */
					__(
						'Generating section for articles in %s category',
						'kubio'
					),
					blogCategory.title
				);
			};

			let customNotifier = null;

			if ( websiteType === WEBSITE_TYPES.BLOG ) {
				customNotifier = blogCustomNotifier;
			}
			// if (websiteType === WEBSITE_TYPES.SHOP) {

			// 	customNotifier = shopCustomNotifier;
			// }

			const blackWizardSectionsQueue = new BlackWizardSectionsQueue( {
				generateFunction: generateSection,
				ownerDocument,
				notify: setCurrentlyGeneratingMessage,
				sections: sectionQueueItems,
				customNotifier,
				generateFunctionExtraParams: {
					siteContext: mergedSiteContext,
					pageContext,
					categoryWithSavedItems,
				},
			} );

			await blackWizardSectionsQueue.start();
		} catch ( e ) {
			console.error( e );
		}

		removeFilter(
			'kubio.rephraseSectionTemplate.onReplacePlaceholderTextsFromAi',
			'blackWizardGenerator'
		);
		removeFilter(
			'kubio.fillSectionTemplate.beforeFillSectionContent',
			'blackWizardGenerator'
		);
		removeOnboardingGeneratingClass();
		ownerDocument.body.scrollIntoView( {
			behavior: 'smooth',
			block: 'start',
		} );
		try {
			onStoreUsedImages( {
				siteContext,
				theme: currentTheme,
				importDesignIndex,
			} );
		} catch ( e ) {
			console.error( e );
		}

		//Because we pass some dummyData to the siteContext on generation some of the functions updates the siteContext so we must update it back
		//to the real values
		const aiDataInRealTime = kubioCloneDeep( getAIDataInRealTime() );
		_.set(
			aiDataInRealTime,
			'siteContext.business_name',
			initialBusinessName
		);
		_.set( aiDataInRealTime, 'siteContext.otherPages', otherPages );
		_.unset( aiDataInRealTime, 'siteContext.customizerData' );

		onAfterGenerating();

		setAIData( aiDataInRealTime );
		saveAiGeneralSettings( aiDataInRealTime.siteContext );

		endGenerationSession();

		onSaveChanges();

		onFinish();
	};

	useLayoutEffect( () => {
		try {
			onBeforeGenerating();
		} catch ( e ) {
			console.error( e );
		}
	}, [] );

	const onSaveChangesWithoutGenerating = async () => {
		await setGlobals();
		onAfterGenerating();

		//Because we pass some dummyData to the siteContext on generation some of the functions updates the siteContext so we must update it back
		//to the real values
		const aiDataInRealTime = kubioCloneDeep( getAIDataInRealTime() );
		_.set(
			aiDataInRealTime,
			'siteContext.business_name',
			initialBusinessName
		);

		_.unset( aiDataInRealTime, 'siteContext.customizerData' );

		setAIData( aiDataInRealTime );
		saveAiGeneralSettings( aiDataInRealTime.siteContext );

		onFinish();
		setShowUserPreferencesModal( false );
		//even if no generation is done save the global changes made
		onSaveChanges();
	};
	const onCancelUserPreferencesModal = async () => {
		if ( preferenceModalClosed ) {
			return;
		}
		preferenceModalClosed = true;
		onSaveChangesWithoutGenerating();
	};
	const onFinishUserPreferencesModal = ( data ) => {
		if ( preferenceModalClosed ) {
			return;
		}
		preferenceModalClosed = true;
		const { pageNamesToGenerate } = data;
		setShowUserPreferencesModal( false );

		try {
			startGenerating( { pageNamesToGenerate } );
		} catch ( e ) {
			console.error( e );
		}
	};
	const { retrieve: refreshContactFormList } = useContactFormApi();
	const onInstallThirdPartyPlugins = async ( pluginsNamesToActivate ) => {
		for ( const pluginName of pluginsNamesToActivate ) {
			try {
				await installAndActivatePlugin( pluginName );
				switch ( pluginName ) {
					//after the plugin is installed refresh the form list
					case DEFAULT_PLUGIN_FOR_PURPOSE.CONTACT_FORM:
						refreshContactFormList();
						break;
				}
			} catch ( e ) {
				console.error( e );
			}
		}
	};

	//if user does not want to generate only create the menu and
	const onApplyUserPreferencesWithoutGenerating = async ( data ) => {
		if ( preferenceModalClosed ) {
			return;
		}
		preferenceModalClosed = true;
		const { pageNamesToGenerate, pluginsNamesToActivate } = data;

		try {
			if ( pageNamesToGenerate.length > 0 ) {
				await onCreatePagesPostsAndMenu( pageNamesToGenerate );
			}
		} catch ( e ) {
			console.error( e );
		}

		try {
			onInstallThirdPartyPlugins( pluginsNamesToActivate );
		} catch ( e ) {
			console.error( e );
		}

		await onSaveChangesWithoutGenerating();
	};

	useEffect( () => {
		if ( pregeneratedDataLoaded ) {
			return;
		}
		const onLoadPregeneratedData = async () => {
			const colorSchemeAndTypography =
				getColorSchemeAndTypographyForBlackWizard();
			let localPregeneratedData;
			try {
				localPregeneratedData =
					await getGeneratedDataStoredInTheDatabase( {
						pageTitle,
						siteContext,
						pageContext,
						theme: currentTheme,
						colorSchemeAndTypography,
						importDesignIndex,
					} );
			} catch ( e ) {
				console.error( e );
			}
			if ( ! _.isEmpty( localPregeneratedData ) ) {
				onAddPrefetchedResponsesToApiCalls( localPregeneratedData );
			}
			setPregeneratedData( localPregeneratedData );
			setPregeneratedDataLoaded( true );
		};
		onLoadPregeneratedData();
	}, [] );
	if ( ! hasIndustry ) {
		return <></>;
	}
	const sectionsBlocks = [
		headerBlock,
		//contentSectionsWithDescription[ 0 ],
		...contentSectionsBlocks,
	].filter( Boolean );

	if ( showUserPreferencesModal ) {
		return (
			<>
				<OnboardingKubioBlinkingLoader />
				{ pregeneratedDataLoaded && (
					<UserPreferencesModal
						sectionsBlocks={ sectionsBlocks }
						siteContext={ siteContext }
						theme={ currentTheme }
						importDesignIndex={ importDesignIndex }
						onFinish={ onFinishUserPreferencesModal }
						onApplySettingWithoutGenerating={
							onApplyUserPreferencesWithoutGenerating
						}
						onCancel={ onCancelUserPreferencesModal }
					/>
				) }
			</>
		);
	}
	return (
		<>
			<GenerateOverlay
				message={ currentlyGeneratingMessage }
				icon={ KubioLoader }
			/>
		</>
	);
};

const categoriesIdGenerated = [];

const onBeforeInsert = async ( params ) => {
	const { websiteType } = params;
	switch ( websiteType ) {
		case WEBSITE_TYPES.BLOG:
			await onBeforeBlogInsert( params );
			break;
		// case WEBSITE_TYPES.SHOP:
		// 	await onBeforeShopInsert(params);
		// 	break;
	}
};
const onBeforeBlogInsert = async ( {
	block,
	pageContext,
	siteContext,
	pageTitle,
} ) => {
	const blogCategory = _.get(
		block,
		'attributes.kubioAI.meta.blogCategoryAttributes',
		false
	);

	if (
		! blogCategory ||
		//if articles were pre generated from the headers step;
		( blogCategory && categoriesIdGenerated.includes( blogCategory?.id ) )
	) {
		return;
	}

	categoriesIdGenerated.push( blogCategory?.id );

	try {
		await saveArticlesByCategory( {
			siteContext,
			pageContext,
			pageTitle,
			category: blogCategory,
		} );
	} catch ( e ) {
		console.error( e );
	}
};

export { BlackWizardGenerator, getBlackWizardSectionCategory };
