import {
	AIApiError,
	createSiteStructureAndUpdateMenu,
	determineSiteMood,
	generateColorScheme,
	getFromGenerationSession,
	getPageHederTemplate,
	getPageSectionsTemplates,
	initGenerationSession,
	saveAiGeneralSettings,
	setInGenerationSession,
	useAIData,
	useAIServiceInfo,
} from '@kubio/ai';
import { getNamesOfBlocks } from '@kubio/block-library';
import { SITE_MOOD_VALUES, STORE_KEY, colorPalettes } from '@kubio/constants';
import { useDebounce, useKubioNotices } from '@kubio/core';
import { useEffectAsync } from '@kubio/core-hooks';
import {
	useBlocksOwnerDocument,
	useGetGlobalSessionProp,
	useSetGlobalSessionProp,
} from '@kubio/editor-data';
import {
	useGlobalDataColors,
	useGlobalDataStyle,
	useSiteLogoImages,
} from '@kubio/global-data';
import { Log } from '@kubio/log';
import {
	generateItemInitialData,
	usePrimaryMenuBlockEditor,
} from '@kubio/menu-data';
import {
	kubioCloneDeep,
	scrollIntoView,
	transformBlockToTemplate,
} from '@kubio/utils';
import { useEntityProp } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import {
	useCallback,
	useLayoutEffect,
	useRef,
	useState,
} from '@wordpress/element';
import {
	addFilter,
	applyFilters,
	doAction,
	removeFilter,
} from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import {
	castArray,
	debounce,
	delay,
	findIndex,
	get,
	isEmpty,
	omit,
	sample,
	set,
	unset,
} from 'lodash';
import tinycolor from 'tinycolor2';
import { generateNavigationSectionBlocks } from '../filters/section-ai-options/header-generator';
import { updateOverlappable } from '../filters/section-ai-options/use-replace-callbacks';
import { setInnerHeader } from '../hooks/set-inner-header';
import { useIsAIPageGenerating } from '../hooks/use-is-page-generator';
import { generateSectionBlocks } from '../utils/generate-ai-blocks';
import { transformTemplateToBlocks } from '../utils/transform-template-to-block';
import { GenerateOverlay } from './generate-overlay';
import { SectionsQueue } from './sections-queue';
import { updateHeroImageVariantsData } from './update-hero-image-variation-data';
const scrollIntoViewDebounced = debounce( scrollIntoView, 300 );

const { NAVIGATION, HERO } = getNamesOfBlocks();

const ONE_PAGE_MENU_SECTION_CATEGORIES = [
	'home',
	'about',
	'features',
	'portfolio',
	'pricing',
	'team',
	'contact',
];

/**
 * Regenerating changes the content, not the typography: the new header
 * pattern's body style replaces the global one, so put the current body
 * typography ( desktop and each media ) back into it.
 *
 * @param {Object} nextBodyStyle    The pattern's body style, changed in place.
 * @param {Object} currentBodyStyle The body style in the global style now.
 */
const keepBodyTypography = ( nextBodyStyle, currentBodyStyle ) => {
	const medias = new Set( [
		...Object.keys( nextBodyStyle?.media || {} ),
		...Object.keys( currentBodyStyle?.media || {} ),
	] );
	const paths = [
		[ 'typography' ],
		...[ ...medias ].map( ( media ) => [ 'media', media, 'typography' ] ),
	];

	paths.forEach( ( path ) => {
		const current = get( currentBodyStyle, path );
		if ( current === undefined ) {
			unset( nextBodyStyle, path );
		} else {
			set( nextBodyStyle, path, window.structuredClone( current ) );
		}
	} );
};

const setColorLight = ( color, lightenMin, lightMax = null ) => {
	color = tinycolor( color ).toHsl();

	const max = lightMax || lightenMin;
	const min = lightenMin;

	return tinycolor( {
		...color,
		// eslint-disable-next-line no-restricted-syntax
		l: Math.floor( Math.random() * ( max - min + 1 ) + min ),
	} ).toHexString();
};

