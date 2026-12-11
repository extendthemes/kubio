import { resolveSelect } from '@wordpress/data';
import { addAction, removeAction } from '@wordpress/hooks';
import { getBackendData } from '../../index';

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
				// eslint-disable-next-line no-console
				console.error( e );
			}
		}
	);
};

/**
 * Fetch an admin page and parse it into an inert document.
 *
 * @param {string} url
 * @return {Promise<Document|null>} The parsed document.
 */
const fetchDocument = async ( url ) => {
	const response = await fetch( url, {
		credentials: 'same-origin',
		redirect: 'follow',
		headers: { Accept: 'text/html' },
	} );

	if ( ! response.ok ) {
		throw new Error(
			`Could not fetch editor assets page (${ response.status })`
		);
	}

	const html = await response.text();

	// Documents produced by DOMParser are inert: scripts do not run, images and
	// stylesheets are not fetched. Exactly what we want.
	return new window.DOMParser().parseFromString( html, 'text/html' );
};

const loadAssetsFromGutenberg = async ( {
	pluginIdString,
	pluginUrlString = '',
	onAssetsLoaded = _.noop,
	useCurrentPageForGutenbergUrl = false,
	onBeforeLogic = _.noop,
} = {} ) => {
	let sourceDocument;

	try {
		const gutenbergEditorUrl = await getDefaultEditorUrl( {
			useCurrentPageForGutenbergUrl,
			pluginUrlString,
		} );
		if ( ! gutenbergEditorUrl ) {
			return;
		}
		sourceDocument = await fetchDocument( gutenbergEditorUrl );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( e );
		// Never leave the caller hanging: the install UI waits on this callback.
		onAssetsLoaded( e );
		return;
	}

	if ( ! sourceDocument ) {
		onAssetsLoaded( new Error( 'Empty assets document' ) );
		return;
	}

	onBeforeLogic( sourceDocument );

	/* --- stylesheets ---------------------------------------------------- */

	const linkNodes = [
		...sourceDocument.querySelectorAll(
			`link[href*="plugins/${ pluginUrlString }"][rel="stylesheet"]`
		),
	];

	const linkIdsInserted = [];
	const linkParentFragment = document.createDocumentFragment();

	linkNodes.forEach( ( linkNode ) => {
		const id = linkNode.getAttribute( 'id' );

		if ( id ) {
			if ( linkIdsInserted.includes( id ) ) {
				return;
			}
			linkIdsInserted.push( id );

			// Already present in this document — skip it.
			if ( document.getElementById( id ) ) {
				return;
			}
		}

		const range = document.createRange();
		const fragment = range.createContextualFragment(
			linkNode.outerHTML.trim()
		);
		linkParentFragment.appendChild( fragment );
	} );

	document.head.insertBefore( linkParentFragment, document.head.firstChild );

	/* --- scripts -------------------------------------------------------- */

	const scriptAssetsIds = getScriptAssetsIds( {
		sourceDocument,
		pluginUrlString,
	} );

	const scriptNodes = [ ...sourceDocument.querySelectorAll( 'script' ) ];

	const scriptsWithId = [];
	scriptNodes.forEach( ( scriptNode ) => {
		const id = scriptNode.getAttribute( 'id' );
		const url = scriptNode.getAttribute( 'src' );

		if ( id ) {
			scriptsWithId.push( {
				id,
				url,
				tagString: scriptNode.outerHTML,
			} );
		}
	} );

	// Mark the scripts that belong to the target plugin, by URL or by handle.
	scriptsWithId.forEach( ( item ) => {
		const { id, url } = item;
		const isUrlFromPlugin =
			url && url.includes( `plugins/${ pluginUrlString }` );
		const isIdFromPlugin =
			id &&
			( id.includes( pluginIdString ) || scriptAssetsIds.includes( id ) );

		if ( isUrlFromPlugin || isIdFromPlugin ) {
			item.shouldLoad = true;
		}
	} );

	const markedIds = scriptsWithId
		.filter( ( item ) => item.shouldLoad )
		.map( ( { id } ) => id );

	// WordPress prints companion inline scripts as <handle>-before, -after,
	// -extra and -translations. The old code only picked up -extra, which is why
	// localized data and translations occasionally went missing.
	const INLINE_SUFFIXES = [ '-before', '-after', '-extra', '-translations' ];

	scriptsWithId.forEach( ( item ) => {
		if ( item.shouldLoad ) {
			return;
		}
		const suffix = INLINE_SUFFIXES.find( ( candidate ) =>
			item.id.endsWith( candidate )
		);
		if ( ! suffix ) {
			return;
		}
		if ( markedIds.includes( item.id.slice( 0, -suffix.length ) ) ) {
			item.shouldLoad = true;
		}
	} );

	const scriptsStringsToAdd = scriptsWithId
		.filter( ( item ) => item.shouldLoad )
		.map( ( item ) => item.tagString );

	loadScriptsInOrder( scriptsStringsToAdd, onAssetsLoaded );
};

