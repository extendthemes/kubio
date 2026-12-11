import { initAdminStore } from '@kubio/admin-panel';
import { getBlocksByName, getNamesOfBlocks } from '@kubio/block-library';
import { composeBlockWithStyle } from '@kubio/core';
import { isFreeVersion } from '@kubio/pro';
import {
	defaultAssetURL,
	ensureBlockStyleRefs,
	refreshBlockStyleRefs,
	kubioCloneDeep,
	removeUnregisteredBlocksFromTemplate,
} from '@kubio/utils';
import { __, sprintf } from '@wordpress/i18n';
import _, { isString } from 'lodash';
import {
	defineLazyContent,
	registerBlockPreset,
	registerPattern,
	registerPatternCategory,
	registerVariation,
	signalVariationsRegistrationsReady,
	registerPatternTag,
} from './pattern-registry';
import { applyFilters } from '@wordpress/hooks';
import {
	getBlockVariations,
	unregisterBlockVariation,
} from '@wordpress/blocks';

const NamesOfBlocks = getNamesOfBlocks();

const blocksByName = getBlocksByName();

const inheritedBlocksNamesByParentName = ( () => {
	const result = {};
	_.each( blocksByName, ( block, blockName ) => {
		const inheritBlock = _.get( block, 'settings.inheritBlock' );
		if ( inheritBlock ) {
			if ( ! Array.isArray( result[ inheritBlock ] ) ) {
				result[ inheritBlock ] = [];
			}
			result[ inheritBlock ].push( blockName );
		}
	} );
	return result;
} )();

const blockOriginalTitle = ( blockName ) => {
	return _.get( blocksByName, blockName + '.settings.title', '' );
};

const blockTitle = ( blockName ) => {
	return blockOriginalTitle( blockName );
};

const blockDescription = ( blockName ) => {
	return blockOriginalTitle( blockName ) + '(from default preset)';
};
const kubioDefaultPresetByBlockName = {};
top.kubioDefaultPresetByBlockName = kubioDefaultPresetByBlockName;
const withGroupRegister = ( item, group ) => {
	return ( preset ) => {
		const { value } = preset;

		registerVariation(
			group,
			refreshBlockStyleRefs( {
				name: group,
				isDefault: true,
				title: blockTitle( group ),
				description: blockDescription( group ),
				attributes: {},
				innerBlocks: [ value ],
			} )
		);

		const [ , itemAttributes, itemInnerBlocks ] = value;
		kubioDefaultPresetByBlockName[ item ] = value;
		registerVariation(
			item,
			refreshBlockStyleRefs( {
				name: item,
				isDefault: true,
				title: blockTitle( item ),
				description: blockDescription( item ),
				attributes: itemAttributes,
				innerBlocks: itemInnerBlocks,
			} )
		);
	};
};

const blocksWithGroup = {
	[ NamesOfBlocks.BUTTON ]: withGroupRegister(
		NamesOfBlocks.BUTTON,
		NamesOfBlocks.BUTTON_GROUP
	),
	[ NamesOfBlocks.LINK ]: withGroupRegister(
		NamesOfBlocks.LINK,
		NamesOfBlocks.LINK_GROUP
	),
};

const blocksWithDefaultVariation = [
	NamesOfBlocks.SECTION,
	NamesOfBlocks.HERO,
	NamesOfBlocks.NAVIGATION,
];

const registerBlockVariationFromPreset = (
	blockName,
	presetValue,
	isDefault = true
) => {
	kubioDefaultPresetByBlockName[ blockName ] = presetValue;

	const variations = getBlockVariations( blockName );
	if ( isDefault && variations ) {
		const defaultVariation = variations.find(
			( variation ) => variation.isDefault
		);
		if ( defaultVariation ) {
			unregisterBlockVariation( blockName, defaultVariation.name );
		}
	}

	registerVariation(
		blockName,
		refreshBlockStyleRefs( {
			name: blockName,
			isDefault,
			title: blockTitle( blockName ),
			description: blockTitle( blockName ),
			attributes: presetValue[ 1 ],
			innerBlocks: presetValue[ 2 ],
		} )
	);
};

