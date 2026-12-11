import {
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis -- how the editor serializes edited template blocks ( like ai/hooks/set-inner-header.js )
	__unstableSerializeAndClean,
	createBlocksFromInnerBlocksTemplate,
	parse,
} from '@wordpress/blocks';
import { store as coreStore } from '@wordpress/core-data';
import {
	dispatch,
	select as selectStore,
	useDispatch,
	useRegistry,
	useSelect,
} from '@wordpress/data';
import { useCallback, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * The WooCommerce shop and product page as blocks, in Kubio's templates ( archive-product, single-product ). In the
 * classic layout the template has a post content block that Kubio replaces with WooCommerce's classic content
 * ( lib/integrations/woocommerce-basic/templates-filters.php ). The switch replaces only the closest section with the
 * post content ( or, back, with the WooCommerce blocks ): Kubio sections and rows with the WooCommerce blocks, or the
 * classic section; the header, the footer and the other sections stay as they are. The edit is a template edit of the
 * editor: the canvas shows it, the Save button saves it.
 *
 * The blocks follow WooCommerce's own block templates, laid out like the classic content: no breadcrumbs and no title
 * ( the hero shows the title ), the products in the columns of the catalog setting.
 */

export const SHOP_BLOCKS_CLASS = 'kubio-woocommerce-shop-blocks';
export const PRODUCT_BLOCKS_CLASS = 'kubio-woocommerce-product-blocks';

// a product of a products grid ( the shop, the related products ): a Kubio row and column ( spacing, background,
// border from the Kubio controls ) with the image and its sale badge, the title, the price, the add to cart button
const getProductCard = () => [
	[
		'kubio/row',
		{
			kubio: {
				styleRef: 'kwcProductCardRow',
				hash: 'kwcProductCardRow',
				props: {
					layout: {
						equalHeight: true,
						equalWidth: false,
						horizontalGap: 0,
						verticalGap: 0,
						horizontalInnerGap: 0,
						verticalInnerGap: 0,
					},
				},
			},
		},
		[
			[
				'kubio/column',
				{
					kubio: {
						styleRef: 'kwcProductCardColumn',
						hash: 'kwcProductCardColumn',
						props: {
							layout: {
								horizontalInnerGap: 0,
								verticalInnerGap: 0,
								vSpace: { value: 10, unit: 'px' },
							},
						},
						_style: {
							descendants: {
								container: {
									columnWidth: {
										type: 'custom',
										custom: { value: 100, unit: '%' },
									},
									media: {
										mobile: {
											columnWidth: {
												type: 'custom',
												custom: {
													value: 100,
													unit: '%',
												},
											},
										},
									},
								},
							},
						},
					},
				},
				[
					[
						'woocommerce/product-image',
						{ showSaleBadge: false, isDescendentOfQueryLoop: true },
						[
							[
								'woocommerce/product-sale-badge',
								{
									isDescendentOfQueryLoop: true,
									align: 'right',
								},
							],
						],
					],
					[
						'core/post-title',
						{
							level: 3,
							isLink: true,
							style: { typography: { textAlign: 'center' } },
							__woocommerceNamespace:
								'woocommerce/product-collection/product-title',
						},
					],
					[
						'woocommerce/product-price',
						{ isDescendentOfQueryLoop: true, textAlign: 'center' },
					],
					[
						'woocommerce/product-button',
						{ textAlign: 'center', isDescendentOfQueryLoop: true },
					],
				],
			],
		],
	],
];

// a Kubio row and its column with no gaps ( the shop content, the result count and the sorting )
const NO_GAPS = {
	horizontalGap: 0,
	verticalGap: 0,
	horizontalInnerGap: 0,
	verticalInnerGap: 0,
};

// the shop content: the store notices, the result count and the sorting side by side, the products grid and the
// pagination; the products query is the shop's own ( inherit )
const getShopContent = ( columns ) => [
	[
		'kubio/row',
		{
			kubio: {
				styleRef: 'Q1FuAiFBN',
				hash: 'Akv0-zZl1',
				props: {
					layout: {
						equalHeight: true,
						equalWidth: false,
						...NO_GAPS,
						horizontalAlign: 'start',
					},
				},
			},
		},
		[
			[
				'kubio/column',
				{
					kubio: {
						styleRef: 'S3ItQa6MY',
						hash: 'U36_3-dso',
						style: {
							descendants: { inner: { textAlign: 'left' } },
						},
						props: {
							layout: {
								horizontalInnerGap: 0,
								verticalInnerGap: 0,
							},
						},
						_style: {
							descendants: {
								container: {
									columnWidth: {
										type: 'flexgrow',
										custom: { value: 50, unit: '%' },
									},
									media: {
										mobile: {
											columnWidth: {
												type: 'custom',
												custom: {
													value: 100,
													unit: '%',
												},
											},
										},
									},
								},
							},
						},
					},
				},
				[
					[ 'woocommerce/store-notices' ],
					[
						'kubio/row',
						{
							kubio: {
								styleRef: 'NlQGPXbqe',
								hash: 'MJ7OLZhZQ',
								props: {
									layout: {
										equalHeight: true,
										equalWidth: false,
										...NO_GAPS,
									},
								},
							},
						},
						[
							[
								'kubio/column',
								{
									kubio: {
										styleRef: 'vwu1FbVRr',
										hash: 'u4n0Ri4xG',
										style: {
											descendants: {
												inner: { textAlign: 'left' },
											},
										},
										props: {
											layout: { verticalAlign: 'start' },
										},
										_style: {
											descendants: {
												container: {
													columnWidth: {
														type: 'custom',
														custom: {
															value: 50,
															unit: '%',
														},
													},
													media: {
														mobile: {
															columnWidth: {
																type: 'flexgrow',
																custom: {
																	value: 100,
																	unit: '%',
																},
															},
														},
														tablet: {
															columnWidth: {
																type: 'flexgrow',
															},
														},
													},
												},
											},
										},
									},
								},
								[ [ 'woocommerce/product-results-count' ] ],
							],
							[
								'kubio/column',
								{
									kubio: {
										styleRef: 'P-8Is6Wu7',
										hash: 'XWsLoKfoK',
										style: {
											descendants: {
												inner: { textAlign: 'right' },
											},
										},
										props: {
											layout: { verticalAlign: 'start' },
										},
										_style: {
											descendants: {
												container: {
													columnWidth: {
														type: 'custom',
														custom: {
															value: 50,
															unit: '%',
														},
													},
													media: {
														mobile: {
															columnWidth: {
																type: 'fitToContent',
																custom: {
																	value: 153,
																	unit: 'px',
																},
															},
														},
														tablet: {
															columnWidth: {
																type: 'fitToContent',
															},
														},
													},
												},
											},
										},
									},
								},
								[ [ 'woocommerce/catalog-sorting' ] ],
							],
						],
					],
					[
						'woocommerce/product-collection',
						{
							queryId: 0,
							query: {
								woocommerceAttributes: [],
								woocommerceStockStatus: [
									'instock',
									'outofstock',
									'onbackorder',
								],
								taxQuery: [],
								isProductCollectionBlock: true,
								perPage: 12,
								pages: 0,
								offset: 0,
								postType: 'product',
								order: 'asc',
								orderBy: 'title',
								author: '',
								search: '',
								exclude: [],
								sticky: '',
								inherit: true,
							},
							tagName: 'div',
							displayLayout: {
								type: 'flex',
								columns,
								shrinkColumns: true,
							},
							dimensions: { widthType: 'fill' },
							queryContextIncludes: [ 'collection' ],
							forcePageReload: true,
						},
						[
							[
								'woocommerce/product-template',
								{},
								getProductCard(),
							],
							[
								'core/query-pagination',
								{
									layout: {
										type: 'flex',
										justifyContent: 'space-between',
									},
								},
								[
									[ 'core/query-pagination-previous' ],
									[ 'core/query-pagination-numbers' ],
									[ 'core/query-pagination-next' ],
								],
							],
							[
								'woocommerce/product-collection-no-results',
								{},
								[
									[
										'core/paragraph',
										{
											content: __(
												'No products were found matching your selection.',
												'kubio'
											),
											style: {
												typography: {
													textAlign: 'center',
												},
											},
										},
									],
								],
							],
						],
					],
				],
			],
		],
	],
];

const WIDTH_100 = { type: 'custom', custom: { value: 100, unit: '%' } };

// the product meta row: no gaps between the rows, a small one between the columns
const META_ROW_LAYOUT = {
	equalHeight: true,
	equalWidth: false,
	horizontalGap: 0,
	verticalGap: 0,
	horizontalInnerGap: 1,
	verticalInnerGap: 1,
	horizontalAlign: 'start',
};

const TEXT_LEFT = {
	descendants: {
		container: { textAlign: 'left' },
		inner: { textAlign: 'left' },
	},
};

// a column of the product meta row ( the SKU, the categories, the tags ): as wide as its content
const getMetaColumn = ( styleRef, hash, mobileWidth, innerBlock ) => [
	'kubio/column',
	{
		kubio: {
			styleRef,
			hash,
			_style: {
				descendants: {
					container: {
						columnWidth: {
							type: 'fitToContent',
							custom: { value: 33.33, unit: '%' },
						},
						media: {
							...( mobileWidth
								? {
										mobile: {
											columnWidth: {
												type: 'custom',
												custom: {
													value: 100,
													unit: '%',
												},
											},
										},
								  }
								: {} ),
							tablet: { columnWidth: { type: 'fitToContent' } },
						},
					},
				},
			},
		},
	},
	[ innerBlock ],
];

// the product page: the gallery and the summary next to it ( rating, price, short description, add to cart, meta ) in
// a Kubio row, the details, the related products; no title, like the classic product page here ( the hero shows it ).
// The Product Gallery and the related products are the blocks the editor has ( the product-image-gallery and
// related-products blocks are registered in the site editor only )
const getProductContent = () => [
	[ 'woocommerce/store-notices' ],
	[
		'kubio/row',
		{
			kubio: {
				styleRef: 'kwcProductPageRow',
				hash: 'lBjj4CqP1',
				props: {
					layout: {
						itemsPerRow: 2,
						equalHeight: false,
						equalWidth: false,
						verticalAlign: 'start',
						horizontalGap: 0,
						verticalGap: 0,
					},
				},
			},
		},
		[
			[
				'kubio/column',
				{
					kubio: {
						styleRef: 'kwcProductPageGallery',
						hash: 'ywDzAxjdL',
						style: TEXT_LEFT,
						props: {
							layout: {
								horizontalInnerGap: 0,
								verticalInnerGap: 0,
								verticalAlign: 'start',
							},
						},
						_style: {
							descendants: {
								container: {
									columnWidth: {
										type: 'custom',
										custom: { value: 50, unit: '%' },
									},
									media: {
										tablet: {
											columnWidth: {
												type: 'custom',
												custom: {
													value: 30,
													unit: '%',
												},
											},
										},
										mobile: { columnWidth: WIDTH_100 },
									},
								},
							},
						},
					},
				},
				[
					[
						'woocommerce/product-gallery',
						{},
						// WooCommerce's default Product Gallery content
						[
							[ 'woocommerce/product-gallery-thumbnails' ],
							[
								'woocommerce/product-gallery-large-image',
								{},
								[
									[
										'woocommerce/product-image',
										{
											showProductLink: false,
											showSaleBadge: false,
										},
									],
									[
										'woocommerce/product-sale-badge',
										{ align: 'right' },
									],
									[
										'woocommerce/product-gallery-large-image-next-previous',
									],
								],
							],
						],
					],
				],
			],
			[
				'kubio/column',
				{
					kubio: {
						styleRef: 'kwcProductPageSummary',
						hash: 'Df_eWELB4',
						style: TEXT_LEFT,
						_style: {
							descendants: {
								container: {
									columnWidth: {
										type: 'custom',
										custom: { value: 50, unit: '%' },
									},
									media: {
										tablet: {
											columnWidth: {
												type: 'flexgrow',
												custom: {
													value: 100,
													unit: '%',
												},
											},
										},
										mobile: { columnWidth: WIDTH_100 },
									},
								},
							},
						},
					},
				},
				[
					[ 'woocommerce/product-rating' ],
					[
						'woocommerce/product-price',
						{ style: { typography: { fontSize: '2.6em' } } },
					],
					[
						'core/post-excerpt',
						{
							excerptLength: 100,
							__woocommerceNamespace:
								'woocommerce/product-query/product-summary',
						},
					],
					[ 'woocommerce/add-to-cart-form' ],
					[
						'woocommerce/product-meta',
						{},
						[
							[
								'kubio/row',
								{
									kubio: {
										styleRef: 'fAs5-4VMX',
										hash: 'rFPwnaGEw',
										props: {
											layout: META_ROW_LAYOUT,
											media: {
												tablet: {
													layout: META_ROW_LAYOUT,
												},
											},
										},
									},
								},
								[
									getMetaColumn(
										'B3uuE_2dB',
										'hHY-t6PhD',
										true,
										[ 'woocommerce/product-sku' ]
									),
									getMetaColumn(
										'JbyGQAkup',
										'fivr9Av5B',
										true,
										[
											'core/post-terms',
											{
												term: 'product_cat',
												prefix:
													__( 'Category:', 'kubio' ) +
													' ',
											},
										]
									),
									getMetaColumn(
										'r9s73kswM',
										'lx6Lskf_L',
										false,
										[
											'core/post-terms',
											{
												term: 'product_tag',
												prefix:
													__( 'Tags:', 'kubio' ) +
													' ',
											},
										]
									),
								],
							],
						],
					],
				],
			],
		],
	],
	[ 'woocommerce/product-details', { align: 'full', hideTabTitle: true } ],
	// WooCommerce's related products ( its Related Products pattern: a Product Collection of the related ones )
	[
		'woocommerce/product-collection',
		{
			queryId: 0,
			query: {
				perPage: 4,
				pages: 1,
				offset: 0,
				postType: 'product',
				order: 'asc',
				orderBy: 'title',
				search: '',
				exclude: [],
				inherit: false,
				taxQuery: {},
				isProductCollectionBlock: true,
				featured: false,
				woocommerceOnSale: false,
				woocommerceStockStatus: [ 'instock', 'onbackorder' ],
				woocommerceAttributes: [],
				woocommerceHandPickedProducts: [],
				filterable: false,
				relatedBy: { categories: true, tags: true },
			},
			tagName: 'div',
			displayLayout: { type: 'flex', columns: 4, shrinkColumns: true },
			dimensions: { widthType: 'fill' },
			collection: 'woocommerce/product-collection/related',
			hideControls: [ 'inherit' ],
			queryContextIncludes: [ 'collection' ],
		},
		[
			[
				'core/heading',
				{ level: 3, content: __( 'Related products', 'kubio' ) },
			],
			[ 'woocommerce/product-template', {}, getProductCard() ],
		],
	],
];

// the section of the page with the shop or the product, like Kubio's own WooCommerce templates
// ( third-party-themes block-based-templates ): a boxed section, the WooCommerce sidebar next to the content on the
// shop; the blocks layout is marked with a class ( the switch back finds it ), its sidebar goes under the content on
// mobile
const getSection = ( { className, section = {}, sidebar, content } ) => [
	'kubio/section',
	{
		...( className ? { className } : {} ),
		kubio: {
			styleRef: 'p7Z7tbZgOg',
			props: { width: 'boxed' },
			...section,
		},
	},
	[
		[
			'kubio/row',
			{
				kubio: {
					styleRef: 'BI8NFTorih',
					hash: '8ffcc276',
					props: {
						layout: {
							itemsPerRow: 1,
							equalWidth: false,
							equalHeight: true,
						},
						media: { mobile: { layout: { horizontalGap: 2 } } },
					},
				},
			},
			[
				...( sidebar
					? [
							[
								'kubio/column',
								{
									kubio: {
										styleRef: 'PsLKFk_x3',
										hash: sidebar.hash,
										style: {
											descendants: {
												inner: { textAlign: 'left' },
											},
										},
										_style: {
											descendants: {
												container: {
													columnWidth: {
														type: 'custom',
														custom: {
															value: 300,
															unit: 'px',
														},
													},
													...( sidebar.media
														? {
																media: sidebar.media,
														  }
														: {} ),
												},
											},
										},
									},
								},
								[
									[
										'kubio/widget-area',
										{
											kubio: {
												styleRef: 'nfNa97cGj',
												hash: 'I-TI_5dczi',
											},
											id: 'kubio-woocommerce',
										},
									],
								],
							],
					  ]
					: [] ),
				[
					'kubio/column',
					{
						kubio: {
							styleRef: 'DbkmkmgSJj',
							hash: content.hash,
							style: {
								descendants: {
									container: { textAlign: 'left' },
									inner: { textAlign: 'left' },
								},
							},
							...( content.container
								? {
										_style: {
											descendants: {
												container: content.container,
											},
										},
								  }
								: {} ),
						},
					},
					content.blocks,
				],
			],
		],
	],
];

const POST_CONTENT = [ [ 'core/post-content' ] ];

const TEMPLATES = {
	shop: {
		slug: 'archive-product',
		// the shop's own products grid
		isBlocksContent: ( block ) =>
			block.name === 'woocommerce/product-collection' &&
			!! block.attributes?.query?.inherit,
		getSection: ( { columns } ) =>
			getSection( {
				className: SHOP_BLOCKS_CLASS,
				sidebar: {
					hash: 'S2_JFNDWq',
					media: {
						tablet: {
							columnWidth: {
								type: 'custom',
								custom: { value: 250, unit: 'px' },
							},
						},
						mobile: { order: 2 },
					},
				},
				content: {
					hash: 'hHiWoABDV',
					container: {
						columnWidth: {
							type: 'flexgrow',
							custom: { value: 100, unit: '%' },
						},
						media: {
							tablet: {
								columnWidth: {
									type: 'flexgrow',
									custom: { value: 100, unit: '%' },
								},
							},
							mobile: { columnWidth: WIDTH_100, order: 1 },
						},
					},
					blocks: getShopContent( columns ),
				},
			} ),
		getClassicSection: () =>
			getSection( {
				sidebar: { hash: '34a6339c' },
				content: {
					hash: '6203da30',
					container: {
						columnWidth: {
							type: 'flexgrow',
							custom: { value: 100, unit: '%' },
						},
						media: {
							tablet: { columnWidth: WIDTH_100 },
							mobile: { columnWidth: WIDTH_100 },
						},
					},
					blocks: POST_CONTENT,
				},
			} ),
	},
	product: {
		slug: 'single-product',
		// the product blocks ( the gallery, add to cart, the related products )
		isBlocksContent: ( block ) =>
			[
				'woocommerce/product-gallery',
				'woocommerce/add-to-cart-form',
				'woocommerce/product-collection',
			].includes( block.name ),
		getSection: () =>
			getSection( {
				className: PRODUCT_BLOCKS_CLASS,
				section: {
					hash: 'sQD0VvGA8',
					style: {
						descendants: {
							outer: {
								padding: {
									top: { value: 60, unit: 'px' },
									bottom: { value: 60, unit: 'px' },
								},
							},
						},
					},
				},
				content: { hash: '557b6dd4', blocks: getProductContent() },
			} ),
		getClassicSection: () =>
			getSection( {
				content: { hash: '557b6dd4', blocks: POST_CONTENT },
			} ),
	},
};

const findBlock = ( blocks, isMatch ) => {
	for ( const block of blocks ) {
		if ( isMatch( block ) ) {
			return block;
		}
		const inner = findBlock( block.innerBlocks || [], isMatch );
		if ( inner ) {
			return inner;
		}
	}
	return null;
};

// the blocks with the given blocks ( siblings, at any depth ) replaced by the next ones; the blocks with none of them
// inside stay the same objects
const replaceBlocks = ( blocks, replaced, nextBlocks ) => {
	const result = [];
	let changed = false;
	blocks.forEach( ( block ) => {
		if ( replaced.includes( block ) ) {
			if ( block === replaced[ 0 ] ) {
				result.push( ...nextBlocks );
			}
			changed = true;
			return;
		}
		const innerBlocks = block.innerBlocks || [];
		const nextInnerBlocks = replaceBlocks(
			innerBlocks,
			replaced,
			nextBlocks
		);
		if ( nextInnerBlocks !== innerBlocks ) {
			changed = true;
			result.push( { ...block, innerBlocks: nextInnerBlocks } );
			return;
		}
		result.push( block );
	} );
	return changed ? result : blocks;
};

// the blocks from the top level down to the first matching one
const findPath = ( blocks, isMatch ) => {
	for ( const block of blocks ) {
		if ( isMatch( block ) ) {
			return [ block ];
		}
		const path = findPath( block.innerBlocks || [], isMatch );
		if ( path ) {
			return [ block, ...path ];
		}
	}
	return null;
};

// the closest Kubio section with the matching block ( the one the switch replaces )
const findClosestSection = ( blocks, isMatch ) => {
	const sections = ( findPath( blocks, isMatch ) || [] ).filter(
		( block ) => block.name === 'kubio/section'
	);
	return sections.length ? sections[ sections.length - 1 ] : null;
};

// the header and the footer of a template ( Kubio's, or WordPress template parts )
const isTemplatePart = ( block ) =>
	[ 'kubio/header', 'kubio/footer', 'core/template-part' ].includes(
		block.name
	);

// what the switch replaces: the closest section with the matching block; with no section around it ( a template laid
// out differently ), everything between the header and the footer
const findSwitchedBlocks = ( blocks, isMatch ) => {
	const section = findClosestSection( blocks, isMatch );
	if ( section ) {
		return [ section ];
	}
	let start = 0;
	while ( start < blocks.length && isTemplatePart( blocks[ start ] ) ) {
		start++;
	}
	let end = blocks.length;
	while ( end > start && isTemplatePart( blocks[ end - 1 ] ) ) {
		end--;
	}
	return blocks.slice( start, end );
};

const isPostContent = ( block ) => block.name === 'core/post-content';

/**
 * The layout of a WooCommerce template ( the shop or the product page ) and the switch between the classic one and
 * the blocks: only the closest section with the post content ( classic ) or with the WooCommerce blocks changes; the
 * header, the footer and the other sections stay as they are.
 *
 * @param {'shop'|'product'} type The template
 * @return {Object} { mode: 'classic' | 'blocks' | 'other' | null ( loading ), toBlocks( options ), toClassic(),
 *                  setColumns( columns ) }
 */
export const useWooCommerceTemplate = ( type ) => {
	const {
		slug,
		isBlocksContent,
		getSection: getBlocksSection,
		getClassicSection,
	} = TEMPLATES[ type ];

	// the template ( the edited one: a switch not saved yet shows ) and its blocks, from its content when it has no
	// edited blocks yet
	const { id, blocks, content } = useSelect(
		( select ) => {
			const stylesheet =
				select( coreStore ).getCurrentTheme()?.stylesheet;
			if ( ! stylesheet ) {
				return {};
			}
			const templateId = `${ stylesheet }//${ slug }`;
			const record = select( coreStore ).getEditedEntityRecord(
				'postType',
				'wp_template',
				templateId
			);
			return {
				id: templateId,
				blocks: record?.blocks,
				content:
					typeof record?.content === 'string'
						? record.content
						: undefined,
			};
		},
		[ slug ]
	);

	const currentBlocks = useMemo(
		() => blocks || ( content !== undefined ? parse( content ) : null ),
		[ blocks, content ]
	);

	const mode = useMemo( () => {
		if ( ! currentBlocks ) {
			return null;
		}
		if ( findBlock( currentBlocks, isPostContent ) ) {
			return 'classic';
		}
		if ( findBlock( currentBlocks, isBlocksContent ) ) {
			return 'blocks';
		}
		return 'other';
	}, [ currentBlocks, isBlocksContent ] );

	const registry = useRegistry();
	const { editEntityRecord } = useDispatch( coreStore );

	// a block of the template changes: in the canvas when the template is the one it shows ( the canvas saves it in the
	// template, like a user edit ), otherwise in the template record. A record edit of the template in the canvas
	// resets the canvas, which empties the header and the footer ( their content is their template part's )
	const replaceTemplateBlocks = useCallback(
		( replaced, nextBlocks ) => {
			if ( ! replaced.length ) {
				return;
			}
			const clientIds = replaced.map( ( block ) => block.clientId );
			if (
				clientIds.every( ( clientId ) =>
					selectStore( 'core/block-editor' ).getBlock( clientId )
				)
			) {
				// in place of the replaced blocks, with no selection change ( replaceBlocks selects the new blocks, which
				// opens the block settings with Always show block settings on selection )
				const editor = registry.select( 'core/block-editor' );
				const rootClientId = editor.getBlockRootClientId(
					clientIds[ 0 ]
				);
				const index = editor.getBlockIndex( clientIds[ 0 ] );
				registry.batch( () => {
					const editorActions =
						registry.dispatch( 'core/block-editor' );
					editorActions.insertBlocks(
						nextBlocks,
						index,
						rootClientId,
						false
					);
					editorActions.removeBlocks( clientIds, false );
					// a selected block inside the replaced ones is gone
					const selected = editor.getSelectedBlockClientId();
					if ( selected && ! editor.getBlock( selected ) ) {
						editorActions.clearSelectedBlock();
					}
				} );
				return;
			}
			editEntityRecord( 'postType', 'wp_template', id, {
				blocks: replaceBlocks( currentBlocks, replaced, nextBlocks ),
				content: ( { blocks: blocksForSerialization = [] } ) =>
					__unstableSerializeAndClean( blocksForSerialization ),
			} );
		},
		[ registry, currentBlocks, editEntityRecord, id ]
	);

	// the closest section with the post content becomes the blocks section ( or everything between the header and the
	// footer, when no section is around it )
	const toBlocks = useCallback(
		( options = {} ) => {
			if ( mode !== 'classic' ) {
				return;
			}
			replaceTemplateBlocks(
				findSwitchedBlocks( currentBlocks, isPostContent ),
				createBlocksFromInnerBlocksTemplate( [
					getBlocksSection( options ),
				] )
			);
		},
		[ mode, currentBlocks, getBlocksSection, replaceTemplateBlocks ]
	);

	// the closest section with the WooCommerce blocks becomes the classic one ( or everything between the header and the
	// footer )
	const toClassic = useCallback( () => {
		if ( mode !== 'blocks' ) {
			return;
		}
		replaceTemplateBlocks(
			findSwitchedBlocks( currentBlocks, isBlocksContent ),
			createBlocksFromInnerBlocksTemplate( [ getClassicSection() ] )
		);
	}, [
		mode,
		currentBlocks,
		isBlocksContent,
		getClassicSection,
		replaceTemplateBlocks,
	] );

	// the products per row of the shop blocks ( the Product Collection columns ): Products per row edits it too
	const setColumns = useCallback(
		( columns ) => {
			if ( mode !== 'blocks' || type !== 'shop' ) {
				return;
			}
			const collection = findBlock( currentBlocks, isBlocksContent );
			if ( ! collection ) {
				return;
			}
			const displayLayout = {
				...collection.attributes.displayLayout,
				columns,
			};
			if (
				selectStore( 'core/block-editor' ).getBlock(
					collection.clientId
				)
			) {
				dispatch( 'core/block-editor' ).updateBlockAttributes(
					collection.clientId,
					{ displayLayout }
				);
				return;
			}
			replaceTemplateBlocks(
				[ collection ],
				[
					{
						...collection,
						attributes: { ...collection.attributes, displayLayout },
					},
				]
			);
		},
		[ mode, type, currentBlocks, isBlocksContent, replaceTemplateBlocks ]
	);

	return { mode, toBlocks, toClassic, setColumns };
};
