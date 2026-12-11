import { __ } from '@wordpress/i18n';
import axios from 'axios';
import _ from 'lodash';
import { demoStore, setDemoPartsStructure } from './store';
import { generateId } from '@kubio/utils';

async function getDemoParts() {
	if ( demoStore.demoParts ) {
		return demoStore.demoParts;
	}

	let rawDemoPartsBySlug = _.get( window, [
		'kubioUtilsData',
		'demo_parts_by_slug',
	] );

	if ( _.isEmpty( rawDemoPartsBySlug ) ) {
		rawDemoPartsBySlug = await getDemoPartsRemote();
	}

	const formattedDemoParts = [];
	_.each( rawDemoPartsBySlug, ( data, demoSlug ) => {
		formattedDemoParts[ demoSlug ] = formatDemoPart( data, demoSlug );
	} );

	setDemoPartsStructure( rawDemoPartsBySlug );

	demoStore.demoParts = formattedDemoParts;

	if ( _.isEmpty( formattedDemoParts ) ) {
		return {};
	}
	return demoStore.demoParts;
}

async function getDemoPartsRemote() {
	try {
		const demoPartsUrl = _.get(
			window,
			[ 'kubioUtilsData', 'demo_parts_url' ],
			''
		);
		// const includeTestTemplates = _.get(
		// 	window,
		// 	['kubioUtilsData', 'include_test_templates'],
		// 	false
		// );
		// if (includeTestTemplates) {
		// 	try {
		// 		const url = new URL(demoPartsUrl);
		// 		url.searchParams.append('tests', 1);
		// 		demoPartsUrl = url.toString();
		// 	} catch (e) {
		// 		console.error(e);
		// 	}
		// }
		const result = await axios.get( demoPartsUrl );
		const demoParts = result?.data?.body || {};

		return demoParts;
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( e );
		return [];
	}
}

function formatDemoPartLabel( { title, slug, type } ) {
	if ( type === 'template' ) {
		switch ( slug ) {
			case 'index':
			case 'home':
				return __( 'Blog', 'kubio' );
			case 'search':
				return __( 'Search', 'kubio' );
			case 'single':
				return __( 'Post Page', 'kubio' );
			default:
				return title;
		}
	}
	return title;
}

