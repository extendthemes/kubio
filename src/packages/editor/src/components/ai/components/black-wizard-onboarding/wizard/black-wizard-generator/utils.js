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
	getAiOnboardingAllCachedImages,
	initializeAiOnboardingCachedImagesByAnchor,
	onAddCategoriesMetaToPageStructure,
} from '@kubio/ai';

import {
	sleep,
	kubioCloneDeep,
	getBackendData,
	getColorPalettesAreEqual,
	transformBlockToTemplate,
	transformTemplateToBlock,
	findBlockByName,
	getCanInstallContactForm,
} from '@kubio/utils';

import { __ } from '@wordpress/i18n';
import {
	businessNamePlaceholder,
	getShouldReplacePlaceholderTextOnInsert,
} from '../utils';
import { typographyPresets } from '../components/typography/config';

import { INNER_HERO_ANCHOR } from '@kubio/constants';
import {
	getInnerHeaderBlocks,
	setInnerHeader,
} from '../../../../../ai/hooks/set-inner-header';

const importDesignIndex = getBackendData( 'importDesignIndex' );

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
	const images = getAiOnboardingAllCachedImages();

	// if ( missingItems ) {
	// 	return;
	// }
	//clear the images in case of regeneration
	initializeAiOnboardingCachedImagesByAnchor( [] );
	//call this request to mark the end of generation even if it's empty. The server will not store it if the content is empty
	updateDefaultHomepageSectionsUsedImages( {
		siteContext,
		theme,
		importDesignIndex,
		content: JSON.stringify( content ),
		content: JSON.stringify( images ),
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
	if ( _.isEmpty( images ) || ! Array.isArray( images ) ) {
		return false;
	}

	initializeAiOnboardingCachedImagesByAnchor( images );
	return true;
};

const getPregeneratedStructure = ( anchor ) => {
	const importDesignAiStructure = getBackendData( 'importDesignAiStructure' );

	return importDesignAiStructure?.[ anchor ];
};

const onReplacePlaceholderTextsFromAi =
	( initialBusinessName ) => ( items ) => {
		if ( ! Array.isArray( items ) ) {
			return items;
		}
		items.forEach( ( item ) => {
			const businessName = initialBusinessName;
			//replace placeholder Site title with actual site title
			if (
				item?.content?.includes?.( businessNamePlaceholder ) &&
				businessName &&
				getShouldReplacePlaceholderTextOnInsert()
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
		categories,
		websiteType,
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
		categories,
		websiteType,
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
	let selectedColorSchemeConfig = {
		label: 'Theme defaults',
		value: activePaletteColors.map( ( item ) => {
			return `rgb(${ item.color.join( ',' ) })`;
		} ),
	};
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
	categories,
	websiteType,
} ) => {
	sectionBlocks.forEach( ( block ) => {
		const anchor = _.get( block, 'attributes.anchor' );
		let summary = _.get( summariesByAnchor, `${ anchor }.summary`, '' );

		if ( getShouldReplacePlaceholderTextOnInsert() ) {
			summary = summary.replace(
				businessNamePlaceholder,
				initialBusinessName
			);
		}
		const category = _.get( summariesByAnchor, `${ anchor }.category`, '' );
		_.set( block, 'attributes.kubioAI.meta.category', category );
		_.set( block, 'attributes.kubioAI.meta.summary', summary );
	} );
	const pagesStructure = sectionBlocks.map( ( block ) => {
		return {
			category: _.get( block, 'attributes.kubioAI.meta.category' ),
			template: transformBlockToTemplate( block ),
		};
	} );

	//add meta for blog/shop
	const { pageStructure: updatedPageStructure, unusedCategories } =
		onAddCategoriesMetaToPageStructure( {
			pageStructure: pagesStructure,
			categories,
			websiteType,
		} );
	const updatedBlocks = updatedPageStructure.map( ( structureItem ) => {
		return transformTemplateToBlock( structureItem.template );
	} );
	return updatedBlocks;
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
		if ( category.includes( 'hero' ) ) {
			return 'hero';
		}
		if ( category.includes( 'number' ) ) {
			return 'counters';
		}
	}
	return category;
};
const onGenerateInnerHeader = async ( {
	siteContext,
	pageContext,
	pageTitle,
	currentTheme,
} = {} ) => {
	const pregeneratedStructure = getPregeneratedStructure( INNER_HERO_ANCHOR );
	if ( ! pregeneratedStructure ) {
		return;
	}
	const innerHeaderBlocks = await getInnerHeaderBlocks();
	_.set( innerHeaderBlocks, '1.attributes.anchor', INNER_HERO_ANCHOR );

	const isGuest = true;
	const sectionParams = {
		anchor: INNER_HERO_ANCHOR,
		theme: currentTheme,
		importDesignIndex,
	};

	//the kubio header and attributes are not needed we pass it like this because of setInnerHeader wants this structure
	const innerHeaderDummyTemplate = [
		'kubio/header',
		{},
		innerHeaderBlocks.map( transformBlockToTemplate ),
	];
	const shouldUpdateAnchorAndName = false;
	setInnerHeader(
		innerHeaderDummyTemplate,
		pageTitle,
		siteContext,
		pageContext,
		isGuest,
		sectionParams,
		pregeneratedStructure,
		shouldUpdateAnchorAndName
	);
};
const getOnboardingOwnerDocument = () => {
	const iframe = document.querySelector( '.kubio-iframe' );
	return iframe?.contentDocument;
};
const generatingClass = 'kubio-black-wizard-onboarding-generating';
const addOnboardingGeneratingClass = () => {
	const ownerDocument = getOnboardingOwnerDocument();
	ownerDocument.body.classList.add( generatingClass );
};

const removeOnboardingGeneratingClass = () => {
	const ownerDocument = getOnboardingOwnerDocument();
	ownerDocument.body.classList.remove( generatingClass );
};

const onAddContactFormShortcodeToPregeneratedContent = ( blocks ) => {
	const contactBlocks = findBlockByName( blocks, 'kubio/contact' );
	if ( ! contactBlocks ) {
		return;
	}
	_.unset( contactBlocks, 'attributes.formId' );
	_.unset( contactBlocks, 'attributes.shortcode' );
	//if the user says he does not want the contact form we don't auto install it
	if ( getCanInstallContactForm() ) {
		_.set(
			contactBlocks,
			'attributes.kubio.props.autoSelectFormAtMount',
			true
		);
	}
};
export {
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
	onAddContactFormShortcodeToPregeneratedContent,
};