const deferedRegisterVariation = ( ...args ) => {
	setTimeout(
		( preset, blockName ) => {
			const { value } = preset;
			if ( _.has( blocksWithGroup, blockName ) ) {
				return blocksWithGroup[ blockName ]( preset );
			}
			registerBlockVariationFromPreset( blockName, value );

			//if we have blocks that inherits other blocks and we want the default style for them. We could add inheritBlock
			//in index.js for them to inherit the same style as the parent block
			if ( inheritedBlocksNamesByParentName[ blockName ] ) {
				const inheritedBlockNames =
					inheritedBlocksNamesByParentName[ blockName ];
				inheritedBlockNames.forEach( ( name ) => {
					registerBlockVariationFromPreset( name, value );
				} );
			}
		},
		1,
		...args
	);
};

function registerDefaultVariations( blockName ) {
	const block = _.get( blocksByName, blockName, {} );
	const { template } = block;
	if ( ! template ) {
		return;
	}

	//some template inner blocks use function to generate content. For example on hero the button group uses a function
	//to get the defaultVariation and update it slightly.
	runInnerChildrenTemplateFunctions( template[ 0 ] );
	registerVariation(
		blockName,
		refreshBlockStyleRefs( {
			name: blockName,
			isDefault: true,
			title: blockTitle( blockName ),
			description: blockTitle( blockName ),
			attributes: {},
			innerBlocks: template,
		} )
	);
}

const addBlankPattern = ( patterns, patternCategories ) => {
	//let the section without content so the layout with the two options will show up asking if you want empty columns or
	//predefined content
	const blankSection = composeBlockWithStyle( NamesOfBlocks.SECTION, {}, [] );

	const blankCategoryValue = 'kubio-content/blank';
	const fromColibri = true;
	const blankCategory = {
		// translators: a category of section patterns: empty, blank sections to start from, as in a blank page
		label: __( 'Blank', 'kubio' ),
		name: blankCategoryValue,
	};
	const blankPattern = {
		name: `${ blankCategoryValue }/blank-section/9999`,
		slug: 'blank-section',
		index: 99999,
		title: __( 'Blank section', 'kubio' ),
		categories: [ blankCategoryValue ],
		description: __( 'Blank section', 'kubio' ),
		screenshot: defaultAssetURL( 'blank-section.svg' ),
		fromColibri,
		fromFirebase: true,
		isProOnFree: false,
		isGutentagPattern: true,
		content: blankSection,
		internalTags: [],
		publicTags: [],
	};
	patterns.push( blankPattern );
	patternCategories.push( blankCategory );
};

const initCustomSections = ( patternCategories ) => {
	const customCategoryValue = 'kubio-content/custom';
	const customCategory = {
		label: __( 'Custom sections', 'kubio' ),
		name: customCategoryValue,
	};
	patternCategories.unshift( customCategory );

	return patternCategories;
};

function runInnerChildrenTemplateFunctions( template ) {
	const innerChildren = _.get( template, '2', [] );
	innerChildren.forEach( ( innerChild, index ) => {
		if ( typeof innerChild === 'function' ) {
			_.set( innerChildren, index, innerChild() );
		} else {
			runInnerChildrenTemplateFunctions( innerChild );
		}
	} );
}

const registerBlockDefaultVariationForCloud = ( cloudDefaults ) => {
	if ( ! cloudDefaults ) {
		return;
	}

	cloudDefaults = kubioCloneDeep( cloudDefaults );
	cloudDefaults.forEach( ( item ) => {
		item.value = JSON.parse( item.value );
	} );
	const defaultsByType = {};
	cloudDefaults.forEach( ( preset ) => {
		defaultsByType[ preset.component ] = preset;
	} );

	_.each( defaultsByType, deferedRegisterVariation );
};

