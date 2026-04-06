import { Log } from '@kubio/log';
import { addQueryArgs } from '@wordpress/url';
import _, { first, get, isEmpty, isString, noop, set } from 'lodash';
import { searchImages, searchVideo } from './api';
import extendedTransforms from './extended-transforms';
import {
	getFromGenerationSession,
	setInGenerationSession,
} from './generation-session';
import { charactersCount, wordsCount } from './utils';
import { getIsValidUrl, getIsBlackWizardOnboarding } from '@kubio/utils';
import {
	getAiOnboardingCachedImageUrl,
	setAiOnboardingCachedImage,
} from './onboarding-used-images-in-generation';

export const maybeAddBackgroundImagesOrVideo = ( {
	attributes,
	path,
	addColumnElement,
	descendant,
	newColumn = noop,
} = {} ) => {
	const attributePathBase = [
		'kubio',
		'style',
		'descendants',
		descendant,
		'background',
	];
	const backgroundType = get( attributes, [ ...attributePathBase, 'type' ] );

	if ( [ 'image', 'slideshow', 'video' ].includes( backgroundType ) ) {
		newColumn();
	}

	if ( backgroundType === 'image' ) {
		const urlPath = [ ...attributePathBase, 'image', '0', 'source', 'url' ];
		const originalUrl = _.get( attributes, urlPath );
		addColumnElement( {
			name: 'backgroundImage',
			path,
			attributePath: urlPath,
			originalUrl,
		} );
	}

	if ( backgroundType === 'slideshow' ) {
		const slidesNo = get(
			attributes,
			[ ...attributePathBase, 'slideshow', 'slides' ],
			Array.from( { length: 3 } ) // 3 is the default slideshow numbers and it's possible to not be available in the template
		).length;

		for ( let i = 0; i < slidesNo; i++ ) {
			addColumnElement( {
				name: 'backgroundSlideshow',
				path,
				attributePath: [
					...attributePathBase,
					'slideshow',
					'slides',
					i,
					'url',
				],
			} );
		}
	}

	if ( backgroundType === 'video' ) {
		addColumnElement( {
			name: 'backgroundVideo',
			path,
			attributePath: [ ...attributePathBase, 'video' ],
		} );
	}
};

