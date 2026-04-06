import { SITE_MOOD_VALUES, STORE_KEY } from '@kubio/constants';
import { Log } from '@kubio/log';
import apiFetch from '@wordpress/api-fetch';
import { dispatch, select } from '@wordpress/data';
import { addFilter, doAction } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';
import { store as noticeStore } from '@wordpress/notices';
import { applyFilters } from '@wordpress/hooks';
import _, {
	cloneDeep,
	get,
	isEmpty,
	isNull,
	isString,
	noop,
	unset,
} from 'lodash';
import { simplifyStructure } from './filters/simplify-strucure';
import shortid from 'shortid';
import { addQueryArgs } from '@wordpress/url';
import { kubioCloneDeep } from '@kubio/utils';

export class AIApiError extends Error {}

const normalizeData = ( data, optional = {} ) => {
	data = kubioCloneDeep( data );
	if ( data?.siteContext?.cta ) {
		unset( data, [ 'siteContext', 'cta' ] );
	}

	return {
		...data,
		remainingRetries: optional.retries || null,
	};
};

const fetch = async (
	endpoint,
	data = {},
	{
		method = 'POST',
		skipCreditsCheck = false,
		retries = 2,
		__kubio_call_id: previousCallId = null,
		isGuest = false,
	} = {}
) => {
	const { updateAIInfo = noop } = dispatch( STORE_KEY ) || {};
	const { getAIInfo = noop } = select( STORE_KEY ) || {};
	isGuest = applyFilters( 'kubio.aiFetch.isGuest', isGuest );
	const callId = previousCallId || shortid.generate();
	if ( ! skipCreditsCheck && isGuest ) {
		skipCreditsCheck = true;
	}
	// precheck if account has enough credits
	let hasEnoughCredits = skipCreditsCheck;
	if ( ! hasEnoughCredits ) {
		const { remainingCredits = 0 } = getAIInfo() || {};
		hasEnoughCredits = remainingCredits > 0;
	}

	if ( ! hasEnoughCredits && ! isGuest ) {
		doAction( 'kubio.ai.zero_credits' );
		throw new AIApiError(
			__( 'Your account has insufficient credits', 'kubio' ),
			{
				cause: 'zero_credits',
			}
		);
	}

	let result;
	let upgradeKey = '';
	const extraGetParams = {};
	if ( isGuest ) {
		extraGetParams.is_guest = 1;
	}
	if ( top.kubioGuestAiSkipCache ) {
		extraGetParams.skip_ai_cache = 1;
	}
	try {
		const response = await apiFetch( {
			path: addQueryArgs( `/kubio/v1/ai/${ endpoint }`, {
				__kubio_call_id: callId,
				...extraGetParams,
			} ),
			method,
			data: normalizeData( data, { retries } ),
		} );

		upgradeKey = response.upgrade_key || '';
		result = response.content;
		const credits = get( response, 'service_info.remaining_credits', null );

		if ( ! isNull( credits ) && ! isGuest ) {
			updateAIInfo( {
				...getAIInfo(),
				remainingCredits: credits,
			} );
		}
	} catch ( error ) {
		const isRetriableError =
			parseInt( error.code ) === 504 ||
			( error.code + '' ).startsWith( 'ai_service:' );

		if ( error.code === 'ai_service:pexels_request' && ! retries ) {
			Log.error( 'Kubio AI: API error', error, result );
			return null;
		}

		if ( error.code === 'ai_service:invalid_element' && ! retries ) {
			Log.warn(
				'Kubio AI: No retry managed to fixed generate elements problem. Return last result as is',
				error,
				result
			);
			return get( error, 'data.content', null );
		}

		if ( isRetriableError && retries ) {
			Log.warn( `AI service failed. ${ retries } retries left`, error );
			return await fetch( endpoint, data, {
				method,
				skipCreditsCheck,
				retries: retries - 1,
				__kubio_call_id: callId,
				isGuest,
			} );
		}

		if ( error.code === 'zero_credits' ) {
			doAction( 'kubio.ai.zero_credits' );
			throw new AIApiError(
				__( 'Your account has insufficient credits', 'kubio' ),
				{
					cause: 'zero_credits',
				}
			);
		}

		const message = __(
			'There was an error with the KubioAI services. If the error persists, please contact support',
			'kubio'
		);
		if ( ! isGuest ) {
			dispatch( noticeStore ).createErrorNotice(
				sprintf(
					// translators: %s is the error text
					__( 'Kubio AI: %s', 'kubio' ),
					message
				),
				{
					id: `kubio-ai-api-fetch-error`,
					type: 'snackbar',
				}
			);
		}

		Log.error( 'Kubio AI: API error', error, result );

		throw new AIApiError( message, {
			cause: error.code,
		} );
	}

	if ( upgradeKey ) {
		top.kubioAIUpgradeKey = upgradeKey;
	}

	return result;
};
const getPrefetchedResponse = ( endpoint, params ) => {
	const prefetchedResponse = applyFilters(
		'kubio.aiFetch.prefetchedResponse',
		null,
		{
			...params,
			endpoint,
		}
	);
	return prefetchedResponse;
};
export const getDefaultHomepageSectionsUsedImages = async ( params = {} ) => {
	const { siteContext, theme, importDesignIndex } = params;
	const endpoint = 'get-default-homepage-sections-used-images';
	const prefetchedResponse = getPrefetchedResponse( endpoint, params );
	if ( prefetchedResponse ) {
		return prefetchedResponse;
	}

	return await fetch(
		endpoint,
		{
			siteContext,
			theme,
			importDesignIndex,
		},
		{
			isGuest: true,
		}
	);
};
export const updateDefaultHomepageSectionsUsedImages = async ( {
	siteContext,
	theme,
	importDesignIndex,
	content,
} ) => {
	return await fetch(
		'update-default-homepage-sections-used-images',
		{
			siteContext,
			theme,
			importDesignIndex,
			content,
		},
		{
			isGuest: true,
		}
	);
};