const isProFromCloud = ( template ) => {
	return isFreeVersion() && template.isPro;
};

const getPublicTags = ( template ) => {
	return template?.publicTags || [];
};
//This is temporary until we get data from cloud and set tags for all of them
const getInternalTags = ( template ) => {
	// return internalTags;

	return template?.internalTags || [];
};
const showShopContent = window.kubioUtilsData.showShopContent;
const wooCategoriesSlugs = [
	'kubio-content/woocommerce',
	'kubio-content/products',
];

const previewedAllowedCategoriesSlug = [
	'kubio-content/hero-accent',
	'kubio-content/about',
	'kubio-content/features',
	'kubio-content/content',
	'kubio-content/cta',
	'kubio-content/blog',
	'kubio-content/counters',
	'kubio-content/portfolio',
	'kubio-content/photo-gallery',
	'kubio-content/testimonials',
	'kubio-content/clients',
	'kubio-content/team',
	'kubio-content/contact',
	'kubio-content/f.a.q.',
	'kubio-content/pricing',
	'kubio-header/inner-headers',
	'kubio-header/headers',
	'kubio-footer/footers',
];

const generatePlaceholderContent = ( template, templateCategory ) => {
	const placeHolderAttrs = {
		isPlaceholder: true,
		placeholderId: template.id,
		// the card the placeholder shows ( section-placeholder ): the section's screenshot
		screenshot: template.screenshot,
		category: templateCategory,
		name: sprintf(
			// translators: %s is the section or category name.
			__( 'PRO %s preview', 'kubio' ),
			( template.category || __( 'section', 'kubio' ) ).toLowerCase()
		),
	};

	let content = [
		NamesOfBlocks.SECTION,
		{
			attrs: placeHolderAttrs,
		},
		[],
	];

	const isHeader = template.component === NamesOfBlocks.HEADER;
	const isFooter = template.component === NamesOfBlocks.FOOTER;

	if ( isHeader ) {
		content = [
			NamesOfBlocks.HEADER,
			{},
			[
				[
					NamesOfBlocks.HERO,
					{
						attrs: {
							isPlaceholder: true,
							placeholderId: template.id,
							screenshot: template.screenshot,
							category: templateCategory,
							name: __( 'PRO Header preview', 'kubio' ),
						},
					},
					[],
				],
			],
		];
	}

	if ( isFooter ) {
		content = [
			NamesOfBlocks.FOOTER,
			{},
			[
				[
					NamesOfBlocks.SECTION,
					{
						attrs: {
							isPlaceholder: true,
							placeholderId: template.id,
							screenshot: template.screenshot,
							category: templateCategory,
							name: __( 'PRO Footer preview', 'kubio' ),
						},
					},
					[],
				],
			],
		];
	}

	return content;
};

