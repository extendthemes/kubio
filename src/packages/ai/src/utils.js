import { kubioCloneDeep, stripTags, getNewPageTemplate } from '@kubio/utils';
import _, { get, words } from 'lodash';
import { generateItemInitialData } from '@kubio/menu-data';
import { generateSiteStructure } from './api';
import { __, sprintf } from '@wordpress/i18n';
import { dispatch as rootDispatch, resolveSelect } from '@wordpress/data';
import { STORE_KEY, WEBSITE_TYPES } from '@kubio/constants';
import {
	createBlogStructure,
	saveArticlesByCategory,
	savePagesAndCategories,
} from './create-blog-structure';
export const wordsCount = ( attributes, textPath ) => {
	const initial = get(
		attributes,
		[ 'kubioAI', 'meta', 'initialValues', 'words' ],
		null
	);

	if ( initial ) {
		return initial;
	}

	const text = get( attributes, textPath, '' );
	return words( stripTags( text ) ).length;
};

export const charactersCount = ( attributes, textPath ) => {
	const initial = get(
		attributes,
		[ 'kubioAI', 'meta', 'initialValues', 'chars' ],
		null
	);

	if ( initial ) {
		return initial;
	}

	const text = get( attributes, textPath, '' );

	return words( stripTags( text ) ).reduce(
		( sum, word ) => sum + word.length,
		0
	);
};

