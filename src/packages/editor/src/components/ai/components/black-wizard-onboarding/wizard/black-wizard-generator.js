import {
	useEffect,
	useMemo,
	useRef,
	useState,
	useCallback,
} from '@wordpress/element';
import { contentSectionReplaceContent } from '../../../filters/section-ai-options/content-section-generators';
import { headerReplaceContent } from '../../../filters/section-ai-options/header-generator';
import { useSelect, useDispatch, select as rootSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import { KubioLoader } from '@kubio/icons';
import { resolveSelect } from '@wordpress/data';
import _ from 'lodash';
import {
	useAIData,
	initGenerationSession,
	normalizeCategorySlug,
	generatePageStructure,
	allowedSections,
	saveAiGeneralSettings,
	getDefaultHomepageSectionsSummariesByAnchor,
	getFromGenerationSession,
	updateDefaultHomepageSectionsUsedImages,
	getDefaultHomepageSectionsUsedImages,
	setInGenerationSession,
	createSiteStructureAndUpdateMenu,
} from '@kubio/ai';
import { makeSectionGeneratingText } from '../../../ai-page-generator/sections-queue';
import { GenerateOverlay } from '../../../ai-page-generator/generate-overlay';
import { usePrimaryMenuBlockEditor } from '@kubio/menu-data';

import {
	sleep,
	kubioCloneDeep,
	getBackendData,
	getColorPalettesAreEqual,
} from '@kubio/utils';
import { __ } from '@wordpress/i18n';
import { addFilter, removeFilter } from '@wordpress/hooks';
import { BlackWizardSectionsQueue } from './black-wizard-section-queue';
import { businessNamePlaceholder } from './utils';
import { useEntityProp } from '@wordpress/core-data';
import { useSiteLogoImages } from '@kubio/global-data';
import { useTypographyStep } from './components/typography';
import { typographyPresets } from './components/typography/config';
import { useColorSchemeStep } from './components/color-scheme';
let isGenerating = false;

const importDesignIndex = getBackendData( 'importDesignIndex' );
const BlackWizardGenerator = ( { onFinish } ) => {
	const [ currentlyGeneratingMessage, setCurrentlyGeneratingMessage ] =
		useState( __( 'Generating…', 'kubio' ) );

	const ownerDocument = useMemo( () => {
		const iframe = document.querySelector( '.kubio-iframe' );
		return iframe?.contentDocument;
	}, [] );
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
	const { editEntityRecord, saveEntityRecord } = useDispatch( 'core' );
	const { setLogoImage } = useSiteLogoImages();
	const [ , setTitle ] = useEntityProp( 'root', 'site', 'title' );
	const setGlobals = useCallback( async () => {
		const { pageContext, siteContext, pageTitle, record, isFrontPage } =
			getAIDataInRealTime();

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

		if ( siteContext.business_name ) {
			setTitle( siteContext.business_name );
		}
	}, [ editEntityRecord, setLogoImage, setTitle ] );
	const { getBlockOrder, getBlock } = rootSelect( 'core/block-editor' );
	const getSectionGenerateParamsFromBlock = ( { block, siteContext } ) => {
		const isHeader = block.name === 'kubio/header';

		const extraParams = {};
		if ( isHeader ) {
			extraParams.innerBlocks = getBlockOrder( block.clientId ).map(
				getBlock
			);
		}
		let anchor = block?.attributes?.anchor;
		if ( isHeader ) {
			const hero = extraParams.innerBlocks?.[ 1 ];
			anchor = hero?.attributes?.anchor;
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
			...extraParams,
		};

		return params;
	};

	const firstSectionGeneratedNodeRef = useRef();
	const generateSection = async ( { block, siteContext } ) => {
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

		//toggleGeneratingClass( ownerDocument, clientId, false, false );
		//await sleep( 1000 );
	};
	const { bodyTypographyHolders } = useTypographyStep();
	const { activePaletteColors, mergedPalettes } = useColorSchemeStep();
	const { setItems: setMenuItems } = usePrimaryMenuBlockEditor();
	const { saveEditedEntityRecord } = useDispatch( 'core' );

	const onSaveChanges = useCallback( async () => {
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
	}, [] );
	const startGenerating = async () => {
		if ( isGenerating || ! hasIndustry ) {
			return;
		}
		isGenerating = true;
		top.skipSaveAiData = false;
		const generatingClass = 'kubio-black-wizard-onboarding-generating';
		ownerDocument.body.classList.add( generatingClass );
		addFilter(
			'kubio.aiFetch.isGuest',
			'blackWizardGenerator',
			( value ) => {
				return true;
			}
		);
		let mergedSiteContext = siteContextWithDummyData;
		let otherPages = [];
		let pexelsImagesLoadedFromCache = false;
		const endGenerationSession = initGenerationSession();
		let contentSectionsWithDescription = contentSectionsBlocks;
		try {
			setGlobals();
			const promise1 = getContentSectionsWithDescription( {
				sections: contentSectionsBlocks,
				setCurrentlyGeneratingMessage,
				pageTitle,
				siteContext: mergedSiteContext,
				pageContext,
				currentTheme,
				initialBusinessName,
				colorSchemeAndTypography: getUsedColorSchemeAndTypography( {
					bodyTypographyHolders,

					activePaletteColors,
					mergedPalettes,
				} ),
			} );

			const promise2 = createSiteStructureAndUpdateMenu( {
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
			} );
			const promise3 = await onLoadPexelsImagesIfCached( {
				siteContext,
				theme: currentTheme,
				importDesignIndex,
			} );
			const [ result1, result2, result3 ] = await Promise.allSettled( [
				promise1,
				promise2,
				promise3,
			] );
			if ( result1.status === 'fulfilled' ) {
				contentSectionsWithDescription = result1.value;
			}
			if ( result2.status === 'fulfilled' ) {
				otherPages = result2.value;
			}
			if ( result3.status === 'fulfilled' ) {
				pexelsImagesLoadedFromCache = result3.value;
			}

			//replace the page with the filtered out sections in the order selected by AI
			replaceInnerBlocks(
				postContentClientId,
				contentSectionsWithDescription
			);
			mergedSiteContext = {
				...siteContextWithDummyData,
				otherPages,
			};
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
			onReplacePlaceholderTextsFromAi( siteContext )
		);
		addFilter(
			'kubio.fillSectionTemplate.beforeFillSectionContent',
			'blackWizardGenerator',
			onReplacePlaceholderTextsFromAi( siteContext )
		);

		try {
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
			const blackWizardSectionsQueue = new BlackWizardSectionsQueue( {
				generateFunction: generateSection,
				ownerDocument,
				notify: setCurrentlyGeneratingMessage,
				sections: sectionQueueItems,
				siteContext: mergedSiteContext,
				pageContext,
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
		ownerDocument.body.classList.remove( generatingClass );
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

		top.skipSaveAiData = false;

		setAIData( aiDataInRealTime );
		saveAiGeneralSettings( aiDataInRealTime.siteContext );

		endGenerationSession();
		isGenerating = false;
		removeFilter( 'kubio.aiFetch.isGuest', 'blackWizardGenerator' );
		setTimeout( () => {
			onSaveChanges();
		}, 100 );

		onFinish();
	};
	useEffect( () => {
		try {
			startGenerating();
		} catch ( e ) {
			console.error( e );
		}
	}, [] );

	return (
		<>
			{ hasIndustry && (
				<GenerateOverlay
					message={ currentlyGeneratingMessage }
					icon={ KubioLoader }
				/>
			) }
		</>
	);
};

const onStoreUsedImages = ( { siteContext, theme, importDesignIndex } ) => {
	const imagesQueryResults = getFromGenerationSession(
		'previousQueries',
		new Map()
	);
	const smallerImagesQueryResults = _.cloneDeep( imagesQueryResults );
	const smallerImagesQueryResultsObject = Object.fromEntries(
		smallerImagesQueryResults
	);
	// if ( _.isEmpty( smallerImagesQueryResultsObject ) ) {
	// 	return;
	// }
	let missingItems = false;
	const content = {};
	_.each( smallerImagesQueryResultsObject, ( item, key ) => {
		if ( _.isEmpty( item.items ) ) {
			missingItems = true;
			return;
		}
		const items = item.items.slice( 0, 15 );
		content[ key ] = items;
	} );

	// if ( missingItems ) {
	// 	return;
	// }
	//call this request to mark the end of generation even if it's empty. The server will not store it if the content is empty
	updateDefaultHomepageSectionsUsedImages( {
		siteContext,
		theme,
		importDesignIndex,
		content: JSON.stringify( content ),
	} );
};

/**
 * If the site was already generated reuse pexels images found
 * @param root0
 * @param root0.siteContext
 * @param root0.theme
 * @param root0.importDesignIndex
 */
const onLoadPexelsImagesIfCached = async ( {
	siteContext,
	theme,
	importDesignIndex,
} ) => {
	//if cache is skipped don't use images
	if ( top.kubioGuestAiSkipCache ) {
		return false;
	}
	const images = await getDefaultHomepageSectionsUsedImages( {
		siteContext,
		theme,
		importDesignIndex,
	} );
	if ( _.isEmpty( images ) ) {
		return false;
	}
	const imageMap = new Map();
	_.each( images, ( items, key ) => {
		imageMap.set( key, {
			items,

			//this is some dummy content with the same structure as the normal pexels request
			page: 1,
			per_page: 30,
			total_pages: 1,
		} );
	} );
	setInGenerationSession( 'previousQueries', imageMap );
	return true;
};
const getPregeneratedStructure = ( anchor ) => {
	const importDesignAiStructure = getBackendData( 'importDesignAiStructure' );

	return importDesignAiStructure?.[ anchor ];
};

const onReplacePlaceholderTextsFromAi = ( siteContext ) => ( items ) => {
	if ( ! Array.isArray( items ) ) {
		return items;
	}
	items.forEach( ( item ) => {
		const businessName = siteContext?.business_name;
		//replace placeholder Site title with actual site title
		if (
			item?.content?.includes?.( businessNamePlaceholder ) &&
			businessName
		) {
			item.content = item.content.replace(
				businessNamePlaceholder,
				businessName
			);
		}
	} );

	return items;
};
const getContentSectionsWithDescription = async ( options ) => {
	const mergedOptions = _.merge(
		{
			retries: 1,
		},
		options
	);
	const {
		sections,
		retries,
		setCurrentlyGeneratingMessage,
		pageTitle,
		siteContext,
		pageContext,
		currentTheme,
		initialBusinessName,
		colorSchemeAndTypography,
	} = mergedOptions;
	setCurrentlyGeneratingMessage( __( 'Tailoring page structure', 'kubio' ) );
	let summariesByAnchor = null;
	try {
		summariesByAnchor = await getDefaultHomepageSectionsSummariesByAnchor( {
			pageTitle,
			siteContext,
			pageContext,
			theme: currentTheme,
			importDesignIndex,
			colorSchemeAndTypography,
			retries,
		} );
	} catch ( e ) {
		console.error( e );
	}

	if ( _.isEmpty( summariesByAnchor ) ) {
		if ( retries > 0 ) {
			return getContentSectionsWithDescription( {
				...mergedOptions,
				retries: retries - 1,
			} );
		}
		return sections;
	}

	return getSectionsBasedOnAiCategories( {
		sectionBlocks: sections,
		summariesByAnchor,
		initialBusinessName,
	} );
};
/*

	colorSchemeAndTypography: {
		colorScheme: {
			label: 'Theme defaults',
			value: '[rgb(255,255,255), rgb(123,123,123), ...]',
		},
		typography: {
			label: 'Theme defaults',
			value: [ 'Roboto', 'Times new roman' ]},
		} 
	}
	*/

const getUsedColorSchemeAndTypography = ( {
	bodyTypographyHolders,

	activePaletteColors,
	mergedPalettes,
} ) => {
	const typography = getUsedTypography( {
		bodyTypographyHolders,
	} );

	const colorScheme = getUsedColorScheme( {
		activePaletteColors,
		mergedPalettes,
	} );
	return {
		typography,
		colorScheme,
	};
};
const getUsedColorScheme = ( { activePaletteColors, mergedPalettes } ) => {
	let selectedColorSchemeConfig = {};
	mergedPalettes.forEach( ( palette, index ) => {
		const isActive = getColorPalettesAreEqual(
			palette?.colors,
			activePaletteColors
		);
		if ( isActive ) {
			const label = palette?.isCustom
				? 'Theme defaults'
				: `Preset ${ index + 1 }`;

			selectedColorSchemeConfig = {
				label,

				value: palette.colors.map( ( item ) => {
					return `rgb(${ item.color.join( ',' ) })`;
				} ),
			};
		}
	} );

	return selectedColorSchemeConfig;
};

const getUsedTypography = ( { bodyTypographyHolders } ) => {
	const currentHeadingFamily = _.get( bodyTypographyHolders, 'h1.family' );
	const currentParagraphFamily = _.get( bodyTypographyHolders, 'p.family' );
	let selectedTypographyConfig = {};

	selectedTypographyConfig = {
		label: 'Theme defaults',
		value: [ currentHeadingFamily, currentParagraphFamily ],
	};
	typographyPresets.forEach( ( typographyItem, index ) => {
		const itemHeadingFamily = _.get( typographyItem, 'h1.family' );
		const itemParagraphFamily = _.get( typographyItem, 'p.family' );
		if (
			itemHeadingFamily === currentHeadingFamily &&
			itemParagraphFamily === currentParagraphFamily
		) {
			//if a preset is currently active then we update the label. We add + 1 because indexes start at 0 and another + 1 because the first
			//item in the list is the current theme typography that is not in the typography preset
			const label = `Preset ${ index + 2 }`;
			selectedTypographyConfig.label = label;
		}
	} );

	return selectedTypographyConfig;
};

const getSectionsBasedOnAiCategories = ( {
	sectionBlocks,
	summariesByAnchor,
	initialBusinessName,
} ) => {
	sectionBlocks.forEach( ( block ) => {
		const anchor = _.get( block, 'attributes.anchor' );
		let summary = _.get( summariesByAnchor, `${ anchor }.summary`, '' );

		summary = summary.replace(
			businessNamePlaceholder,
			initialBusinessName
		);
		const category = _.get( summariesByAnchor, `${ anchor }.category`, '' );
		_.set( block, 'attributes.kubioAI.meta.category', category );
		_.set( block, 'attributes.kubioAI.meta.summary', summary );
	} );

	return sectionBlocks;
};
const getBlackWizardSectionCategory = ( block ) => {
	const isHeader = block.name === 'kubio/header';
	const attributes = block.attributes;
	const fallbackCategory = isHeader ? 'hero' : 'section';
	let defaultCategory = (
		_.get( attributes, 'anchor', fallbackCategory ) || fallbackCategory
	).replace( /\-\d+/, '' );
	defaultCategory = normalizeCategorySlug( defaultCategory );

	const category = _.get(
		attributes,
		'kubioAI.meta.category',
		defaultCategory
	);
	if ( ! allowedSections.includes( category ) ) {
		if ( category.includes( 'service' ) ) {
			return 'features';
		}
		if ( category.includes( 'project' ) ) {
			return 'portfolio';
		}
	}
	return category;
};

export { BlackWizardGenerator, getBlackWizardSectionCategory };
