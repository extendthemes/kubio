import _ from 'lodash';
import axios from 'axios';

/*
We use a js object instead of state to save value even if the component are remounted. Did not create a redux store
because I only needed some objects . This could be transformed into an redux store but i kept it as an object for performance
reasons
 */
const demoStore = {
	demoParts: null,
	demoSitesList: null,
	demoSitesListBySlug: null,
	demoPartsContentById: {
		pages: {},
		templates: {},
		templateParts: {},
		globalData: {},
	},
};

function setDemoSitesStructure() {}

function setDemoPartsStructure( demoPartsByDemoSite ) {
	_.each( demoPartsByDemoSite, ( demoParts ) => {
		demoParts.forEach( ( demoPart ) => {
			const type = demoPart?.type;
			if ( type === 'page' ) {
				updateDemoPartPageStructure( demoPart );
			} else {
				updateDemoPartTemplateStructure( demoPart );
			}
		} );
	} );
}

function updateDemoPartPageStructure( demoPage ) {
	const data = {
		templateId: demoPage?.template?.id,
		globalDataId: demoPage?.globalData?.id,
		contentUrlPath: demoPage.content_url_path,
		content: null,
	};
	const globalData = demoPage.globalData;
	if ( globalData ) {
		data.globalDataId = globalData?.id;
	}
	_.set( demoStore, [ 'demoPartsContentById', 'pages', demoPage.id ], data );
	updateDemoPartGlobalDataStructure( globalData );
}

function updateDemoPartTemplateStructure( demoTemplate ) {
	const path = [ 'demoPartsContentById', 'templates', demoTemplate.id ];
	const templateParts = _.get( demoTemplate, 'templateParts', [] );
	templateParts.forEach( ( templatePart ) => {
		updateDemoPartTemplatePartStructure( templatePart );
	} );

	const globalData = demoTemplate?.globalData;
	updateDemoPartGlobalDataStructure();
	if ( _.get( demoStore, path ) ) {
		return;
	}

	const data = {
		templatePartsIds: templateParts.map( ( item ) => item.id ),
		contentUrlPath: demoTemplate.content_url_path,
		content: null,
	};
	if ( globalData ) {
		data.globalDataId = globalData?.id;
	}
	_.set( demoStore, path, data );
}
function updateDemoPartTemplatePartStructure( demoTemplatePat ) {
	const path = [
		'demoPartsContentById',
		'templateParts',
		demoTemplatePat.id,
	];
	if ( _.get( demoStore, path ) ) {
		return;
	}
	const data = {
		area: demoTemplatePat.area,
		contentUrlPath: demoTemplatePat.content_url_path,
		content: null,
	};

	_.set( demoStore, path, data );
}

function updateDemoPartGlobalDataStructure( globalData ) {
	if ( ! globalData ) {
		return;
	}
	const path = [ 'demoPartsContentById', 'globalData', globalData.id ];
	if ( _.get( demoStore, path ) ) {
		return;
	}
	const data = {
		contentUrlPath: globalData.content_url_path,
		content: null,
	};

	_.set( demoStore, path, data );
}

async function retrievePageContent( pageId ) {
	const path = [ 'demoPartsContentById', 'pages', pageId ];
	const pageData = _.get( demoStore, path );
	const pageContent = await getPageContent( pageId );
	const globalDataId = pageData?.globalDataId;
	const globalDataContent = await getGlobalContent( globalDataId );

	let result = {
		page: pageContent,
		globalData: globalDataContent,
	};

	//do a deep clone in case someone modifies the content directly
	result = _.cloneDeep( result );

	return result;
}

async function retrieveTemplateAndTemplateParts(
	templateId,
	withGlobalData = true
) {
	const path = [ 'demoPartsContentById', 'templates', templateId ];
	const templateData = _.get( demoStore, path );
	const templatePartsIds = _.get( templateData, 'templatePartsIds', [] );
	const templateContent = await getTemplateContent( templateId );
	const templatePartsContent = await Promise.all(
		templatePartsIds.map( async ( templatePartId ) => {
			const area = _.get( demoStore, [
				'demoPartsContentById',
				'templateParts',
				templatePartId,
				'area',
			] );
			const content = await getTemplatePartContent( templatePartId );
			return {
				area,
				content,
			};
		} )
	);
	let result = {
		template: templateContent,
		templateParts: templatePartsContent,
	};
	if ( withGlobalData ) {
		const globalDataId = templateData?.globalDataId;
		const globalDataContent = await getGlobalContent( globalDataId );
		result.globalData = globalDataContent;
	}

	result = _.cloneDeep( result );

	return result;
}

/**
 * This is used for demo parts. ItemId is the id property. The id is counted separatelly for pages and templates because
 * there are two tables in the database.
 *
 * @param {number|string} itemId
 */
async function getPageContent( itemId ) {
	return getContent( itemId, 'pages' );
}
async function getTemplateContent( itemId ) {
	return getContent( itemId, 'templates' );
}
async function getTemplatePartContent( itemId ) {
	return getContent( itemId, 'templateParts' );
}
async function getGlobalContent( itemId ) {
	return getContent( itemId, 'globalData' );
}

async function getGlobalContentByDemoPart( demoPart ) {
	const type = demoPart?.type;
	const id = demoPart?.id;
	const typePath = type === 'page' ? 'pages' : 'templates';
	const path = [ 'demoPartsContentById', typePath, id ];
	const demoPartData = _.get( demoStore, path );

	return getGlobalContent( demoPartData?.globalDataId );
}

async function getContent( itemId, type ) {
	const data = _.get( demoStore, [ 'demoPartsContentById', type, itemId ] );
	let content = data?.content;
	if ( ! content ) {
		const contentPath = data?.contentUrlPath;
		if ( ! contentPath ) {
			return;
		}
		try {
			const response = await axios.get( contentPath );
			content = response?.data;
			data.content = content;
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.error( e );
		}
	} else {
		//sleep a little to let the modal close before we parse the data
		await sleep( 10 );
	}

	return content;
}

function sleep( time ) {
	return new Promise( ( resolve ) =>
		setTimeout( () => {
			resolve();
		}, time )
	);
}

const getPageById = ( id ) => {
	return _.get( demoStore, [ 'demoPartsContentById', 'pages', id ] );
};

const getDemoSiteBySlug = ( slug ) => {
	return _.get( demoStore, [ 'demoSitesListBySlug', slug ] );
};

export {
	demoStore,
	setDemoPartsStructure,
	getPageContent,
	retrievePageContent,
	retrieveTemplateAndTemplateParts,
	getPageById,
	setDemoSitesStructure,
	getDemoSiteBySlug,
	getGlobalContent,
	getGlobalContentByDemoPart,
};