export const getSectionCloudCategory = ( category, rootCategory = false ) => {
	category = category.replace( /kubio(.*?)\//, '' );

	if ( rootCategory ) {
		switch ( category ) {
			case 'contact-info':
			case 'contact-map':
			case 'contact-form':
				category = 'contact';

				break;
		}
	}

	return category;
};

export const sectionTemplateBlockGetParents = (
	patternTemplate,
	blockPath
) => {
	// the array structure is something like [2,blockPosition,2,blockPosition,2,blockPosition]
	// we need to remove the last 2 elements to get the parent block
	let parentPath = [ ...blockPath ].slice( 0, -2 );
	const parents = [];

	while ( parentPath.length ) {
		const parent = get( patternTemplate, parentPath );

		parents.push( parent[ 0 ] );

		parentPath = parentPath.slice( 0, -2 );
	}

	return parents;
};

export const sectionTemplateBlockHasParent = (
	patternTemplate,
	blockPath,
	parentName
) => {
	const parents = sectionTemplateBlockGetParents(
		patternTemplate,
		blockPath
	);
	return parents.includes( parentName );
};

export const createSiteStructureAndUpdateMenu = async ( {
	localAIData,
	frontPageEntity,
	setMenuItems,
	setCurrentlyGeneratingMessage = _.noop,
	generatingMessage = __( 'Generating site structure', 'kubio' ),
	theme,
	importDesignIndex,
	blogPageEntity,
	addBlogToMenu = false,
	pageNamesPregenerated = false,
	usePregeneratedInnerPages = false,
} = {} ) => {
	const innerPagesGenerated = [];

	const {
		siteContext,
		isFrontPage = false,
		isRegenerate = false,
		isMultiPage = false,
	} = localAIData;

	const newPageTemplate = await getNewPageTemplate();
	let categories = [];
	let additionalPages = [];

	const { saveEntityRecord } = rootDispatch( 'core' );
	if ( isFrontPage && ! isRegenerate ) {
		setCurrentlyGeneratingMessage( generatingMessage );

		let additionalPagesTitles = [];
		if ( ! usePregeneratedInnerPages ) {
			additionalPagesTitles = await generateSiteStructure( {
				siteContext: _.omit( siteContext, 'otherPages' ),
				theme,
				importDesignIndex,
			} );
		} else {
			additionalPagesTitles = pageNamesPregenerated;
		}
		additionalPages = additionalPagesTitles.map( ( title ) => {
			return {
				title,
			};
		} );

		if ( additionalPages.length ) {
			for ( const page of additionalPages ) {
				innerPagesGenerated.push(
					await saveEntityRecord( 'postType', 'page', {
						title: page.title,
						status: 'publish',
						template: newPageTemplate,
					} )
				);
			}
		}
		const newMenuItemsEntities = [
			frontPageEntity,
			...innerPagesGenerated,
			addBlogToMenu ? blogPageEntity : false,
		].filter( Boolean );

		if ( newMenuItemsEntities.length ) {
			const itemInitialData = generateItemInitialData();
			const nextMenuItems = newMenuItemsEntities.map(
				( entity, index ) => {
					return {
						...itemInitialData,
						id: itemInitialData.id - index,
						type: 'post_type',
						object: 'page',
						objectId: entity.id,
						label: entity.title.rendered,
						order: index + 1,
					};
				}
			);
			setMenuItems( nextMenuItems );
		}
	} else {
		categories = siteContext?.categories || [];
	}
	const pages = _.uniq(
		[ ...( siteContext.otherPages || [] ), ...innerPagesGenerated ],
		'id'
	).map( ( page ) => ( {
		id: page.id,
		title: _.isString( page.title ) ? page.title : page.title.rendered,
	} ) );
	return {
		pages,
		categories,
	};
};

export const createSiteStructureAndUpdateMenuForBlog = async ( {
	localAIData,
	frontPageEntity,
	setMenuItems,
	setCurrentlyGeneratingMessage = _.noop,
	generatingMessage = __( 'Generating site structure', 'kubio' ),
	theme,
	importDesignIndex,
	blogPageEntity,
	addBlogToMenu = false,
	pageNamesPregenerated = false,
	usePregeneratedInnerPages = false,
	pageContext,
	pageTitle,
} = {} ) => {
	let innerPagesGenerated = [];
	let categoriesGenerated = [];
	const {
		siteContext,
		isFrontPage = false,
		isRegenerate = false,
		isMultiPage = false,
	} = localAIData;

	let categoryWithSavedArticles = null;
	const { saveEntityRecord } = rootDispatch( 'core' );
	if ( isFrontPage && ! isRegenerate ) {
		setCurrentlyGeneratingMessage( generatingMessage );

		const blogStructure = await createBlogStructure( {
			siteContext,
			//	pageContext,
			//	pageTitle,
			setCurrentlyGeneratingMessage: _.noop,
			blogPageEntity,
			//	newPageTemplate,
			frontPageEntity,
			//setMenuItems,
			saveEntityRecord,
		} );

		const categoriesData = blogStructure.categories || [];

		const innerPagesData = blogStructure.innerPages || [];

		const { categories: savedCategories, pages: savedPages } =
			await savePagesAndCategories( {
				blogCategories: categoriesData,
				innerPages: innerPagesData || [],
				blogPageEntity,
				siteContext,
				pageContext,
				pageTitle,
			} );

		innerPagesGenerated = savedPages;
		categoriesGenerated = savedCategories;

		const originalCategories = _.cloneDeep( categoriesGenerated );
		categoryWithSavedArticles = categoriesGenerated.shift();

		setCurrentlyGeneratingMessage(
			sprintf(
				/* translators: %s: category name */
				__( 'Generating articles for %s category', 'kubio' ),
				categoryWithSavedArticles?.title
			)
		);
		// generate articles for the first category. This is needed for the header as it contains posts
		const firstCategoryArticles = await saveArticlesByCategory( {
			siteContext,
			pageContext,
			pageTitle,
			category: categoryWithSavedArticles,
		} );

		if ( ! firstCategoryArticles ) {
			categoryWithSavedArticles = false;
		}

		const menuEntities = innerPagesGenerated;

		// const frontPageIndex = _.findIndex(
		// 	menuEntities,
		// 	( item ) => item?.isFrontPage
		// );
		const blogPageIndex = _.findIndex(
			menuEntities,
			( item ) => item?.isBlogMenu
		);
		if ( blogPageEntity && blogPageIndex !== -1 ) {
			blogPageEntity.title.raw = savedPages[ blogPageIndex ].title;
			blogPageEntity.title.rendered = savedPages[ blogPageIndex ].title;

			menuEntities.splice( blogPageIndex, 1, blogPageEntity );
		}

		if ( frontPageEntity ) {
			menuEntities.unshift( frontPageEntity );
		}

		const itemInitialData = generateItemInitialData();
		let nextMenuItems = menuEntities.map( ( entity, index ) => {
			return {
				...itemInitialData,
				id: itemInitialData.id - index,
				type: 'post_type',
				object: 'page',
				objectId: entity.id,
				label: entity.title.rendered,
				order: index + 1,
			};
		} );
		const blogPageMenuItem = nextMenuItems
			.filter( ( item ) => item.objectId === blogPageEntity.id )
			.shift();
		const categoriesMenuItems = originalCategories.map(
			( category, index ) => {
				return {
					...itemInitialData,
					id: itemInitialData.id + 100 - index,
					parent: blogPageMenuItem?.id,
					type: 'taxonomy',
					object: 'category',
					objectId: category.id,
					label: category.title,
					order: index + 1,
				};
			}
		);
		nextMenuItems = nextMenuItems.concat( categoriesMenuItems );
		// const submenuItems = new Map();
		// submenuItems.set( blogPageEntity.id, categoriesMenuItems );
		setMenuItems( nextMenuItems );

		// const newMenuItemsEntities = [
		// 	frontPageEntity,
		// 	...innerPagesGenerated,
		// 	addBlogToMenu ? blogPageEntity : false,
		// ].filter( Boolean );
		//
		// if ( newMenuItemsEntities.length ) {
		// 	const itemInitialData = generateItemInitialData();
		// 	const nextMenuItems = newMenuItemsEntities.map(
		// 		( entity, index ) => {
		// 			return {
		// 				...itemInitialData,
		// 				id: itemInitialData.id - index,
		// 				type: 'post_type',
		// 				object: 'page',
		// 				objectId: entity.id,
		// 				label: entity.title.rendered,
		// 				order: index + 1,
		// 			};
		// 		}
		// 	);
	} else {
		categoriesGenerated = siteContext?.categories || [];
	}
	const pages = _.uniq(
		[ ...( siteContext.otherPages || [] ), ...innerPagesGenerated ],
		'id'
	).map( ( page ) => ( {
		id: page.id,
		title: _.isString( page.title ) ? page.title : page.title.rendered,
	} ) );
	return {
		pages,
		categories: categoriesGenerated,
		categoryWithSavedItems: categoryWithSavedArticles,
	};
};
export const onAddCategoriesMetaToPageStructure = ( {
	pageStructure,
	categories,
	websiteType,
} ) => {
	let result = {};
	switch ( websiteType ) {
		case WEBSITE_TYPES.BLOG:
			result = onAddBlogCategoryMeta( pageStructure, categories );
			break;
		case WEBSITE_TYPES.SHOP:
			result = onAddShopCategoriesMeta( pageStructure, categories );
			break;
		default:
			result = {
				pageStructure,
				unusedCategories: [],
			};
	}

	return {
		pageStructure: result.pageStructure,
		unusedCategories: result.unusedCategories,
	};
};

export const onAddBlogCategoryMeta = ( pageStructure, categories ) => {
	let categoryIndex = 0;
	const usedCategoriesIds = [];
	pageStructure.forEach( ( structureItem ) => {
		const { category, template } = structureItem || {};
		if ( category !== 'blog' ) {
			return;
		}
		const realCategoryIndex = categoryIndex % categories.length;
		const categoryData = categories?.[ realCategoryIndex ];
		if ( ! categoryData ) {
			return;
		}
		usedCategoriesIds.push( categoryData.id );
		const templateClone = kubioCloneDeep( template );
		categoryIndex++;
		_.set(
			templateClone,
			[ 1, 'kubioAI', 'meta', 'blogCategoryAttributes' ],
			categoryData
		);
		structureItem.template = templateClone;
	} );

	const unusedCategories = categories.filter( ( categoryData ) => {
		return ! usedCategoriesIds.includes( categoryData.id );
	} );

	return { pageStructure, unusedCategories };
};

export const onAddShopCategoriesMeta = ( pageStructure, categories ) => {
	let categoryIndex = 0;
	const usedCategoriesIds = [];

	pageStructure.forEach( ( structureItem ) => {
		const { category, template } = structureItem || {};
		if ( category !== 'products' ) {
			return;
		}
		const realCategoryIndex = categoryIndex % categories.length;
		const categoryData = categories?.[ realCategoryIndex ];
		if ( ! categoryData ) {
			return;
		}
		usedCategoriesIds.push( categoryData.id );
		const templateClone = kubioCloneDeep( template );

		categoryIndex++;
		set( templateClone, [ 1, 'kubioAI', 'meta' ], {
			shopCategoryIndex: -1,
			allShopCategories: categories,
			shopCategoryAttributes: categoryData,
		} );

		structureItem.template = templateClone;
	} );
	const unusedCategories = categories.filter( ( categoryData ) => {
		return ! usedCategoriesIds.includes( categoryData.id );
	} );
	return { pageStructure, unusedCategories };
};