function formatDemoPart( items, demoSlug ) {
	const demosBySlug = _.get( window, [ 'kubioUtilsData', 'demo_sites' ], {} );
	const currentDemoSite = _.get( demosBySlug, demoSlug );
	const previewFallBack = _.get( currentDemoSite, 'thumb', '' );

	const blogTemplatesWithPriority = [ 'index', 'home' ];

	const foundedBlogTemplates = [];
	const allowedTemplateSlugsForDirectImport =
		blogTemplatesWithPriority.concat( [ 'single', 'search', '404' ] );
	let filteredItems = items.filter( ( { slug, type } ) => {
		if ( type === 'template' ) {
			if ( blogTemplatesWithPriority.includes( slug ) ) {
				foundedBlogTemplates.push( slug );
			}
			return allowedTemplateSlugsForDirectImport.includes( slug );
		}

		//some templates still have the sample page. We should remove it as it not interest for the user
		if ( type === 'page' ) {
			if ( slug === 'sample-page' ) {
				return false;
			}
		}
		return true;
	} );

	/*
		If there are multiple templates for the blog: index, home, etc... we only leave the one with highest priority
	 */
	if ( foundedBlogTemplates.length > 1 ) {
		const sortedFoundedTemplates = blogTemplatesWithPriority.filter(
			( templateSlug ) => foundedBlogTemplates.includes( templateSlug )
		);

		//remove the element from the last position. Because it will remain in the final list
		sortedFoundedTemplates.pop();
		filteredItems = filteredItems.filter( ( { slug, type } ) => {
			if ( type === 'template' ) {
				const shouldRemove = sortedFoundedTemplates.includes( slug );
				return ! shouldRemove;
			}
			return true;
		} );
	}

	//we can use the content url path as unique identifier.
	const itemIndexByContentUrlPath = {};
	filteredItems.forEach( ( item, index ) => {
		itemIndexByContentUrlPath[ item.content_url_path ] = index;
	} );

	const sortedItems = _.sortBy( filteredItems, ( item ) => {
		if ( item.type === 'page' ) {
			return itemIndexByContentUrlPath[ item.content_url_path ];
		}

		//for pages we let them in the same order. Templates we order them manually by the array above
		const newIndex =
			100 + _.indexOf( allowedTemplateSlugsForDirectImport, item.slug );
		return newIndex;
	} );

	return sortedItems.map(
		( {
			content_url_path: contentUrlPath,
			id,
			preview_image_url: previewImageUrl,
			preview_image_url_full: previewImageUrlFull,
			page_preview_url: pagePreviewUrl,
			title,
			type,
			slug,
		} ) => {
			return {
				contentUrlPath,
				id,
				slug,
				//we combine data from two tables ( demo_pages and demo_templates) Because of that there could be id collisions
				uniqueId: generateId(),
				screenshot: previewImageUrl ? previewImageUrl : previewFallBack,
				screenshotFull: previewImageUrlFull
					? previewImageUrlFull
					: previewFallBack,
				label: formatPageLabel(
					formatDemoPartLabel( { title, slug, type } )
				),
				isPro: !! currentDemoSite?.is_pro,
				type,
				demoSiteSlug: demoSlug,
				pagePreviewUrl: getPreviewUrl( {
					pagePreviewUrl,
					currentDemoSite,
					type,
					slug,
				} ),
				categories: currentDemoSite?.categories || [],
			};
		}
	);
}
async function getDemoList() {
	if ( demoStore.demoSitesList ) {
		return demoStore.demoSitesList;
	}
	let demosBySlug = _.get( window, [ 'kubioUtilsData', 'demo_sites' ], null );
	if ( _.isEmpty( demosBySlug ) ) {
		demosBySlug = await getDemoListRemote();
	}
	if ( _.isEmpty( demosBySlug ) ) {
		return [];
	}

	/**
	 * Example
	  categories: ['fdsf']
	  is_pro: 0
	  kds_url: "http://static-assets.kubiobuilder.com.s3.us-west-2.amazonaws.com/demo-sites/local-catalin/financial-2/content.kds"
	  name: "Financial #2"
	  plugins: (2) [{…}, {…}]
	  preview: "http://localhost/kubio-dashboard-folder/colibri-projects/u1-c4e1d/www/financial-2"
	  slug: "financial-2"
	  thumb: "http://colibri-resources//templates-screenshots/financial-2/screenshot.jpg"
	  updated_at: {date: '2022-07-26 06:52:22.000000', timezone_type: 3, timezone: 'UTC'}
	 */
	const demoSites = Object.values( demosBySlug );

	const demoSitesList = demoSites.map(
		( {
			is_pro: isPro,
			name,
			thumb,
			categories,
			slug,
			preview,
			pro_template_slug: proTemplateSlug,
			plugins,
		} ) => {
			// if (!is_pro) {
			// 	categories.push('free');
			// }
			return {
				isPro: !! isPro,
				label: removeFreeProFromNames( name ),
				preview,
				screenshot: thumb,
				proTemplateSlug,
				categories,
				slug,
				plugins,
			};
		}
	);

	//I need to create the object from the demoSitesList array. Because I need to make changes to the object.
	const demoSitesListBySlug = _.keyBy( demoSitesList, 'slug' );
	//set relatedDemoSite
	demoSitesList.forEach( ( demoSite ) => {
		const { proTemplateSlug } = demoSite;
		if ( ! proTemplateSlug ) {
			return;
		}
		const proDemoSite = _.get( demoSitesListBySlug, proTemplateSlug );

		//maybe some of the paired tempaltes are set to testing mode so we would not find them
		if ( ! proDemoSite ) {
			return;
		}
		demoSite.relatedDemoSite = proDemoSite;
		proDemoSite.relatedDemoSite = demoSite;
	} );

	demoStore.demoSitesList = demoSitesList;
	demoStore.demoSitesListBySlug = demoSitesListBySlug;
	return demoStore.demoSitesList;
}

