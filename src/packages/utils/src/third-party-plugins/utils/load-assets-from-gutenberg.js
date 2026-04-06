import { getBackendData, sleep } from '../../index';
import { addAction, doAction, removeAction } from '@wordpress/hooks';
import { resolveSelect } from '@wordpress/data';

import _, { isArray } from 'lodash';

const updatedByPlugin = {};
const loadAssetsFromGutenbergWhenEditorReady = ( {
	pluginIdString = '',
	pluginUrlString = '',
	onAssetsLoaded = _.noop,
	useCurrentPageForGutenbergUrl = false,
	onBeforeLogic = _.noop,
} = {} ) => {
	addAction(
		'kubio.editorIsReady',
		`kubio.editorIsReady.${ pluginIdString }`,
		() => {
			removeAction(
				'kubio.editorIsReady',
				`kubio.editorIsReady.${ pluginIdString }`
			);
			if ( updatedByPlugin[ pluginIdString ] ) {
				return;
			}
			updatedByPlugin[ pluginIdString ] = true;
			try {
				loadAssetsFromGutenberg( {
					pluginIdString,
					pluginUrlString,
					onAssetsLoaded,
					useCurrentPageForGutenbergUrl,
					onBeforeLogic,
				} );
			} catch ( e ) {
				console.error( e );
			}
		}
	);
};

const iframeClass = 'kubio-iframe-for-data-from-gutenberg';
const getGutenbergIframe = async ( url ) => {
	const iframe = document.createElement( 'iframe' );
	iframe.style.display = 'none';
	iframe.classList.add( iframeClass );

	let promiseResolve = null;
	const promise = new Promise( ( resolve ) => {
		promiseResolve = resolve;
	} );

	const onIframeLoaded = () => {
		promiseResolve?.( iframe );
	};

	iframe.addEventListener( 'load', onIframeLoaded );
	iframe.setAttribute( 'src', url );

	document.body.appendChild( iframe );

	return promise;
};

const onCleanupIframe = () => {
	const iframe = document.querySelector( `.${ iframeClass }` );
	if ( ! iframe ) {
		return;
	}
	iframe.parentNode.removeChild( iframe );
};
const loadAssetsFromGutenberg = async ( {
	pluginIdString,
	pluginUrlString = '',
	onAssetsLoaded = _.noop,
	useCurrentPageForGutenbergUrl = false,
	onBeforeLogic = _.noop,
} = {} ) => {
	let iframe;
	try {
		const gutenbergEditorUrl = await getDefaultEditorUrl( {
			useCurrentPageForGutenbergUrl,
			pluginUrlString,
		} );
		if ( ! gutenbergEditorUrl ) {
			return;
		}
		iframe = await getGutenbergIframe( gutenbergEditorUrl );
	} catch ( e ) {
		console.error( e );
		return;
	}
	if ( ! iframe ) {
		return;
	}
	onBeforeLogic( iframe );
	const iframeDocument = iframe?.contentWindow?.document;

	let linkNodes = iframeDocument.querySelectorAll(
		`link[href*="plugins/${ pluginUrlString }"][rel="stylesheet"]`
	);
	linkNodes = [ ...linkNodes ];
	const linkIdsInserted = [];
	const linkParentFragment = document.createDocumentFragment();
	linkNodes.forEach( ( linkNode ) => {
		const id = linkNode.getAttribute( 'id' );

		if ( id ) {
			if ( linkIdsInserted.includes( id ) ) {
				return;
			}
			linkIdsInserted.push( id );
		}
		const nodeString = linkNode.outerHTML;

		const range = document.createRange();
		const fragment = range.createContextualFragment( nodeString.trim() );
		linkParentFragment.appendChild( fragment );
	} );

	document.head.insertBefore( linkParentFragment, document.head.firstChild );

	const scriptAssetsIds = getScriptAssetsIds( {
		iframeDocument,
		pluginUrlString,
	} );

	let scriptNodes = iframeDocument.querySelectorAll( 'script' );
	scriptNodes = [ ...scriptNodes ];

	const scriptsWithId = [];
	// Loop through matches and create corresponding HTML elements
	scriptNodes.forEach( ( scriptNode ) => {
		const id = scriptNode.getAttribute( 'id' );
		const url = scriptNode.getAttribute( 'src' );
		const tagString = scriptNode.outerHTML;

		if ( id ) {
			scriptsWithId.push( {
				id,
				url,
				tagString,
			} );
		}
	} );

	//mark the scripts that have correct url or id
	scriptsWithId.forEach( ( item ) => {
		const { id, url, tagString } = item;
		const isUrlFromPlugin =
			url && url.includes( `plugins/${ pluginUrlString }` );

		//search in the list of ids from php, or check if the ids contains part of target plugin
		const isIdFromPlugin =
			id &&
			( id.includes( pluginIdString ) || scriptAssetsIds.includes( id ) );

		//search for scripts that have id using the plugin or url. Most of them will have correct url but scripts with content without url needs to look for id
		if ( isUrlFromPlugin || isIdFromPlugin ) {
			item.shouldLoad = true;
		}
	} );

	const scriptIdsThatLoadUsingIdOrUrl = scriptsWithId
		.filter( ( item ) => item.shouldLoad )
		.map( ( { id } ) => id );
	//search for extra inline scripts associated with main scripts
	scriptsWithId.forEach( ( item ) => {
		const { id } = item;
		//for inline scripts that are linked to our scripts
		if ( id.includes( '-extra' ) ) {
			const idWithoutExtra = id.replace( '-extra', '' );
			if ( scriptIdsThatLoadUsingIdOrUrl.includes( idWithoutExtra ) ) {
				item.shouldLoad = true;
			}
		}
	} );
	const scriptsStringsToAdd = [];
	//search for marked scripts and load them in order
	scriptsWithId.forEach( ( item ) => {
		const { shouldLoad, tagString } = item;
		if ( shouldLoad ) {
			scriptsStringsToAdd.push( tagString );
		}
	} );

	loadScriptsInOrder( scriptsStringsToAdd, onAssetsLoaded );
};