export const setAIKey = async ( { aiKey } ) => {
	return await fetch(
		'set-ai-key',
		{
			key: aiKey,
		},
		{
			skipCreditsCheck: true,
		}
	);
};

export const getAIInfo = async () => {
	return await fetch(
		'info',
		{},
		{
			skipCreditsCheck: true,
		}
	);
};

export const getAIUsage = async ( page = 1, perPage = 20 ) => {
	return await fetch(
		'usage',
		{ page, perPage },
		{
			skipCreditsCheck: true,
		}
	);
};

export const saveAiGeneralSettings = async ( settings = {} ) => {
	if ( top.skipSaveAiData ) {
		return;
	}
	_.set( window.kubioUtilsData, 'aiSettings', kubioCloneDeep( settings ) );

	return await fetch(
		'settings',
		{
			settings,
		},
		{
			skipCreditsCheck: true,
		}
	);
};

export const generatePageStructureApi = async ( {
	pageTitle,
	allowedSections,
	siteContext,
	pageContext,
	isGuest = false,
} = {} ) => {
	return await fetch(
		'generate-page-structure',
		{
			pageTitle,
			siteContext,
			pageContext,
			allowedSections,
		},
		{
			isGuest,
		}
	);
};

export const generateSiteStructure = async ( params = {} ) => {
	const { siteContext, theme, importDesignIndex } = params;
	const endpoint = 'generate-site-structure';
	const prefetchedResponse = getPrefetchedResponse( endpoint, params );

	if ( prefetchedResponse ) {
		return prefetchedResponse;
	}
	return await fetch( endpoint, {
		siteContext,
		theme,
		importDesignIndex,
	} );
};