async function getDemoListRemote() {
	const demoSitesUrl = _.get(
		window,
		[ 'kubioUtilsData', 'demo_sites_url' ],
		null
	);
	if ( ! demoSitesUrl ) {
		return;
	}
	// const includeTestTemplates = _.get(
	// 	window,
	// 	['kubioUtilsData', 'include_test_templates'],
	// 	false
	// );
	// if (includeTestTemplates) {
	// 	try {
	// 		const url = new URL(demoSitesUrl);
	// 		url.searchParams.append('tests', 1);
	// 		demoSitesUrl = url.toString();
	// 	} catch (e) {
	// 		console.error(e);
	// 	}
	// }
	try {
		const result = await axios.get( demoSitesUrl );
		const demoSites = result?.data?.body || {};
		demoSites.forEach( ( demoSite ) => {
			const pluginsAsObject = _.get( demoSite, 'plugins', [] );
			const pluginsAsArray = [];
			_.each( pluginsAsObject, ( label, pluginName ) => {
				const slug = pluginName?.split( '/' )[ 0 ];
				pluginsAsArray.push( {
					label,
					slug,
				} );
			} );
			demoSite.plugins = pluginsAsArray;
		} );
		const demoSitesBySlug = _.keyBy( demoSites, 'slug' );
		_.set( window, [ 'kubioUtilsData', 'demo_sites' ], demoSitesBySlug );
		return demoSitesBySlug;
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( e );
	}
	return null;
}
const scrollToBlockId = ( clientId ) => {
	if ( ! clientId ) {
		return;
	}
	setTimeout( () => {
		const iframe = document.querySelector( '.kubio-iframe' );
		if ( iframe ) {
			const ownerDocument = iframe?.contentDocument;

			const node = ownerDocument?.querySelector(
				`[data-block="${ clientId }"]`
			);
			node?.scrollIntoView( { behavior: 'smooth' } );
		}
	}, 100 );
};

function removeFreeProFromNames( name = '' ) {
	name = name.replace( / (Free|Pro)/i, '' );
	name = name.trim();
	return name;
}

const dummyDiv = document.createElement( 'div' );
function convertHtmlEntitiesToString( text ) {
	dummyDiv.innerHTML = text;
	return dummyDiv.innerText;
}

function formatPageLabel( label ) {
	return startCase( convertHtmlEntitiesToString( label ) );
}

function capitalizeFirstLetter( string ) {
	return string.charAt( 0 ).toUpperCase() + string.slice( 1 );
}

function startCase( text ) {
	const parts = text.split( ' ' );
	return parts.map( ( part ) => capitalizeFirstLetter( part ) ).join( ' ' );
}

function getDemoPluginsStates() {
	return _.get( window, [ 'kubioUtilsData', 'plugins_states' ], {} );
}
function getPreviewUrl( { pagePreviewUrl, currentDemoSite, type, slug } ) {
	const replaceForSlugs = [ '404', 'search' ];
	if ( type === 'page' || ! replaceForSlugs.includes( slug ) ) {
		return pagePreviewUrl;
	}
	const homeUrl = currentDemoSite?.preview;
	switch ( slug ) {
		case '404':
			return `${ homeUrl }/404-page`;
		case 'search':
			return `${ homeUrl }?s="lorem"`;
	}
}
async function retrieveRemoteData() {
	await getDemoList();
	await getDemoParts();
}

//Make a call to load the demo sites and demo data when the page loads so everything is ready for the user
retrieveRemoteData();

export { getDemoParts, getDemoList, scrollToBlockId, getDemoPluginsStates };
