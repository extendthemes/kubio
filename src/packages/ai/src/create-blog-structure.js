import {
	checkCategoriesExist,
	generateBlogStructure,
	getCategoryArticles,
	saveArticlesForCategory,
} from './api';
import _ from 'lodash';
import { BLOG_INNER_PAGES, BLOG_MENU_PAGE_TITLE } from './blog-site-structure';
import shortid from 'shortid';
import { dispatch as rootDispatch } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import { getNewPageTemplate } from '@kubio/utils';

const saveTemporaryCategories = async ( { blogStructure, blogPageEntity } ) => {
	const savedCategories = [];
	const blogCategories = Object.keys( blogStructure );
	const MAX_BLOCKS_PER_CATEGORY = 3;
	let currentCategoryIndex = 0;
	let shouldHaveBlock = false;

	if ( blogCategories.length ) {
		for ( const categoryTitle of blogCategories ) {
			shouldHaveBlock = false;

			if ( categoryTitle ) {
				shouldHaveBlock =
					currentCategoryIndex < MAX_BLOCKS_PER_CATEGORY
						? true
						: false;
				currentCategoryIndex++;

				savedCategories.push( {
					id: shortid.generate(),
					title: categoryTitle,
					parent: blogPageEntity?.id || 0,
					summary: blogStructure[ categoryTitle ],
					shouldHaveBlock,
				} );
			}
		}
	}

	return savedCategories;
};

export const createBlogStructure = async ( {
	siteContext,
	pageContext,
	pageTitle,
	blogPageEntity,
	saveEntityRecord,
} ) => {
	let innerPages = [];

	// generate categories and articles + img
	const blogStructure = await generateBlogStructure( {
		siteContext,
		pageContext,
		pageTitle,
	} );
	// save temporary categories
	const categories = await saveTemporaryCategories( {
		blogStructure,
		blogPageEntity,
	} );

	if ( ! _.isEmpty( blogStructure ) ) {
		const innerPagesData = await getTemporaryInnerPages( {
			siteContext,
			pageContext,
			pageTitle,
			saveEntityRecord,
		} );
		innerPages = innerPagesData?.innerPagesGenerated || [];
	}

	return {
		categories,
		innerPages,
	};
};

export const savePagesAndCategories = async ( {
	blogCategories,
	innerPages,
	blogPageEntity,
	siteContext,
	pageContext,
	pageTitle,
} ) => {
	const savedCategories = [];
	let innerPagesGenerated = [];
	const { saveEntityRecord } = rootDispatch( 'core' );

	if ( blogCategories.length ) {
		const MAX_BLOCKS_PER_CATEGORY = 3;
		let currentCategoryIndex = 0;
		let shouldHaveBlock = false;
		const existingCategories = await checkCategoriesExist( {
			categories: blogCategories.map( ( c ) => c.title ),
		} );

		for ( const blogCategoryIndex in blogCategories ) {
			let category = {};
			if (
				existingCategories[ blogCategories[ blogCategoryIndex ].title ]
			) {
				category =
					existingCategories[
						blogCategories[ blogCategoryIndex ].title
					];
			} else {
				category = await saveEntityRecord( 'taxonomy', 'category', {
					name: blogCategories[ blogCategoryIndex ].title,
				} );
			}

			shouldHaveBlock = false;

			if ( category ) {
				shouldHaveBlock =
					currentCategoryIndex < MAX_BLOCKS_PER_CATEGORY
						? true
						: false;
				currentCategoryIndex++;

				savedCategories.push( {
					id: category.id,
					title: category.name,
					link: category.link,
					parent: blogPageEntity?.id || 0,
					summary: blogCategories[ blogCategoryIndex ]?.summary || '',
					shouldHaveBlock,
				} );
			}
		}
	}

	// save inner pages
	const savedPages = await saveInnerPages( {
		innerPages,
		blogPageEntity,
		siteContext,
		pageContext,
		pageTitle,
	} );
	innerPagesGenerated = savedPages.innerPagesGenerated.filter( Boolean );
	return {
		categories: savedCategories,
		pages: innerPagesGenerated,
	};
};

export const saveArticlesByCategory = async ( {
	siteContext,
	pageContext,
	pageTitle,
	category,
} ) => {
	const articles = await getCategoryArticles( {
		siteContext,
		pageContext,
		pageTitle,
		categoryTitle: category.title,
	} );

	if ( articles.length ) {
		// save the articles
		const savedArticles = await saveArticlesForCategory( {
			categoryID: category.id,
			articles,
		} );
		return savedArticles;
	}

	return false;
};

const saveInnerPages = async ( { innerPages, blogPageEntity } ) => {
	const { saveEntityRecord, editEntityRecord } = rootDispatch( 'core' );
	const articlesMenu = BLOG_MENU_PAGE_TITLE;
	const innerPagesGenerated = [];
	const newPageTemplate = await getNewPageTemplate();
	const innerPagesPromises = await Promise.allSettled(
		innerPages.map( ( pageData ) => {
			const { title, description, purpose, isFrontPage } = pageData;

			if ( isFrontPage ) {
				return false;
			}
			if ( articlesMenu === title && blogPageEntity?.id ) {
				editEntityRecord( 'postType', 'page', blogPageEntity?.id, {
					title,
				} );
				return blogPageEntity;
			}

			return saveEntityRecord( 'postType', 'page', {
				title,
				status: 'publish',
				meta: {
					saved_in_kubio: true,
				},
				template: newPageTemplate,
				kubio_ai_page_context: {
					//if we have a predefined description for the title use that. If not use what chat gpt generated
					short_desc: description,
					title,
					purpose,
					isFrontPage: false,
				},
			} );
		} )
	);

	const newSavedPages = new Map();

	innerPagesPromises.map( ( page ) => {
		if ( page.status === 'fulfilled' ) {
			if ( ! page?.value ) {
				return false;
			}
			newSavedPages.set( page.value?.title?.rendered, page.value );
		}
		return false;
	} );

	for ( const pageIndex in innerPages ) {
		if ( newSavedPages.has( innerPages[ pageIndex ].title ) ) {
			const savedPage = newSavedPages.get(
				innerPages[ pageIndex ].title
			);
			innerPagesGenerated.push( {
				...innerPages[ pageIndex ],
				...savedPage,
			} );
		} else {
			innerPagesGenerated.push( {
				...innerPages[ pageIndex ],
			} );
		}
	}

	return {
		innerPagesGenerated,
		articlesMenu,
	};
};

const getTemporaryInnerPages = async () => {
	const innerPages = BLOG_INNER_PAGES;
	const articlesMenu = BLOG_MENU_PAGE_TITLE;
	const innerPagesGenerated = [];

	innerPagesGenerated.push( {
		id: shortid.generate(),
		title: articlesMenu,
		selected: true,
		isBlogMenu: true,
	} );

	innerPages.forEach( ( innerPage ) => {
		innerPagesGenerated.push( {
			id: shortid.generate(),
			title: innerPage.title,
			description: innerPage.description,
			purpose: innerPage.purpose,
			selected: true,
			isBlogMenu: false,
		} );
	} );

	return {
		innerPagesGenerated,
		articlesMenu,
	};
};