export const determineSiteMood = async ( { siteContext } = {} ) => {
	const {
		mood: retrievedMood = SITE_MOOD_VALUES.NEUTRAL,
		subject: websiteSubject = '',
		owner_type: ownerType = 'organization',
		client_type: clientType = 'both',
		call_to_action: cta,
		core_business: coreBusiness = '',
	} = await fetch( 'determine-site-mood', {
		siteContext,
	} );

	let mood = retrievedMood.toLowerCase();

	switch ( mood ) {
		case 'serious':
		case SITE_MOOD_VALUES.PROFESSIONAL:
			mood = SITE_MOOD_VALUES.PROFESSIONAL;
			break;

		case 'joyful':
		case SITE_MOOD_VALUES.PLAYFUL:
			mood = SITE_MOOD_VALUES.PLAYFUL;
			break;
		default:
			// if something breaks just do some neutral stuff
			mood = SITE_MOOD_VALUES.NEUTRAL;
	}

	return {
		mood,
		websiteSubject,
		ownerType,
		clientType,
		cta,
		coreBusiness: coreBusiness
			.replace( /\W+/g, ' ' )
			.replace( /\s+/g, ' ' ),
	};
};

export const generateColorScheme = async ( {
	pageTitle,
	siteContext,
	pageContext,
	mood = 'neutral',
	primaryColors = {},
} = {} ) => {
	return await fetch(
		'generate-color-scheme',
		{
			pageTitle,
			siteContext,
			pageContext,
			mood,
			primaryColors,
		},
		{
			retries: 5,
		}
	);
};

export const generateSectionContent = async ( params = {} ) => {
	const {
		category,
		structure,
		pageTitle,
		siteContext,
		pageContext,
		summary,
		rules = [],
		isGuest,
		sectionParams,
	} = params;
	const endpoint = 'generate-section-content';
	const prefetchedResponse = getPrefetchedResponse( endpoint, params );

	if ( prefetchedResponse ) {
		return prefetchedResponse;
	}

	return await fetch(
		'generate-section-content',
		{
			category,
			structure: simplifyStructure( structure ),
			pageTitle,
			siteContext,
			pageContext,
			summary,
			rules,
			sectionParams,
		},
		{
			isGuest,
		}
	);
};

export const rephraseSectionContent = async ( params = {} ) => {
	const {
		category,
		structure,
		pageTitle,
		siteContext,
		pageContext,
		summary,
		isGuest,
		sectionParams,
	} = params;
	const endpoint = 'rephrase-section-content';
	const prefetchedResponse = getPrefetchedResponse( endpoint, params );

	if ( prefetchedResponse ) {
		return prefetchedResponse;
	}

	return await fetch(
		endpoint,
		{
			category,
			structure: simplifyStructure( structure ),
			pageTitle,
			siteContext,
			pageContext,
			summary,
			sectionParams,
		},
		{
			isGuest,
		}
	);
};

export const getDefaultHomepageSectionsSummariesByAnchor = async (
	params = {}
) => {
	const {
		pageTitle,
		siteContext,
		pageContext,
		theme,
		importDesignIndex,
		colorSchemeAndTypography,
	} = params;

	const endpoint = 'get-default-homepage-sections-summaries-by-anchor';
	const prefetchedResponse = getPrefetchedResponse( endpoint, params );
	if ( prefetchedResponse ) {
		return prefetchedResponse;
	}
	try {
		return fetch(
			endpoint,
			{
				pageTitle,
				siteContext,
				pageContext,
				theme,
				importDesignIndex,
				colorSchemeAndTypography,
			},
			{
				isGuest: true,
			}
		);
	} catch ( e ) {
		return null;
	}
};