const transforms = [
	{
		blocks: [
			'kubio/section',
			'kubio/hero',
			'kubio/navigation',
			'kubio/navigation-section',
			'kubio/navigation-top-bar',
		],
		transform: ( {
			block: [ , attributes ],
			path,
			newColumn,
			addColumnElement,
		} ) => {
			// add background image as an image element in a new column
			maybeAddBackgroundImagesOrVideo( {
				attributes,
				path,
				addColumnElement,
				newColumn,
				descendant: 'outer',
			} );
		},
	},
	{
		blocks: [ 'kubio/row' ],
		transform: ( {
			block: [ , attributes, innerBlocks ],
			context,
			path,
			addColumnElement,
			newColumn,
		} ) => {
			context.section_header = get(
				attributes,
				'kubio.props.meta.isHeader',
				false
			);

			if ( path.length === 2 ) {
				context.list_items =
					get( attributes, 'kubio.props.layout.equalWidth' ) &&
					innerBlocks.length > 1;
			}

			// add background image as an image element in a new column
			maybeAddBackgroundImagesOrVideo( {
				attributes,
				path,
				addColumnElement,
				newColumn,
				descendant: 'container',
			} );

			if ( context.section_header ) {
				newColumn();
			}
		},
	},

	{
		blocks: [
			'kubio/column',
			// the following items will be treated as columns, even though they are not to encapsulate texts
			'kubio/pricing-table-item',
			'kubio/slider-item',
			'kubio/carousel-item',

			'kubio/navigation-top-bar',
			'kubio/navigation-items',
			'kubio/navigation-sticky-items',

			// flipbox
			'kubio/flipbox',
			'kubio/flipboxcontent',
			'kubio/flipboxhover',
		],
		transform: ( {
			block: [ name, attributes ],
			path,
			newColumn,
			addColumnElement,
			context,
		} ) => {
			let descendant = 'inner';
			switch ( name ) {
				case 'kubio/column':
					const requiredLength = context.isTemplatePart ? 5 : 4;
					if (
						path.length === requiredLength &&
						! context.section_header // there should be only one column for section header so the context will be preserved
					) {
						newColumn( {
							short_desc: get(
								attributes,
								[ 'kubioAI', 'desc' ],
								null
							),
						} );
					}
					break;
				case 'kubio/pricing-table-item':
				case 'kubio/slider-item':
				case 'kubio/carousel-item':
					newColumn( {
						is_pricing: name === 'kubio/pricing-table-item',
						is_slider:
							name === 'kubio/slider-item' ||
							name === 'kubio/carousel-item',
						list_items: true,
					} );
					break;

				// just because this block is special 😢
				case 'kubio/flipbox':
					newColumn( {
						flipbox: true,
					} );
					maybeAddBackgroundImagesOrVideo( {
						attributes,
						path,
						addColumnElement,
						descendant: 'container',
					} );

					maybeAddBackgroundImagesOrVideo( {
						attributes,
						path,
						addColumnElement,
						descendant: 'normal',
					} );

					maybeAddBackgroundImagesOrVideo( {
						attributes,
						path,
						addColumnElement,
						descendant: 'hover',
					} );
					return;

				case 'kubio/flipboxcontent':
				case 'kubio/flipboxhover':
					descendant = 'container';
					break;
				// other blocks treat them as columns
				default:
					newColumn();
					break;
			}

			// add background image as an image element in the current column
			// to achieve this the newColumn callback was skipped
			maybeAddBackgroundImagesOrVideo( {
				attributes,
				path,
				addColumnElement,
				descendant,
			} );
		},
	},

	{
		blocks: [ 'kubio/heading', 'kubio/text' ],
		transform: ( {
			block: [ name, attributes ],
			path,
			addColumnElement,
			includeContent,
		} ) => {
			const content = {
				name: name === 'kubio/heading' ? 'heading' : 'paragraph',
				path,
				attributePath: [ 'content' ],
				words: wordsCount( attributes, 'content' ),
				chars: charactersCount( attributes, 'content' ),
			};

			if ( name === 'kubio/heading' ) {
				content.level = get( attributes, 'kubio.props.level', 2 );
			}

			if ( includeContent === true ) {
				content.text = attributes.content || '';
			}

			addColumnElement( content );
		},
	},

	{
		blocks: [ 'kubio/button', 'kubio/link' ],
		transform: ( {
			block: [ , attributes ],
			path,
			addColumnElement,
			includeContent,
		} ) => {
			const content = {
				name: 'button',
				path,
				attributePath: [ 'text' ],
			};

			if ( includeContent === true ) {
				content.text = attributes.content || '';
			}
			addColumnElement( content );
		},
	},

	{
		blocks: [ 'kubio/multipleimagespicture', 'kubio/image' ],
		transform: ( { path, addColumnElement, block: [ , attributes ] } ) => {
			const originalUrl = attributes?.url;
			addColumnElement( {
				name: 'image',
				path,
				attributePath: [ 'url' ],
				originalUrl,
			} );
		},
	},

	{
		blocks: [ 'kubio/tabitem', 'kubio/accordionitem' ],
		walkChildren: false, // the tab children are handled separately
		transform: ( {
			block: [ , attributes, innerBlocks ],
			path,
			addColumnElement,
			context,
			includeContent,
		} ) => {
			addColumnElement( {
				name: 'question',
				path,
				attributePath: [ 'title' ],
				words: wordsCount( attributes, 'title' ),
				chars: charactersCount( attributes, 'title' ),
			} );

			let answer = innerBlocks[ 0 ];

			if ( answer ) {
				const tempContainer = [];
				const tempAdd = ( tempContent ) =>
					tempContainer.push( tempContent );

				getBlockTransform( answer[ 0 ] )?.transform( {
					block: answer,
					path: [ ...path, 2, 0 ],
					context,
					addColumnElement: tempAdd,
					includeContent,
				} );

				answer = tempContainer[ 0 ];

				if ( ! isEmpty( answer ) ) {
					addColumnElement( {
						...tempContainer[ 0 ],
						name: 'answer',
					} );
				}
			}
		},
	},

	{
		blocks: [ 'kubio/counter' ],
		transform: ( { block: [ , attributes ], path, addColumnElement } ) => {
			addColumnElement( {
				name: 'counter',
				path,
				attributePath: [],
				words: wordsCount( attributes, 'title' ),
				chars: charactersCount( attributes, 'title' ),
			} );
		},
	},
	{
		blocks: [ 'kubio/iconlistitem' ],
		transform: ( { block: [ , attributes ], path, addColumnElement } ) => {
			const words = wordsCount( attributes, 'text' );
			if ( ! words ) {
				return;
			}

			addColumnElement( {
				name: 'list-item',
				path,
				attributePath: [ 'text' ],
				words,
			} );
		},
	},
	{
		blocks: [ 'kubio/video' ],
		transform: ( { path, addColumnElement } ) => {
			addColumnElement( {
				name: 'video',
				path,
				attributePath: [ 'internalUrl' ],
			} );
		},
	},
	{
		blocks: [ 'kubio/query' ],
		transform: ( { block: [ , attributes ], path, addColumnElement } ) => {
			addColumnElement( {
				name: 'query',
				path,
				attributes,
				attributePath: [],
			} );
		},
	},
	{
		blocks: [ 'woocommerce/product-collection' ],
		transform: ( { block: [ , attributes ], path, addColumnElement } ) => {
			addColumnElement( {
				name: 'woocommerce/product-collection',
				path,
				attributes,
				attributePath: [],
			} );
		},
	},

	{
		blocks: [ 'woocommerce/featured-category' ],
		transform: ( { block: [ , attributes ], path, addColumnElement } ) => {
			addColumnElement( {
				name: 'woocommerce/featured-category',
				path,
				attributes,
				attributePath: [],
			} );
		},
	},
];
let imageSetterPromiseLock = null;
const setters = [
	{
		elements: [ 'image', 'backgroundImage', 'backgroundSlideshow' ],
		setter: async (
			sectionTemplate,
			elementContent,
			structureElement,
			{ siteContext, pageContext, sectionCategory } = {}
		) => {
			const kubioAICategory = get(
				sectionTemplate,
				[ 1, 'kubioAI', 'meta', 'category' ],
				null
			);
			const structureElementCategory =
				structureElement?.columnContext?.sectionCategory;
			const sectionAnchor = _.get( sectionTemplate, [ 1, 'anchor' ] );
			// don't replace images for clients or images marked with skip
			if ( kubioAICategory === 'clients' ) {
				return;
			}
			const imagePath = [
				...structureElement.path,
				1,
				...structureElement.attributePath,
			];

			elementContent = isString( elementContent )
				? elementContent
						.toLowerCase()
						.replace( /\W+/g, ' ' )
						.replace( /\s+/g, ' ' )
				: null;

			if ( ! elementContent ) {
				return;
			}

			elementContent = first(
				elementContent
					.split( ',' )
					.map( ( item ) => item.trim().toLowerCase() )
			);

			const initialImage = get( sectionTemplate, imagePath, '' );

			const propsPathBase = [ ...structureElement.path, 1, 'kubioAI' ];

			if ( structureElement.name === 'backgroundSlideshow' ) {
				const slideshows = get(
					sectionTemplate,
					[ ...propsPathBase, 'slideshowTerms' ],
					[]
				);

				set(
					sectionTemplate,
					[ ...propsPathBase, 'slideshowTerms' ],
					[ ...slideshows, elementContent ]
				);
			} else {
				set(
					sectionTemplate,
					[ ...propsPathBase, 'imageTerms' ],
					elementContent
				);
			}

			const onUpdateImageUrl = ( newUrl ) => {
				set( sectionTemplate, imagePath, newUrl );
				const imageIdPath = [ ...imagePath ];
				if ( imageIdPath?.length > 0 ) {
					imageIdPath[ imageIdPath.length - 1 ] = 'id';
					_.unset( sectionTemplate, imageIdPath );
				}
			};

			let tries = 5;
			let aiOnboardingImageUrl;
			if ( top.isInitialBlackWizardOnboardingGenerating ) {
				aiOnboardingImageUrl = await getAiOnboardingCachedImageUrl( {
					anchor: sectionAnchor,
					blockPath: structureElement.path,
					attributePath: structureElement.attributePath,
				} );
			}

			if ( aiOnboardingImageUrl ) {
				onUpdateImageUrl( aiOnboardingImageUrl );
				return;
			}
			//This is to not care about race conditions. You can have multiple images here at the same time.
			//The lock is not by search query because the queries are pretty similar when generating a page and you'll have the same
			//race condition. So this is a lock to only search one image at a time.
			//try a few times to not get stuck forever
			while ( imageSetterPromiseLock && tries > 0 ) {
				await imageSetterPromiseLock;
				tries--;
			}
			let imageSetterPromiseLockResolve = null;
			imageSetterPromiseLock = new Promise( ( resolve ) => {
				imageSetterPromiseLockResolve = resolve;
			} );
			try {
				// cache queries
				const previousQueries = getFromGenerationSession(
					'previousQueries',
					new Map()
				);

				let response = null;
				if ( previousQueries.has( elementContent ) ) {
					response = previousQueries.get( elementContent );
					Log.info(
						`Using cached image searches for "${ elementContent }"`
					);
				} else {
					response = await searchImages( {
						search: elementContent,
						initialImage,
						mediaAttrs: [ 'id' ],
						perPage: 30,
						crop: structureElement?.columnContext?.list_items,
					} );

					previousQueries.set( elementContent, response );
					setInGenerationSession(
						'previousQueries',
						previousQueries
					);
				}

				const usedImages = getFromGenerationSession( 'images', [] );

				let items = ( response?.items || [] ).filter(
					( item ) => ! usedImages.includes( item.id )
				);

				if ( ! items.length ) {
					items = response.items || [];
				}

				//for diversity
				const firstElements = items?.slice( 0, 3 ) || [];
				const item = _.sample( firstElements );
				//const item = first( items );

				if ( item ) {
					setInGenerationSession( 'images', [
						...usedImages,
						item.id,
					] );
					const newUrl = item.url;
					if ( top.isInitialBlackWizardOnboardingGenerating ) {
						setAiOnboardingCachedImage( {
							anchor: sectionAnchor,
							blockPath: structureElement.path,
							attributePath: structureElement.attributePath,
							sectionCategory: structureElementCategory,
							url: newUrl,
						} );
					}
					onUpdateImageUrl( newUrl );
				}
			} catch ( e ) {
				Log.error( 'Template element image setter', e );
			} finally {
				imageSetterPromiseLockResolve();
				imageSetterPromiseLock = null;
			}
		},
	},
	{
		elements: [ 'counter' ],
		setter: async ( sectionTemplate, elementContent, structureElement ) => {
			const { title = null, maxValue = null } = elementContent || {};

			if ( title ) {
				set(
					sectionTemplate,
					[ ...structureElement.path, 1, 'title' ],
					title
				);
			}

			if ( maxValue ) {
				set(
					sectionTemplate,
					[ ...structureElement.path, 1, 'amount' ],
					maxValue
				);
				set(
					sectionTemplate,
					[ ...structureElement.path, 1, 'final' ],
					maxValue
				);
			}
		},
	},

	{
		elements: [ 'video', 'backgroundVideo' ],
		setter: async ( sectionTemplate, elementContent, structureElement ) => {
			try {
				const response = await searchVideo( {
					search: elementContent,
					perPage: 1,
				} );

				const { video: videoURL = null, poster: posterURL = null } =
					response?.items?.[ 0 ] || {};

				if ( videoURL ) {
					let videoAttributePath = null;

					if ( structureElement.name === 'video' ) {
						videoAttributePath = [ 'internalUrl' ];

						set(
							sectionTemplate,
							[ ...structureElement.path, 1, 'videoCategory' ],
							'internal'
						);

						set(
							sectionTemplate,
							[
								...structureElement.path,
								1,
								...videoAttributePath,
							],
							addQueryArgs( videoURL, {
								_k_ext_fields: '.mp4',
							} )
						);
					}

					if ( structureElement.name === 'backgroundVideo' ) {
						videoAttributePath = [
							...structureElement.attributePath,
							'internal',
						];

						set(
							sectionTemplate,
							[
								...structureElement.path,
								1,
								,
								...structureElement.attributePath,
								'type',
							],
							'internal'
						);

						set(
							sectionTemplate,
							[
								...structureElement.path,
								1,
								...videoAttributePath,
							],
							{
								// because WP sucks we need to fake an extension
								url: addQueryArgs( videoURL, {
									_k_ext_fields: '.mp4',
								} ),
							}
						);
					}
				}

				if ( posterURL ) {
					let posterAttributeBasePath = null;

					if ( structureElement.name === 'video' ) {
						posterAttributeBasePath = [ 'posterImage' ];

						set(
							sectionTemplate,
							[
								...structureElement.path,
								1,
								...posterAttributeBasePath,
							],
							{
								url: posterURL,
							}
						);
					}

					if ( structureElement.name === 'backgroundVideo' ) {
						posterAttributeBasePath = [
							...structureElement.attributePath,
							'poster',
						];

						set(
							sectionTemplate,
							[
								...structureElement.path,
								1,
								...posterAttributeBasePath,
							],
							{
								url: posterURL,
							}
						);
					}
				}
			} catch ( e ) {
				Log.error( 'Template element video setter', e );
			}
		},
	},
	{
		elements: [ 'query' ],
		setter: async ( sectionTemplate, elementContent, structureElement ) => {
			const blogCategoryID = get(
				sectionTemplate,
				[ 1, 'kubioAI', 'meta', 'blogCategoryAttributes', 'id' ],
				null
			);

			if ( blogCategoryID !== null ) {
				set(
					sectionTemplate,
					[ ...structureElement.path, 1, 'query', 'categoryIds' ],
					[ blogCategoryID ]
				);
			}

			// const shopCategoryId = get(
			// 	sectionTemplate,
			// 	[ 1, 'kubioAI', 'meta', 'shopCategoryAttributes', 'id' ],
			// 	null
			// );
			//
			// if ( shopCategoryId !== null ) {
			// 	set(
			// 		structureElement,
			// 		[ 'attributes', 'query', 'taxQuery', 'product_cat' ],
			// 		[ shopCategoryId ]
			// 	);
			// }
		},
	},
	//woocommerce
	{
		elements: [ 'woocommerce/product-collection' ],
		setter: async ( sectionTemplate, elementContent, structureElement ) => {
			const categoryID = get(
				sectionTemplate,
				[ 1, 'kubioAI', 'meta', 'shopCategoryAttributes', 'id' ],
				null
			);

			if ( categoryID !== null ) {
				set( structureElement, [ 'attributes', 'query', 'taxQuery' ], {
					product_cat: [ categoryID ],
				} );
			}
		},
	},
	{
		elements: [ 'woocommerce/featured-category' ],
		setter: async ( sectionTemplate, elementContent, structureElement ) => {
			let shopCategories =
				rootSelect( 'core' ).getEntityRecords(
					'taxonomy',
					'product_cat',
					{
						per_page: -1,
					}
				) || [];

			//if empty or only the uncategorized
			if ( _.isEmpty( shopCategories ) || shopCategories.length === 1 ) {
				shopCategories = get(
					sectionTemplate,
					[ 1, 'kubioAI', 'meta', 'allShopCategories' ],
					null
				);
			}

			const parentElementPath = structureElement.path.slice( 0, -2 );
			const parentElement = get( sectionTemplate, parentElementPath );
			const isCategoryListItem =
				get( parentElement, '1.kubioAI.desc' ) === 'category-list-item';

			if ( isCategoryListItem && shopCategories !== null ) {
				let index = _.get(
					sectionTemplate,
					[ 1, 'kubioAI', 'meta', 'shopCategoryIndex' ],
					null
				);

				if ( ! isNaN( index ) ) {
					index++;
					_.set(
						sectionTemplate,
						[ 1, 'kubioAI', 'meta', 'shopCategoryIndex' ],
						index
					);
					const realIndex = index % shopCategories.length;
					const categoryId = shopCategories?.[ realIndex ]?.id;
					if ( categoryId ) {
						set(
							structureElement,
							[ 'attributes', 'categoryId' ],
							categoryId
						);
					}
				}
			} else {
				const shopCategoryAttributes = get(
					sectionTemplate,
					[ 1, 'kubioAI', 'meta', 'shopCategoryAttributes' ],
					null
				);
				const categoryId = shopCategoryAttributes?.id;
				if ( categoryId ) {
					set(
						structureElement,
						[ 'attributes', 'categoryId' ],
						categoryId
					);
				}
			}
		},
	},
];

const getBlockTransform = ( name ) => {
	for ( let i = 0; i < transforms.length; i++ ) {
		if ( transforms[ i ].blocks.includes( name ) ) {
			return transforms[ i ];
		}
	}

	for ( let i = 0; i < extendedTransforms.length; i++ ) {
		if ( extendedTransforms[ i ].blocks.includes( name ) ) {
			return extendedTransforms[ i ];
		}
	}
};

const getCustomContentSetter = ( name ) => {
	for ( let i = 0; i < setters.length; i++ ) {
		if ( setters[ i ].elements.includes( name ) ) {
			return setters[ i ]?.setter;
		}
	}

	for ( let i = 0; i < extendedTransforms.length; i++ ) {
		if ( extendedTransforms[ i ].elements.includes( name ) ) {
			return extendedTransforms[ i ]?.setter;
		}
	}
};

export { getBlockTransform, getCustomContentSetter };