/**
 * The handle list is printed as an inline script on the fetched page. Since the
 * page is never executed, evaluate just that one snippet in an isolated
 * function scope and read the value back out.
 *
 * @param {{sourceDocument: Document, pluginUrlString: string}} args
 * @return {string[]} Script handle ids.
 */
const getScriptAssetsIds = ( { sourceDocument, pluginUrlString } ) => {
	const VAR_NAME = 'kubioThirdParthyPluginsAssets';

	const inlineScript = [
		...sourceDocument.querySelectorAll( 'script' ),
	].find( ( node ) => ! node.src && node.textContent.includes( VAR_NAME ) );

	let allAssets = {};

	if ( inlineScript ) {
		try {
			// eslint-disable-next-line no-new-func
			allAssets =
				new Function(
					`${ inlineScript.textContent };
					 return typeof ${ VAR_NAME } !== 'undefined' ? ${ VAR_NAME } : {};`
				)() || {};
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.error( e );
			allAssets = {};
		}
	}

	const assetsList = allAssets?.[ pluginUrlString ] || {};

	let handles = [];
	if ( isArray( assetsList ) ) {
		handles = assetsList;
	}
	if ( _.isObject( assetsList ) && ! _.isEmpty( assetsList ) ) {
		handles = Object.values( assetsList );
	}

	return handles.map( ( handle ) => `${ handle }-js` );
};

const getDefaultEditorUrl = async ( {
	useCurrentPageForGutenbergUrl = false,
	pluginUrlString = '',
} ) => {
	if ( useCurrentPageForGutenbergUrl ) {
		return getDefaultEditorForCurrentPageUrl( pluginUrlString );
	}

	return getDefaultEditorNewPageUrl( pluginUrlString );
};

const getDefaultEditorNewPageUrl = ( pluginUrlString = null ) => {
	const adminUrl = getBackendData( 'admin_url' );
	try {
		const gutenbergEditorUrl = new URL( `${ adminUrl }/edit.php` );
		const searchParams = gutenbergEditorUrl.searchParams;
		if ( pluginUrlString ) {
			searchParams.append(
				'kubio-get-3rd-party-plugin-assets',
				pluginUrlString
			);
		}
		return gutenbergEditorUrl.toString();
	} catch ( e ) {
		// eslint-disable-next-line no-console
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
		// eslint-disable-next-line no-console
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
		return;
	}

	const [ scriptElementText, ...remainingScripts ] = scriptsToAdd;

	const range = document.createRange();
	const fragment = range.createContextualFragment( scriptElementText.trim() );

	const scriptElement = fragment.firstChild;
	const id = scriptElement.getAttribute( 'id' );

	if ( id && assetsThatShouldNotLoad.includes( id ) ) {
		loadScriptsInOrder( remainingScripts, onAssetsLoaded );
		return;
	}

	if ( id && document.getElementById( id ) ) {
		loadScriptsInOrder( remainingScripts, onAssetsLoaded );
		return;
	}

	const hasSrc = scriptElement.hasAttribute( 'src' );
	if ( hasSrc ) {
		// A failed request used to stall the whole chain forever.
		const next = _.once( () =>
			loadScriptsInOrder( remainingScripts, onAssetsLoaded )
		);
		scriptElement.onload = next;
		scriptElement.onerror = () => {
			// eslint-disable-next-line no-console
			console.error(
				`Failed to load asset: ${ id || scriptElement.src }`
			);
			next();
		};
	}

	document.body.appendChild( fragment );

	if ( ! hasSrc ) {
		await loadScriptsInOrder( remainingScripts, onAssetsLoaded );
	}
};

export {
	getDefaultEditorForCurrentPageUrl,
	loadAssetsFromGutenberg,
	loadAssetsFromGutenbergWhenEditorReady,
};