const initFirebaseData = () => {
	initAdminStore( async ( props, remoteCategories = [], tags = [] ) => {
		const { sections, headers, footers, presets, cloudDefaults } = props;

		registerBlockDefaultVariationForCloud( cloudDefaults );

		//some defaults depend on the other defaultVariations defined above.
		setTimeout( () => {
			blocksWithDefaultVariation.forEach( registerDefaultVariations );
			signalVariationsRegistrationsReady();
		}, 200 );

		const templates = []
			.concat( sections, headers, footers )
			.filter( ( template ) => {
				const categorySlug = template.categorySlug;
				if (
					! showShopContent &&
					wooCategoriesSlugs.includes( categorySlug )
				) {
					return false;
				}

				return true;
			} );

		const categorySlugsUsedInSections = {};
		const remoteCategoriesByValue = _.keyBy( remoteCategories, 'slug' );
		const tagsUsedInSections = [];
		const patterns = templates.map( ( template ) => {
			const templateCategory = template.categorySlug;

			categorySlugsUsedInSections[ templateCategory ] = true;

			const isPRO = template?.isPro;

			const isProOnFree = isProFromCloud( template );

			const extraData = {};
			if ( template?.context ) {
				extraData.context = template.context;
			}
			if ( template?.filters ) {
				extraData.filters = template.filters;
			}

			let collections = _.get( template, 'collections', [] );
			collections = _.difference( collections, [ 'default' ] );

			const publicTags = getPublicTags( template );
			publicTags.forEach( ( tag ) => {
				if ( ! tagsUsedInSections.includes( tag ) ) {
					tagsUsedInSections.push( tag );
				}
			} );

			let pattern = {
				name: `${ templateCategory }/${ template.slug }/${ template.id }`,
				title: template.name,
				categories: [ templateCategory ],
				slug: template.slug,
				collections,
				index: template?.index,
				description: 'Placeholder',
				screenshot: template.screenshot,
				fromFirebase: true,
				isProPattern: isPRO,
				isProOnFree,
				isGutentagPattern: true,
				publicTags,
				internalTags: getInternalTags( template ),
				cloudPresetId: template?.id,
				categoryCloudId: template?.categoryId,
				fromColibri: true,
				pairCloudPresetId: template.snippetPairId,
				...extraData,
			};
			pattern = applyFilters(
				'kubio.firebasePatterns.beforeRegisterPattern',
				pattern
			);

			// the content is parsed only when it is used ( preview / insert ), not for all the patterns on load
			const resolveContent = () => {
				let content = null;

				if ( isProOnFree ) {
					// allow placeholder insertion for previewed categories
					if (
						previewedAllowedCategoriesSlug.includes(
							templateCategory
						)
					) {
						content = generatePlaceholderContent(
							template,
							templateCategory
						);
					}
				} else {
					content = _.isString( template.value )
						? JSON.parse( template.value )
						: template.value;

					content = removeUnregisteredBlocksFromTemplate( content );
				}

				// some cloud / theme snippets have Kubio blocks without a styleRef or a hash
				content = ensureBlockStyleRefs( content );

				return applyFilters(
					'kubio.firebasePatterns.patternContent',
					content,
					pattern
				);
			};

			return defineLazyContent( pattern, resolveContent );
		} );

		let patternCategories = [];

		remoteCategories.forEach( ( category ) => {
			const categorySlug = category.slug;
			const categoryLabel = category.label;

			//if a category does not have any sections registered skip it.
			if ( ! categorySlugsUsedInSections[ categorySlug ] ) {
				return;
			}
			let extraParams = {};
			const remoteCategory = remoteCategoriesByValue[ categorySlug ];
			if ( remoteCategory ) {
				extraParams = {
					cloudId: remoteCategory?.id,
				};
			}
			patternCategories.push( {
				label: categoryLabel,
				name: categorySlug,
				...extraParams,
			} );
		} );

		patternCategories = initCustomSections( patternCategories );

		addBlankPattern( patterns, patternCategories );

		registerPatternCategory( patternCategories );

		registerPattern( patterns );

		const presetsFormatted = presets.map( ( preset ) => {
			const content = isString( preset.value )
				? JSON.parse( preset.value )
				: preset.value;

			let updatedPreset = {
				...preset,
				name: `${ preset.component }/${ preset.id }`,
				content,
				title: preset.name,
				cloudPresetId: preset.id,
			};
			updatedPreset = applyFilters(
				'kubio.firebasePatterns.beforeRegisterPreset',
				updatedPreset
			);
			return updatedPreset;
		} );
		/**
		 * We register presets for blocks like button, tab etc... so we can let user select preset for each block.
		 * This is a cloud only feature.
		 */
		registerBlockPreset( presetsFormatted );

		//For public tags only register tags that are used by the sections
		const filteredPublicTags = tags.filter( ( tag ) => {
			if ( ! tag.is_public ) {
				return false;
			}
			return tagsUsedInSections.includes( tag.slug );
		} );
		registerPatternTag( filteredPublicTags );
		signalVariationsRegistrationsReady();
	} );
};

export { initFirebaseData, registerBlockVariationFromPreset };