const setPageCTAs = ( sections, localAIData ) => {
	const { isFrontPage, siteContext } = localAIData;

	const ctaSection = siteContext.cta.pattern || null;

	sections = [ ...sections ];

	if ( ! ctaSection ) {
		return sections;
	}

	if ( isFrontPage ) {
		const featuresSectionIndex = findIndex(
			sections,
			( s ) => s.category === 'features'
		);

		if ( featuresSectionIndex >= 0 ) {
			sections.splice( featuresSectionIndex + 1, 0, ctaSection );
		}
	}

	sections = sections.map( ( s ) => {
		if ( s.category === 'cta' ) {
			return {
				...ctaSection,
				slug: 'website-main-cta-section',
			};
		}

		return s;
	} );

	return sections;
};

const AIPageGeneratorBase = () => {
	const [ isGenerating, setIsGenerating ] = useState( false );

	const [ currentlyGeneratingMessage, setCurrentlyGeneratingMessage ] =
		useState( __( 'Generating…', 'kubio' ) );

	const ownerDocument = useBlocksOwnerDocument();

	const { setItems: setMenuItems } = usePrimaryMenuBlockEditor();
	const { createErrorNotice } = useKubioNotices();

	const {
		postContentClientId,
		getHeaderClientId,
		getBlocks,
		isFSETemplate,
		themeSlug,
		nonFSEContentBlocksClientIds,
	} = useSelect( ( select ) => {
		const {
			getClientIdsWithDescendants,
			getBlock,
			getBlocks: getBlocks_,
		} = select( 'core/block-editor' );

		const { currentPageHasFSETemplate } = select( STORE_KEY );

		const isCurrentTemplateFSE = currentPageHasFSETemplate();

		const getClientIdByBlockName = ( blockName ) => {
			const names = castArray( blockName );
			const block = getClientIdsWithDescendants()
				.map( ( clientId ) => getBlock( clientId ) )
				.find( ( b ) => names.includes( b.name ) );

			return block?.clientId;
		};

		const contentClientId = ! isCurrentTemplateFSE
			? null
			: getClientIdByBlockName( 'core/post-content' );

		return {
			isFSETemplate: isCurrentTemplateFSE,
			getBlocks: getBlocks_,
			postContentClientId: contentClientId,
			getHeaderClientId: () => {
				return getClientIdByBlockName( 'kubio/header' );
			},

			getCurrentHeaderStructure: () => {
				const result = {};

				getBlocks_( getClientIdByBlockName( 'kubio/header' ) ).forEach(
					( item ) => {
						if ( item.name === HERO ) {
							result.hero = transformBlockToTemplate( item );
						}

						if ( item.name === NAVIGATION ) {
							result.navigation =
								transformBlockToTemplate( item );
						}
					}
				);

				return result;
			},
			themeSlug: select( 'core' ).getCurrentTheme()?.template,
			nonFSEContentBlocksClientIds: getBlocks_().map(
				( { clientId } ) => clientId
			),
		};
	}, [] );
	const {
		insertBlocks,
		replaceInnerBlocks,
		clearSelectedBlock,
		removeBlocks,
	} = useDispatch( 'core/block-editor' );

	const { editEntityRecord } = useDispatch( 'core' );
	const { setLogoImage } = useSiteLogoImages();

	const [ isAIGeneratingStarted, setIsAIGeneratingStarted ] =
		useIsAIPageGenerating();

	const [ aiData, setAIData ] = useAIData();
	const { globalStyle, globalStyleData } = useGlobalDataStyle();
	const { setPalette } = useGlobalDataColors();

	const [ , setTitle ] = useEntityProp( 'root', 'site', 'title' );

	const currentPageURL = useSelect( ( select ) => {
		const { getPage, getEntity } = select( STORE_KEY );
		const pageURL = getPage()?.link || null;
		const entityURL = getEntity()?.path || null;

		return ( pageURL || entityURL || '' ).replace( /\/$/, '' );
	}, [] );

	const insertContentBlocks = useCallback(
		async ( blocks ) => {
			await insertBlocks(
				blocks,
				getBlocks( postContentClientId ).length,
				postContentClientId === null ? '' : postContentClientId,
				false
			);

			await new Promise( ( resolve ) => {
				setTimeout( () => {
					scrollIntoViewDebounced(
						ownerDocument?.querySelector(
							`[data-block="${ blocks[ 0 ].clientId }"]`
						),
						{
							block: 'center',
							onScrollEnd: () => delay( resolve, 200 ),
						}
					);
				}, 300 );
			} );
		},
		[ ownerDocument, getBlocks, postContentClientId, insertBlocks ]
	);

	const afterGenerationFocusedBlockId = useRef( null );

	const scrollBackToTop = useCallback(
		( onScrollEnd ) => {
			const clientId = afterGenerationFocusedBlockId.current;

			if ( ! clientId ) {
				return;
			}

			top.requestIdleCallback( () => {
				setTimeout( () => {
					scrollIntoViewDebounced(
						ownerDocument?.querySelector(
							`[data-block="${ clientId }"]`
						),
						{
							block: 'start',
							smooth: true,
							onScrollEnd,
						}
					);
				}, 500 );
			} );
		},
		[ ownerDocument ]
	);

	const clearCurrentContent = useCallback( async () => {
		clearSelectedBlock();

		if ( ! postContentClientId ) {
			return await removeBlocks( nonFSEContentBlocksClientIds );
		}

		return await replaceInnerBlocks( postContentClientId, [] );
	}, [
		clearSelectedBlock,
		nonFSEContentBlocksClientIds,
		postContentClientId,
		removeBlocks,
		replaceInnerBlocks,
	] );

	const setHeroBlocks = useCallback(
		( blocks ) => {
			const clientId = getHeaderClientId();

			replaceInnerBlocks( clientId, blocks );
		},
		[ getHeaderClientId, replaceInnerBlocks ]
	);

	const { frontPageEntity } = aiData;

	const setGlobals = useCallback(
		async ( localData ) => {
			const { pageContext, siteContext, pageTitle, record, isFrontPage } =
				localData;

			await editEntityRecord( 'postType', record.type, record.id, {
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

			if ( isFrontPage ) {
				if ( siteContext.business_name ) {
					setTitle( siteContext.business_name );
				}
			}
		},
		[ editEntityRecord, setLogoImage, setTitle ]
	);

	const createOnePageMenuItems = useCallback(
		( items ) => {
			const itemInitialData = generateItemInitialData();

			if ( items.length ) {
				const nextSectionsItems = items
					.filter( ( item ) =>
						ONE_PAGE_MENU_SECTION_CATEGORIES.includes(
							item.category
						)
					)
					.map( ( item, index ) => {
						const anchor = get( item.blocks, [
							0,
							'attributes',
							'anchor',
						] );

						const label = get( item.blocks, [
							0,
							'attributes',
							'attrs',
							'name',
						] );

						return {
							...itemInitialData,
							id: itemInitialData.id - 1 - index,
							objectId: itemInitialData.id - 1 - index,
							url: `${ currentPageURL }/#${ anchor }`,
							label,
							order: index + 2,
						};
					} );
				const nextMenuItems = [
					frontPageEntity
						? {
								...itemInitialData,
								id: itemInitialData.id,
								type: 'post_type',
								object: 'page',
								objectId: frontPageEntity.id,
								label: frontPageEntity.title.rendered,
								order: 1,
						  }
						: null,
					...nextSectionsItems,
				];
				setMenuItems( nextMenuItems.filter( Boolean ) );
			}
		},
		[ currentPageURL, frontPageEntity, setMenuItems ]
	);

	const getSiteMood = useCallback( async ( localAIData ) => {
		const { siteContext: siteContextBase, isFrontPage = false } =
			localAIData;

		let siteMood = siteContextBase?.siteMood || SITE_MOOD_VALUES.NEUTRAL;
		let ownerType = 'organization';
		let clientType = 'both';
		let websiteSubject = '';
		let coreBusiness = '';
		const cta = {
			pattern: isFrontPage ? null : localAIData.siteContext?.cta?.pattern,
			text: '',
		};

		if ( isFrontPage ) {
			setCurrentlyGeneratingMessage(
				__( `Determine the website particularities`, 'kubio' )
			);

			try {
				const {
					mood,
					websiteSubject: _websiteSubject,
					ownerType: _ownerType,
					clientType: _clientType,
					cta: _cta,
					coreBusiness: _coreBusiness,
				} = await determineSiteMood( {
					siteContext: omit( siteContextBase, 'otherPages' ),
				} );

				siteMood = mood;
				ownerType = _ownerType;
				clientType = _clientType;
				coreBusiness = _coreBusiness;
				cta.text = _cta;
				websiteSubject = _websiteSubject;
			} catch ( e ) {
				Log.error( 'Unable to determine site mood with AI', e );
			}
		}

		Log.info( `Site mood is: ${ siteMood }` );

		return {
			siteMood,
			cta,
			ownerType,
			clientType,
			websiteSubject,
			coreBusiness,
		};
	}, [] );

	const generatePageStructure = useCallback(
		async ( localAIData, retries = 3 ) => {
			const { pageContext, siteContext, pageTitle } = localAIData;

			setCurrentlyGeneratingMessage(
				__( 'Generating page structure', 'kubio' )
			);

			let sections = await getPageSectionsTemplates( {
				pageTitle,
				siteContext,
				pageContext: {
					...pageContext,
					sortSections: true,
				},
			} );

			if ( isEmpty( sections ) && retries ) {
				sections = await generatePageStructure(
					localAIData,
					retries - 1
				);
			} else if ( isEmpty( sections ) ) {
				const message = __(
					'There was an error with the KubioAI services. If the error persists, please contact support',
					'kubio'
				);

				throw new AIApiError( message, {
					cause: 'empty_page_structure',
				} );
			}

			return sections;
		},
		[]
	);

	const generateSiteColors = useCallback(
		async ( localAIData, siteMood ) => {
			const {
				pageContext,
				pageTitle,
				siteContext,
				isFrontPage = false,
			} = localAIData;

			if ( ! isFrontPage ) {
				return;
			}

			let nextSiteColors = sample(
				colorPalettes.filter( ( palette ) => palette.mood === siteMood )
			);

			try {
				setCurrentlyGeneratingMessage(
					__(
						'Blending colors for an exceptional color palette',
						'kubio'
					)
				);

				const colors = await generateColorScheme( {
					pageContext,
					siteContext,
					pageTitle,
					mood: siteMood,
				} );

				nextSiteColors = {
					colors: [
						...colors,
						setColorLight( colors[ 1 ], 98, 100 ),
						setColorLight( colors[ 0 ], 5, 10 ),
					],
				};
			} catch ( e ) {
				Log.error( 'Error determining site colors', e );
			}

			if ( nextSiteColors ) {
				setPalette( nextSiteColors.colors );
			}
		},
		[ setPalette ]
	);
	const setAiFrontPageHeroImageVariantsData = useSetGlobalSessionProp(
		'aiFrontPageHeroImageVariantsData'
	);
	const generateSiteHeader = useCallback(
		async ( localAIData, siteMood ) => {
			if ( ! isFSETemplate ) {
				return;
			}

			const {
				pageContext,
				pageTitle,
				siteContext,
				isFrontPage = false,
				isRegenerate,
			} = localAIData;

			if ( ! isFrontPage ) {
				return;
			}

			setCurrentlyGeneratingMessage(
				__( 'Crafting an engaging website header', 'kubio' )
			);

			let navigation = null,
				hero = null,
				bodyStyle = null,
				innerHeaderBlocksTemplate = null,
				overlappable = true,
				response;

			if ( ! isRegenerate ) {
				response = getPageHederTemplate( null, true, {
					tag: [ `theme-${ themeSlug }` ],
				} );
			}

			if ( ! response ) {
				response = getPageHederTemplate( null, true, {
					tag: [ siteMood ],
				} );
			}

			navigation = response.navigation;
			hero = response.hero;
			bodyStyle = response.bodyStyle;
			innerHeaderBlocksTemplate = response.pairTemplate;
			overlappable = response.overlappable;

			setInGenerationSession(
				'currentHeaderIsOverlappable',
				overlappable
			);

			hero = applyFilters(
				'kubio.ai.generateSectionBlocks.beforeBlockGenerated',
				hero
			);
			const [ navigationFulfill, heroBlockFulfill ] =
				await Promise.allSettled( [
					// navigation promise
					navigation
						? generateNavigationSectionBlocks(
								transformTemplateToBlocks( navigation ),
								{
									pageContext,
									siteContext,
									pageTitle,
								}
						  )
						: new Promise( ( resolve ) => resolve( [] ) ),

					// hero promise
					generateSectionBlocks( {
						section: {
							category: 'hero',
							template: hero,
						},
						pageTitle,
						siteContext,
						pageContext,
					} ),
				] );

			const navigationBlock = await navigationFulfill.value;
			const [ heroBlock ] = await heroBlockFulfill.value;

			if ( innerHeaderBlocksTemplate ) {
				try {
					// let's not wait for inner header - it can be created "bine merci" in background
					/* await */ setInnerHeader(
						innerHeaderBlocksTemplate,
						pageTitle,
						siteContext,
						{
							...pageContext,
							isFrontPage: false,
						}
					);
				} catch ( e ) {
					Log.error( 'Generating inner header error', e );
				}
			}

			if ( bodyStyle && isRegenerate ) {
				keepBodyTypography(
					bodyStyle,
					get( globalStyleData, [ 'style', 'descendants', 'body' ] )
				);
			}

			if ( bodyStyle ) {
				//If we don't use requestIdle or timeout the setStyle for the globalStyle does not work. The changes are lost
				top.requestIdleCallback( () => {
					setTimeout( () => {
						globalStyle.setStyle( '', bodyStyle, {
							styledComponent: 'body',
							media: 'desktop',
							mergeData: false,
						} );
					}, 10 );
				} );
			}

			if ( isFrontPage ) {
				updateHeroImageVariantsData( {
					heroBlock: heroBlock[ 0 ],
					setAiFrontPageHeroImageVariantsData,
				} );
			}

			setHeroBlocks( [ ...navigationBlock, ...heroBlock ] );

			return heroBlock[ 0 ].clientId;
		},
		[
			isFSETemplate,
			setHeroBlocks,
			themeSlug,
			globalStyle,
			globalStyleData,
			setAiFrontPageHeroImageVariantsData,
		]
	);
	const setShowAiPostGenerateInterface = useSetGlobalSessionProp(
		'showAiPostGenerateInterface'
	);

	const generate = useCallback( async () => {
		const {
			pageContext: pageContextBase,
			siteContext: siteContextBase,
			pageTitle,
			isFrontPage = false,
			isMultiPage,
		} = aiData;

		setIsGenerating( true );
		afterGenerationFocusedBlockId.current = null;

		await setGlobals( aiData );

		const { pages: otherPages } = await createSiteStructureAndUpdateMenu( {
			localAIData: aiData,
			frontPageEntity,
			setMenuItems,
			setCurrentlyGeneratingMessage,
		} );
		const {
			siteMood,
			clientType,
			cta,
			ownerType,
			websiteSubject,
			coreBusiness,
		} = await getSiteMood( aiData );

		const localAIData = {
			...aiData,
			siteContext: {
				...siteContextBase,
				otherPages,
				isMultiPage,
				siteMood,
				clientType,
				cta,
				ownerType,
				websiteSubject,
				coreBusiness,
			},
			pageContext: {
				...pageContextBase,
				isFrontPage,
			},
		};

		// start sections content
		const sectionsQueue = new SectionsQueue(
			insertContentBlocks,
			pageTitle,
			localAIData.siteContext,
			localAIData.pageContext,
			setCurrentlyGeneratingMessage
		);

		let sections = await generatePageStructure( localAIData );

		// set initial cta content
		if ( isFrontPage ) {
			const ctaSection = sections.find( ( s ) => s.category === 'cta' );
			localAIData.siteContext.cta.pattern = kubioCloneDeep( ctaSection );
		}

		sections = setPageCTAs( sections, localAIData );

		await clearCurrentContent();

		afterGenerationFocusedBlockId.current = await generateSiteHeader(
			localAIData,
			siteMood
		);
		await generateSiteColors( localAIData, siteMood );

		sectionsQueue.initialize( sections );
		sectionsQueue.generate( isFrontPage, {
			cta: isFrontPage
				? null
				: get( localAIData, 'siteContext.cta.pattern.template', null ),
		} );

		await sectionsQueue.insert();

		if ( isFSETemplate ) {
			const overlappable = getFromGenerationSession(
				'currentHeaderIsOverlappable',
				null
			);
			if ( overlappable !== null ) {
				updateOverlappable( overlappable );
			}
		}

		setIsGenerating( false );
		setIsAIGeneratingStarted( false );

		const insertedSections = sectionsQueue.getInsertedSections();

		if ( isFrontPage && isFSETemplate ) {
			if ( ! isMultiPage ) {
				createOnePageMenuItems( insertedSections );
			}
		}

		// set cta content with generated template, nice
		if ( isFrontPage ) {
			const ctaSection = insertedSections.find(
				( s ) => s.category === 'cta'
			);
			if ( ctaSection ) {
				localAIData.siteContext.cta.pattern.template =
					ctaSection.blocks.map( transformBlockToTemplate );
			}
		}

		if ( ! afterGenerationFocusedBlockId.current ) {
			afterGenerationFocusedBlockId.current = get( insertedSections, [
				'0',
				'blocks',
				'0',
				'clientId',
			] );
		}

		// save updated ai data general
		if ( isFrontPage ) {
			saveAiGeneralSettings( localAIData.siteContext );
			setAIData( localAIData );
		}

		scrollBackToTop( () => {
			if ( isFrontPage && isFSETemplate ) {
				top.requestIdleCallback( () => {
					setTimeout( () => {
						setShowAiPostGenerateInterface( true );
					}, 300 );
				} );
			}
		} );
	}, [
		aiData,
		setGlobals,
		getSiteMood,
		insertContentBlocks,
		generatePageStructure,
		clearCurrentContent,
		generateSiteHeader,
		generateSiteColors,
		isFSETemplate,
		setIsAIGeneratingStarted,
		scrollBackToTop,
		setShowAiPostGenerateInterface,
		createOnePageMenuItems,
		setAIData,
	] );

	const [ aiInfo ] = useAIServiceInfo();

	const generateProcessStarted = useRef( false );

	useEffectAsync( async () => {
		if (
			! aiData.record ||
			! isAIGeneratingStarted ||
			generateProcessStarted.current === true
		) {
			return;
		}

		//  not post-content yet, on FSE Template
		if ( postContentClientId === null && isFSETemplate ) {
			return;
		}

		if ( aiInfo.remainingCredits < aiInfo.perPageCredits ) {
			doAction( 'kubio.ai.zero_credits', {
				type: 'page_generation',
			} );

			setIsGenerating( false );
			setIsAIGeneratingStarted( false );
			return;
		}

		const start = performance.now();
		const endGenerationSession = initGenerationSession();
		try {
			addFilter(
				'kubio.dismissZeroCreditsModal',
				'kubio.dismissZeroCreditsModal.pageGeneration',
				() => true
			);
			document.body.classList.add( 'kubio-ai-is-page-generating' );
			generateProcessStarted.current = true;
			await generate();
		} catch ( e ) {
			if ( e instanceof AIApiError ) {
				// eslint-disable-next-line no-console
				Log.error( 'Page generation: AI API Error', e );
			} else {
				// eslint-disable-next-line no-console
				Log.error( 'Page generation: JS Error', e );
				createErrorNotice(
					__(
						'Kubio AI: There was an unknown error. If it persists, please contact support',
						'kubio'
					),
					{
						duration: 3000,
					}
				);
			}
		} finally {
			setIsGenerating( false );
			setIsAIGeneratingStarted( false );
			generateProcessStarted.current = false;
			endGenerationSession();
			document.body.classList.remove( 'kubio-ai-is-page-generating' );

			Log.success(
				`Generation time: ${
					Math.ceil( ( performance.now() - start ) / 100 ) / 10
				}`
			);

			removeFilter(
				'kubio.dismissZeroCreditsModal',
				'kubio.dismissZeroCreditsModal.pageGeneration'
			);
		}
	}, [
		aiInfo,
		aiData,
		setIsAIGeneratingStarted,
		createErrorNotice,
		generate,
		isFSETemplate,
		postContentClientId,
	] );

	return (
		<>
			{ isGenerating && (
				<GenerateOverlay message={ currentlyGeneratingMessage } />
			) }
		</>
	);
};

// separated the isReady && isAIGeneratingStarted to reduce hooks calls
const AIPageGenerator = () => {
	const [ isAIGeneratingStarted ] = useIsAIPageGenerating();
	const isReady = useGetGlobalSessionProp( 'ready' );

	const [ enabled, setIsEnabled ] = useState();

	const setIsEnabledDebounced = useDebounce(
		useCallback( ( value ) => setIsEnabled( value ), [] ),
		300
	);

	useLayoutEffect( () => {
		if ( isReady && isAIGeneratingStarted ) {
			setIsEnabledDebounced( true );
		}
	}, [ isReady, isAIGeneratingStarted, setIsEnabledDebounced ] );

	return <>{ enabled && <AIPageGeneratorBase /> }</>;
};

export { AIPageGenerator };