const getScriptAssetsIds = ( { iframeDocument, pluginUrlString } ) => {
	const iframeWindow =
		iframeDocument.defaultView || iframeDocument.parentWindow;
	const assetsList =
		iframeWindow?.kubioThirdParthyPluginsAssets?.[ pluginUrlString ] || {};

	let handles = [];
	if ( isArray( assetsList ) ) {
		handles = assetsList;
	}
	if ( _.isObject( assetsList ) && ! _.isEmpty( assetsList ) ) {
		handles = Object.values( assetsList );
	}
	const ids = handles.map( ( handle ) => `${ handle }-js` );

	return ids;
};
const getDefaultEditorUrl = async ( {
	useCurrentPageForGutenbergUrl = false,
	pluginUrlString = '',
} ) => {
	if ( useCurrentPageForGutenbergUrl ) {
		const url = await getDefaultEditorForCurrentPageUrl( pluginUrlString );
		return url;
	}

	return getDefaultEditorNewPageUrl( pluginUrlString );
};

const getDefaultEditorNewPageUrl = ( pluginUrlString = null ) => {
	const adminUrl = getBackendData( 'admin_url' );
	try {
		const gutenbergEditorUrl = new URL( `${ adminUrl }/post-new.php` );
		const searchParams = gutenbergEditorUrl.searchParams;
		searchParams.append( 'post_type', 'page' );
		if ( pluginUrlString ) {
			searchParams.append(
				'kubio-get-3rd-party-plugin-assets',
				pluginUrlString
			);
		}
		return gutenbergEditorUrl.toString();
	} catch ( e ) {
		console.error( e );
	}
	return null;
};

const getDefaultEditorForCurrentPageUrl = async ( pluginUrlString = null ) => {
	const { getPage } = resolveSelect( 'kubio/edit-site' ) || {};
	const page = await getPage?.();
	const context = page?.context;
	const pageId = context?.postId;
	const currentPostType = context?.postType;

	//if the current page is not a page or post get the id of a random page to get the assets from that page
	if ( ! [ 'post', 'page' ].includes( currentPostType ) ) {
		return null;
	}
	const adminUrl = getBackendData( 'admin_url' );
	try {
		const gutenbergEditorUrl = new URL( `${ adminUrl }/post.php` );
		const searchParams = gutenbergEditorUrl.searchParams;
		searchParams.append( 'post', pageId );
		searchParams.append( 'action', 'edit' );
		searchParams.append( 'kubio-edit', 'default-editor' );
		if ( pluginUrlString ) {
			searchParams.append(
				'kubio-get-3rd-party-plugin-assets',
				pluginUrlString
			);
		}
		return gutenbergEditorUrl.toString();
	} catch ( e ) {
		console.error( e );
	}

	return null;
};
const assetsThatShouldNotLoad = [
	'underscore-js',
	'jquery-core-js',
	'jquery-migrate-js',
];
const loadScriptsInOrder = async ( scriptsToAdd, onAssetsLoaded ) => {
	if ( ! scriptsToAdd.length ) {
		onAssetsLoaded();
		setTimeout( () => {
			onCleanupIframe();
		}, 10000 );

		return;
	}

	const [ scriptElementText, ...remainingScripts ] = scriptsToAdd;

	const range = document.createRange();
	const fragment = range.createContextualFragment( scriptElementText.trim() );

	const scriptElement = fragment.firstChild;
	const hasSrc = scriptElement.hasAttribute( 'src' );
	const id = scriptElement.getAttribute( 'id' );
	if ( assetsThatShouldNotLoad.includes( id ) ) {
		loadScriptsInOrder( remainingScripts, onAssetsLoaded );
		return;
	}
	const oldDataNode = document.body.querySelector( `#${ id }` );
	if ( oldDataNode ) {
		loadScriptsInOrder( remainingScripts, onAssetsLoaded );
		return;
	}
	if ( hasSrc ) {
		scriptElement.onload = () =>
			loadScriptsInOrder( remainingScripts, onAssetsLoaded );
	}
	//doAction(`kubio.loadAssetsFromGuteberg.before${id}`);
	document.body.appendChild( fragment );
	if ( ! hasSrc ) {
		await loadScriptsInOrder( remainingScripts, onAssetsLoaded );
	}
};
export {
	loadAssetsFromGutenbergWhenEditorReady,
	loadAssetsFromGutenberg,
	getDefaultEditorForCurrentPageUrl,
};