export const getGeneratedDataStoredInTheDatabase = async ( {
	pageTitle,
	siteContext,
	pageContext,
	theme,
	importDesignIndex,
	colorSchemeAndTypography,
} ) => {
	try {
		return fetch(
			'get-generated-data-stored-in-the-database',
			{
				pageTitle,
				siteContext,
				pageContext,
				theme,
				importDesignIndex,
				colorSchemeAndTypography,
			},
			{
				isGuest: true,
			}
		);
	} catch ( e ) {
		return null;
	}
};
export const searchImages = async ( {
	search,
	initialImage = '',
	perPage = 10,
	page = 1,
	mediaAttrs = null,
	width = null,
	height = null,
	orientation = null,
	color = null,
	skipOrientation = false,
	crop = false,
} = {} ) => {
	if ( ! isString( search ) || isEmpty( search ) ) {
		// eslint-disable-next-line no-console
		Log.error(
			'Image search stopped early, the search param should be a non-empty string',
			new TypeError(),
			search
		);

		return {
			items: [],
		};
	}

	return await fetch( 'search-image', {
		search,
		initialImage,
		perPage,
		page,
		mediaAttrs,
		width,
		height,
		orientation,
		color,
		skipOrientation,
		crop,
	} );
};

export const searchVideo = async ( {
	search,
	perPage = 10,
	page = 1,
	mediaAttrs = null,
} = {} ) => {
	return await fetch( 'search-video', {
		search,
		perPage,
		page,
		mediaAttrs,
	} );
};

export const processContent = async ( {
	pageTitle,
	siteContext,
	pageContext,
	content,
	action,
	extras = {},
} ) => {
	return await fetch( 'process-text', {
		pageTitle,
		siteContext,
		pageContext,
		content,
		action,
		extras,
	} );
};

export const prompt = async ( {
	pageTitle,
	siteContext,
	pageContext,
	prompt: promptText,
	originalContent,
	short,
	type = 'text',
} ) => {
	return await fetch( 'prompt', {
		pageTitle,
		siteContext,
		pageContext,
		prompt: promptText,
		originalContent,
		short,
		type,
	} );
};

export const changeTextPrompt = async ( {
	pageTitle,
	siteContext,
	pageContext,
	promptData,
	text,
	type = 'text',
} ) => {
	return await fetch( 'change-text', {
		pageTitle,
		siteContext,
		pageContext,
		promptData,
		text,
		type,
	} );
};

export const optimizePrompt = async ( { prompt: promptText } ) => {
	return await fetch( 'summarize-prompt', {
		prompt: promptText,
	} );
};

export const textToImage = async ( {
	pageTitle,
	siteContext,
	pageContext,
	prompt: promptText,
	initialImage,
	imageSize,
} ) => {
	return await fetch( 'prompt-to-image', {
		pageTitle,
		siteContext,
		pageContext,
		prompt: promptText,
		initialImage,
		imageSize,
	} );
};

export const aiImageGenerateFromText = async ( {
	imagePrompt,
	initialImage,
	imageSize,
	imageStyle,
	imageType,
	numberOfImages,
	aspectRatio,
} ) => {
	return await fetch( 'generate-text-to-image', {
		imagePrompt,
		initialImage,
		imageSize,
		imageStyle,
		imageType,
		numberOfImages,
		aspectRatio,
	} );
};

export const aiImageVariations = async ( {
	imagePrompt,
	currentSelectedImage,
	imageSize,
	imageStyle,
	imageType,
	numberOfImages,
} ) => {
	return await fetch( 'generate-image-variations', {
		imagePrompt,
		currentSelectedImage,
		imageSize,
		imageStyle,
		imageType,
		numberOfImages,
	} );
};

export const aiImageMask = async ( {
	imagePrompt,
	currentSelectedImage,
	maskImage,
} ) => {
	return await fetch( 'image-mask', {
		imagePrompt,
		currentSelectedImage,
		maskImage,
	} );
};

export const aiSearchImages = async ( {
	search,
	perPage = 10,
	page = 1,
	initialImage = '',
	imageSize = 'medium',
	imageOrientation = 'portrait',
	aiPrompt = '',
} = {} ) => {
	return await fetch( 'ai-search-images', {
		search,
		perPage,
		page,
		imageSize,
		imageOrientation,
		initialImage,
		aiPrompt,
	} );
};

export const aiSearchedImageSave = async ( { selectedImage } ) => {
	return await fetch(
		'save-image',
		{
			selectedImage,
		},
		{ skipCreditsCheck: true }
	);
};

export const generateBlogStructure = async ( {
	siteContext,
	pageContext,
	pageTitle,
} = {} ) => {
	try {
		return await fetch( 'generate-blog-structure', {
			siteContext,
			pageContext,
			pageTitle,
		} );
	} catch ( e ) {
		console.error( e );
		return Array( 4 )
			.fill( null )
			.map( ( item, index ) => {
				return {
					title: `Category ${ index + 1 }`,
					description: '',
				};
			} );
	}
};
export const generateBlogStructureAndArticles = async ( {
	siteContext,
	pageContext,
	pageTitle,
} = {} ) => {
	try {
		return await fetch( 'generate-blog-structure-and-articles', {
			siteContext,
			pageContext,
			pageTitle,
		} );
	} catch ( e ) {
		console.error( e );
		return Array( 4 )
			.fill( null )
			.map( ( item, index ) => {
				return {
					title: `Category ${ index + 1 }`,
					description: '',
				};
			} );
	}
};
export const saveArticlesForCategory = async ( {
	categoryID,
	articles,
} = {} ) => {
	return await fetch( 'save-articles-for-category', {
		categoryID,
		articles,
	} );
};

export const getCategoryArticles = async (
	{ siteContext, pageContext, pageTitle, categoryTitle } = {
		skipCreditsCheck: true,
	}
) => {
	return await fetch( 'get-category-articles', {
		siteContext,
		pageContext,
		pageTitle,
		categoryTitle,
	} );
};
export const getCategoryProducts = async (
	{ siteContext, pageContext, pageTitle, categoryTitle, imageKeywords } = {
		skipCreditsCheck: true,
	}
) => {
	return await fetch(
		'get-category-products',
		{
			siteContext,
			pageContext,
			pageTitle,
			categoryTitle,
			imageKeywords,
		},
		{
			skipCreditsCheck: true,
			retries: 0,
		}
	);
};

export const saveProductsForCategory = async ( {
	categoryID,
	products,
} = {} ) => {
	return await fetch(
		'save-products-for-category',
		{
			categoryID,
			products,
		},
		{
			skipCreditsCheck: true,
			retries: 0,
		}
	);
};
export const saveProductsCategories = async ( { categories } = {} ) => {
	return await fetch( 'save-products-categories', {
		categories,
	} );
};
export const translateSiteStructure = async ( {
	siteContext,
	pageContext,
	pageTitle,
	pages = [],
} = {} ) => {
	return await fetch( 'translate-site-structure', {
		siteContext,
		pageContext,
		pageTitle,
		pages,
	} );
};

export const checkCategoriesExist = async (
	{ categories } = {
		skipCreditsCheck: true,
	}
) => {
	return await fetch( 'check-categories-exist', {
		categories,
	} );
};
export const generateShopStructure = async ( {
	siteContext,
	pageContext,
	pageTitle,
} = {} ) => {
	try {
		return await fetch( 'generate-shop-structure', {
			siteContext,
			pageContext,
			pageTitle,
		} );
	} catch ( e ) {
		console.error( e );
		return Array( 4 )
			.fill( null )
			.map( ( item, index ) => {
				return {
					title: `Category ${ index + 1 }`,
					description: '',
					keywords: '',
				};
			} );
	}
};

export const checkShopCategoriesExist = async (
	{ categories } = {
		skipCreditsCheck: true,
	}
) => {
	return await fetch( 'check-shop-categories-exist', {
		categories,
	} );
};
export const checkPagesExist = async (
	{ pages } = {
		skipCreditsCheck: true,
	}
) => {
	return await fetch( 'check-pages-exist', {
		pages,
	} );
};
