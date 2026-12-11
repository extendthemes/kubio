import { addAction } from '@wordpress/hooks';
import cssobjCore from 'cssobj-core';
import {
	get,
	isArray,
	isEmpty,
	isFunction,
	isObject,
	isUndefined,
	merge,
	noop,
	omit,
	uniq,
} from 'lodash';
import isEqual from 'react-fast-compare';
import { LodashBasic } from './core/lodash-basic';
import cssobjKubioCSSOM from './cssobj/cssobj-plugin-cssom';
import pluginGenCSS from './cssobj/cssobj-plugin-gencss';
import * as Media from './medias';

// the longest a sheet update waits for the style answers still in flight ( scheduleUpdateRules )
const UPDATE_WAIT_CAP = 300;

const documentAddDisableTransitionClasses = ( document ) => {
	if ( document.querySelector( '#kubio-global-transition-disabled' ) ) {
		return;
	}

	const style = document.createElement( 'style' );
	document.head.appendChild( style );
	style.id = 'kubio-global-transition-disabled';

	const selectors = [
		'.h-ui-disable-transitions:not(.h-ui-allow-transitions)',
		'.h-ui-disable-transitions *:not(.h-ui-allow-transitions)',
		// on a block wrapper ( a switched section, editor mute-transitions-while-styling.js ): React rewrites its class
		'[data-kubio-no-transitions]',
		'[data-kubio-no-transitions] *',
	].join( ',' );

	// 0s: a unitless 0 is not a time, the declaration was dropped
	const props = [
		'transition:unset',
		'transition-duration: 0s !important',
		'transition-delay: 0s !important',
	].join( ';' );
	style.textContent = `${ selectors } { ${ props } }`;
};

const STYLE_REF_ATTRIBUTE = 'data-kubio-style-ref';
const STYLE_REF_SELECTOR = `[${ STYLE_REF_ATTRIBUTE }]`;

// per document: the cached order and the observer that drops it
const styleRefsOrderByDocument = new WeakMap();

const readStyleRefsOrder = ( document ) => [
	...new Set(
		[ ...document.querySelectorAll( STYLE_REF_SELECTOR ) ].map( ( e ) =>
			e.getAttribute( STYLE_REF_ATTRIBUTE )
		)
	),
];

const hasStyleRefNode = ( nodes ) => {
	for ( const node of nodes ) {
		if (
			node.nodeType === 1 &&
			( node.matches( STYLE_REF_SELECTOR ) ||
				node.querySelector( STYLE_REF_SELECTOR ) )
		) {
			return true;
		}
	}
	return false;
};

const styleRefsOrderChanged = ( mutations ) =>
	mutations.some(
		( mutation ) =>
			mutation.type === 'attributes' ||
			hasStyleRefNode( mutation.addedNodes ) ||
			hasStyleRefNode( mutation.removedNodes )
	);

/**
 * The styleRefs in the document order, so the shared and dynamic rules follow the blocks position. Every registry
 * renders into its document ( the canvas, the posts query copies, the previews ), so the document holds the order.
 * Cached per document: a MutationObserver drops the cache when an element with a styleRef is added, removed or moved,
 * or its styleRef changes ( the order was read 6 times per rules update, from the registry and the whole document ).
 *
 * @param {Document} document
 * @return {string[]} The styleRefs, in the document order
 */
const getStyleRefsOrder = ( document ) => {
	// the styles worker has no DOM ( its document is a stub ) and no MutationObserver
	if ( ! window.MutationObserver || ! document?.documentElement ) {
		return readStyleRefsOrder( document );
	}

	let cache = styleRefsOrderByDocument.get( document );
	if ( ! cache ) {
		cache = { order: null };
		cache.observer = new window.MutationObserver( ( mutations ) => {
			if ( cache.order && styleRefsOrderChanged( mutations ) ) {
				cache.order = null;
			}
		} );
		cache.observer.observe( document.documentElement, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: [ STYLE_REF_ATTRIBUTE ],
		} );
		styleRefsOrderByDocument.set( document, cache );
	}

	// the records are delivered in a microtask: a block mounted in this same task is taken into account now
	if (
		cache.order &&
		styleRefsOrderChanged( cache.observer.takeRecords() )
	) {
		cache.order = null;
	}

	if ( ! cache.order ) {
		cache.order = readStyleRefsOrder( document );
	}

	return cache.order;
};

const addRulesOrder = ( rules, nesting = 0, ruleIndex = 0 ) => {
	const result = {};

	if ( ! isObject( rules ) ) {
		return rules;
	}

	Object.keys( rules ).forEach( ( key, index ) => {
		const rule = rules[ key ];

		if ( isObject( rule ) ) {
			result[ key ] = {
				$order: ruleIndex + 1000000 + nesting * 1000 + index,
				...addRulesOrder( rules[ key ], nesting++, ruleIndex ),
			};
		} else {
			result[ key ] = rule;
		}
	} );

	return result;
};

function cssobj( obj, config, state ) {
	config = config || {};

	config.plugins = config.plugins || [];
	config.plugins.push( pluginGenCSS() );

	const local = config.local;

	if ( ! local ) {
		config.local = { space: '' };
	} else {
		config.local = LodashBasic.isObject( local ) ? local : {};
	}

	if ( config.cssom ) {
		config.plugins = [].concat(
			config.plugins || [],
			cssobjKubioCSSOM( config.cssom )
		);
	}

	return cssobjCore( config )( obj, state );
}

const ELEMENT_KEY = 'name';

class StyleManager {
	constructor( options ) {
		const ownerDocument = options.document || window.document;
		this._document = ownerDocument;

		if ( ownerDocument && ownerDocument.defaultView ) {
			this.init( options );
		} else {
			ownerDocument?.defaultView?.addEventListener(
				'DOMContentLoaded',
				() => {
					this.init( options );
				}
			);
		}
	}

	init( options ) {
		const sheets = {};
		const mediasById = get( options, 'mediasById', {} );

		const render = get( options, 'render', true );
		const ownerDocument = options.document || window.document;

		ownerDocument.body.parentElement.id = 'kubio';

		const globalStyle = merge( {}, options.globalStyles );

		const availableSheets = options.availableSheets || [
			'global',
			'shared',
			'local',
			'dynamic',
		];

		this.availableSheets = availableSheets;

		this.dirtySheets = [];

		if ( render ) {
			documentAddDisableTransitionClasses( ownerDocument );
		}

		Object.keys( mediasById ).forEach( ( media ) => {
			sheets[ media ] = {};
			availableSheets.forEach( ( part ) => {
				const query = mediasById[ media ].query;
				const cssObjOptions = {
					local: false,
				};

				if ( render ) {
					const styleId = 'kubio-style-' + media + '-' + part;
					const style = ownerDocument.createElement( 'style' );
					style.setAttribute( 'id', styleId );

					// remove existing styles
					ownerDocument.querySelector( `#${ styleId }` )?.remove();

					ownerDocument.head.appendChild( style );

					cssObjOptions.cssom = {
						id: styleId,
						append: true,
						document: ownerDocument,
						beforePatch: () => {},
						afterPatch: () => {},
					};
				}

				const obj = cssobj( {}, cssObjOptions );

				if ( query && render ) {
					// eslint-disable-next-line no-undef
					if ( ! ownerDocument.isSameNode( top.document ) ) {
						obj.cssdom.setAttribute(
							'media',
							query.replace( '@media ', '' )
						);
					}
				}

				sheets[ media ][ part ] = obj;
			} );
		} );

		sheets.desktop.global.update( globalStyle );

		this.sheets = sheets;
		this.rulesBySharedRef = new Map();
		this.rulesByLocalId = new Map();
		this.globalRulesById = new Map();
		this.dynamicRulesBySharedRef = new Map();
		this.mediasById = mediasById;
	}

	get document() {
		return this._document;
	}

	get sheets() {
		return this._sheets;
	}

	set sheets( value ) {
		this._sheets = value;
	}

	editorIsInTopFrame() {
		return this.document.isSameNode( top.document );
	}

	setActiveMedia( media ) {
		const prevMedia = this.activeMedia ?? 'desktop';
		this.activeMedia = media;

		if ( prevMedia && prevMedia !== media ) {
			this.forceUpdate();
		}

		Object.keys( this.sheets ).forEach( ( device ) => {
			if ( device === 'desktop' ) {
				return;
			}

			Object.keys( this.sheets[ device ] ).forEach( ( type ) => {
				let disabled = false;
				if ( this.editorIsInTopFrame() ) {
					// the styling is in the same frame as the editor
					disabled = device !== media;
				}

				this.sheets[ device ][ type ].toggleDisable( disabled );
			} );
		} );
	}

	forceUpdate( options = {} ) {
		this.dirtySheets = [ 'global', 'shared', 'local', 'dynamic' ];
		this.hasPendingChanges = true;
		this.updateRules( {
			...options,
			forced: true,
		} );
	}

	/**
	 * Batches the sheet updates - many blocks finish rendering their style at once ( e.g. on editor load )
	 * and each updateRules call rebuilds the whole dirty sheets. The callbacks are called after the update.
	 *
	 * Properties are prefixed with `_` so they are not copied when an instance inherits the parent rules.
	 *
	 * @param {Function} callback
	 * @param {Object}   options
	 * @param {Function} options.waitWhile while it returns true the update waits ( up to UPDATE_WAIT_CAP )
	 */
	scheduleUpdateRules( callback, { waitWhile = null } = {} ) {
		this._scheduledCallbacks = this._scheduledCallbacks || [];

		if ( callback ) {
			this._scheduledCallbacks.push( callback );
		}

		if ( waitWhile ) {
			this._scheduledWaitWhile = waitWhile;
		}

		if ( this._updateScheduled ) {
			return;
		}

		this._updateScheduled = true;
		const scheduledAt = Date.now();

		const nextFrame = ( fn ) => {
			// requestAnimationFrame does not run in hidden tabs
			if ( window.requestAnimationFrame && ! window.document.hidden ) {
				window.requestAnimationFrame( fn );
			} else {
				setTimeout( fn, 16 );
			}
		};

		const run = () => {
			// more style answers on their way ( e.g. the blocks of a switched section ): one update when they all
			// landed, not one per answer, up to UPDATE_WAIT_CAP
			if (
				this._scheduledWaitWhile?.() &&
				Date.now() - scheduledAt < UPDATE_WAIT_CAP
			) {
				nextFrame( run );
				return;
			}

			this._updateScheduled = false;
			this._scheduledWaitWhile = null;
			const callbacks = this._scheduledCallbacks.splice( 0 );
			this.updateRules( {} );
			callbacks.forEach( ( cb ) => cb() );
		};

		nextFrame( run );
	}

	/**
	 * Rebuilds the sheets ordered by the blocks position ( shared and dynamic ) without new rules,
	 * e.g. a block was moved and remounted - its rules must follow the new position.
	 */
	scheduleOrderUpdate() {
		this.dirtySheets.push( 'shared', 'dynamic' );
		this.hasPendingChanges = true;
		this.scheduleUpdateRules();
	}

	/**
	 * Keeps the style renders already sent for this document, by key, so the same style is not rendered again
	 * ( e.g. when a block is remounted ). The value is the render promise.
	 *
	 * @return {Map} The renders cache
	 */
	getRendersCache() {
		this._rendersCache = this._rendersCache || new Map();
		return this._rendersCache;
	}

	/**
	 * Forgets the renders already sent whose key matches, so the same block mounted again ( undo, a remount ) renders
	 * its style again once its rules were removed.
	 *
	 * @param {Function} matches Gets a render key
	 */
	_forgetRenders( matches ) {
		if ( ! this._rendersCache ) {
			return;
		}
		Array.from( this._rendersCache.keys() ).forEach( ( key ) => {
			if ( matches( key ) ) {
				this._rendersCache.delete( key );
			}
		} );
	}

	/**
	 * A styleRef's rules are held while a block of the document uses it ( useBlockCss ) and dropped with the last one:
	 * the rules of every styleRef a session had seen stayed for good, so every insert re-rendered all of them and the
	 * editor got slower with each one. Shared styleRefs are counted: dropped only when no block holds them.
	 *
	 * @param {string} sharedStyleRef
	 */
	retainStyleRef( sharedStyleRef ) {
		if ( isUndefined( sharedStyleRef ) ) {
			return;
		}
		this._refCounts = this._refCounts || new Map();
		this._refCounts.set(
			sharedStyleRef,
			( this._refCounts.get( sharedStyleRef ) || 0 ) + 1
		);
	}

	/**
	 * @param {string} sharedStyleRef
	 */
	releaseStyleRef( sharedStyleRef ) {
		const counts = this._refCounts;
		if ( ! counts || ! counts.has( sharedStyleRef ) ) {
			return;
		}
		const left = counts.get( sharedStyleRef ) - 1;
		if ( left > 0 ) {
			counts.set( sharedStyleRef, left );
			return;
		}
		counts.delete( sharedStyleRef );

		const sharedKeyStart = `${ sharedStyleRef }|`;
		const dynamicKeyPart = `"styleRef":${ JSON.stringify(
			sharedStyleRef
		) }`;
		this._forgetRenders(
			( key ) =>
				key.startsWith( sharedKeyStart ) ||
				key.includes( dynamicKeyPart )
		);

		if ( this.rulesBySharedRef.delete( sharedStyleRef ) ) {
			this.hasPendingChanges = true;
			this.dirtySheets.push( 'shared' );
		}
		if ( this.dynamicRulesBySharedRef.delete( sharedStyleRef ) ) {
			this.hasPendingChanges = true;
			this.dirtySheets.push( 'dynamic' );
		}
	}

	/**
	 * A block's own ( local ) rules dropped when it leaves the document.
	 *
	 * @param {string} localStyleId
	 */
	removeLocalRules( localStyleId ) {
		this._forgetRenders( ( key ) => key.includes( `|${ localStyleId }|` ) );
		if ( this.rulesByLocalId.delete( localStyleId ) ) {
			this.hasPendingChanges = true;
			this.dirtySheets.push( 'local' );
		}
	}

	updateSharedRules( sharedStyleRef, cssByMedia ) {
		if (
			! isUndefined( sharedStyleRef ) &&
			! isEqual( this.rulesBySharedRef.get( sharedStyleRef ), cssByMedia )
		) {
			this.rulesBySharedRef.set( sharedStyleRef, cssByMedia );
			this.hasPendingChanges = true;
			this.dirtySheets.push( 'shared' );
		}
	}

	updateLocalRules( localStyleId, cssByMedia ) {
		if (
			! isUndefined( localStyleId ) &&
			! isEqual( this.rulesByLocalId.get( localStyleId ), cssByMedia )
		) {
			this.rulesByLocalId.set( localStyleId, cssByMedia );
			this.hasPendingChanges = true;
			this.dirtySheets.push( 'local' );
		}
	}

	updateDynamicRules( sharedStyleRef, cssByMedia ) {
		if (
			! isUndefined( sharedStyleRef ) &&
			! isEqual(
				this.dynamicRulesBySharedRef.get( sharedStyleRef ),
				cssByMedia
			)
		) {
			this.dynamicRulesBySharedRef.set( sharedStyleRef, cssByMedia );
			this.hasPendingChanges = true;

			this.dirtySheets.push( 'dynamic' );
			if ( sharedStyleRef === 'global' ) {
				this.dirtySheets.push( 'global' );
			}
		}
	}

	updateGlobalRules( id, cssByMedia ) {
		if ( ! isEqual( this.globalRulesById.get( id ), cssByMedia ) ) {
			this.globalRulesById.set( id, cssByMedia );
			this.hasPendingChanges = true;
			this.dirtySheets.push( 'global' );
		}
	}

	/**
	 *
	 * @param {Map}    rules
	 * @param {string} media
	 * @param {string} sheetType
	 * @return {Object} Returns ordered rules
	 */
	mapRules( rules, media, sheetType ) {
		let keys = [ ...rules.keys( rules ) ];

		if ( sheetType === 'shared' || sheetType === 'dynamic' ) {
			const order = getStyleRefsOrder( this.document );
			keys = [ ...new Set( [ ...order, ...keys ] ) ];
		}

		const orderedRules = {};

		keys.forEach( ( key, index ) => {
			const keyRules = rules.get( key )?.[ media ];

			if ( isEmpty( keyRules ) ) {
				return;
			}

			Object.keys( keyRules ).forEach( ( rootSelector ) => {
				orderedRules[ rootSelector ] =
					orderedRules[ rootSelector ] || {};

				if ( isEmpty( keyRules[ rootSelector ] ) ) {
					return;
				}

				const nextRules = addRulesOrder(
					keyRules[ rootSelector ],
					index
				);

				Object.keys( nextRules ).forEach( ( nextRuleKey ) => {
					const nextValue = nextRules[ nextRuleKey ];
					if ( isObject( nextValue ) || isArray( nextValue ) ) {
						orderedRules[ rootSelector ][ nextRuleKey ] = merge(
							orderedRules[ rootSelector ][ nextRuleKey ] || {},
							nextValue
						);
					} else {
						orderedRules[ rootSelector ][ nextRuleKey ] = nextValue;
					}
				} );
			} );
		} );

		return orderedRules;
	}

	updateRules( {
		callback = noop,
		forced = false,
		callbackTimeout = 100,
		forAllMedias = false,
	} = {} ) {
		if ( ! forced && this.hasPendingChanges === false ) {
			callback?.( this.document );
			return;
		}

		// remove instance if the current document is unmounted ( in default editor the iframe is removed when changing from tablet to desktop)
		if ( ! this.document.defaultView ) {
			callback?.( this.document );
			removeManager( this.document );
			return;
		}

		const rulesMapping = {
			shared: this.rulesBySharedRef,
			local: this.rulesByLocalId,
			dynamic: this.dynamicRulesBySharedRef,
			global: this.globalRulesById,
		};

		const dirtySheets = uniq( this.dirtySheets );
		this.dirtySheets = [];

		const allowedDevices = [ this.activeMedia, 'desktop' ];

		// update for current media first
		for ( const media in this.mediasById ) {
			if ( forAllMedias || allowedDevices.includes( media ) ) {
				this.updateRulesForMedia(
					media,
					rulesMapping,
					dirtySheets,
					forced
				);
			}
		}

		this.hasPendingChanges = false;

		if ( ! callbackTimeout ) {
			callback?.( this.document );
		} else {
			setTimeout( () => callback?.( this.document ), callbackTimeout );
		}
	}

	updateRulesForMedia( media, rulesMapping, dirtySheets, forced ) {
		for ( const sheetType in rulesMapping ) {
			if ( ! forced ) {
				if ( ! dirtySheets.includes( sheetType ) ) {
					continue;
				}
			}
			const sheetRules = rulesMapping[ sheetType ];
			const rules = this.mapRules( sheetRules, media, sheetType );
			this.sheets[ media ][ sheetType ].intro = {};
			this.sheets[ media ][ sheetType ].update( rules );
			this.sheets[ media ][ sheetType ].renderStyle();
		}
	}
}

export class HeadlessStyleManager extends StyleManager {
	cachedStyleByMediaAndSheet = {};

	constructor( { parts = null } ) {
		const options = {
			medias: Media.medias,
			mediasById: Media.mediasById,
			document: window.document,
			render: false,
			parts,
		};
		super( options );
	}

	updateRules( { callback = noop } ) {
		const rulesMappingBase = {
			shared: this.rulesBySharedRef,
			local: this.rulesByLocalId,
			dynamic: this.dynamicRulesBySharedRef,
			global: this.globalRulesById,
		};

		const rulesMapping = omit( rulesMappingBase, ( value, key ) => {
			return ! this.availableSheets.includes( key );
		} );

		const dirtySheets = uniq( this.dirtySheets );
		this.dirtySheets = [];

		let css = '';
		for ( const media in this.mediasById ) {
			const mediaCSS = this.updateRulesForMedia(
				media,
				rulesMapping,
				dirtySheets
			);
			const query = this.mediasById[ media ].query;
			if ( mediaCSS ) {
				if ( query && media !== 'desktop' ) {
					css += `${ query } { ${ mediaCSS } }`;
				} else {
					css += mediaCSS;
				}
			}
		}

		callback( css );
	}

	updateRulesForMedia( media, rulesMapping, dirtySheets ) {
		const sheetsCSS = [];
		for ( const sheetType in rulesMapping ) {
			const cacheKey = `${ media }-${ sheetType }`;

			if (
				! dirtySheets.includes( sheetType ) &&
				! isUndefined( this.cachedStyleByMediaAndSheet[ cacheKey ] )
			) {
				sheetsCSS.push(
					this.cachedStyleByMediaAndSheet[ cacheKey ] || ''
				);
				continue;
			}

			const sheetRules = rulesMapping[ sheetType ];
			const rules = this.mapRules( sheetRules, media, sheetType );
			this.sheets[ media ][ sheetType ].update( {} );

			this.sheets[ media ][ sheetType ].update( rules );

			const outputCSS = this.sheets[ media ][ sheetType ].genCSS();

			this.cachedStyleByMediaAndSheet[ cacheKey ] = outputCSS;

			sheetsCSS.push( outputCSS );
		}

		return sheetsCSS.join( '\n' );
	}
}

const styleManager = ( options ) => {
	if ( options.document && ! options.document.defaultView ) {
		return null;
	}

	return new StyleManager( options );
};

const instancesMap = new Map();

const styleManagerInstance = ( document, inheritParent = true ) => {
	document = document || window.document;
	let instance;

	if ( ! instancesMap.has( document ) ) {
		instance = styleManager( {
			medias: Media.medias,
			mediasById: Media.mediasById,
			document,
		} );

		if ( ! instance ) {
			return null;
		}

		instancesMap.set( document, instance );
		// use parent rules by default - faster initial render for classic themes
		// eslint-disable-next-line no-undef
		const parentInstance = instancesMap.get( top.document );
		if ( inheritParent && parentInstance ) {
			Object.keys( parentInstance ).forEach( ( key ) => {
				// skip private properties ( _* ) and cache, pending changes and functions
				if (
					key.startsWith( '_' ) ||
					key === 'cache' ||
					key === 'hasPendingChanges' ||
					isFunction( parentInstance[ key ] )
				) {
					return;
				}

				instance[ key ] = window.structuredClone(
					parentInstance[ key ]
				);
			} );

			instance.forceUpdate( {
				forAllMedias: true,
				forced: true,
			} );
		}
	} else {
		instance = instancesMap.get( document );
	}

	return instance;
};

const clearManagers = () => {
	instancesMap.clear();
};

const removeManager = ( document ) => {
	instancesMap.delete( document );
};

// clean up instances for removed iframes/documents every 15s
setInterval( () => {
	instancesMap.forEach( ( instance, document ) => {
		if ( ! document.defaultView ) {
			instancesMap.delete( document );
		}
	} );
}, 15000 );

const updateAllStyleManagers = ( callback = noop ) => {
	let updated = 0;
	const instanceCallback = () => {
		updated++;
		if ( [ ...instancesMap.keys() ].length <= updated ) {
			callback();
		}
	};

	instancesMap.forEach( ( instance ) =>
		instance.forceUpdate( {
			callback: instanceCallback,
			callbackTimeout: 0,
			skipLoadCheck: true,
		} )
	);
};

addAction(
	'kubio.blocks-frame-removed',
	'kubio/blocks-frame-removed/style-manager',
	( win ) => {
		removeManager( win.document );
	}
);

export {
	clearManagers,
	cssobj,
	ELEMENT_KEY,
	removeManager,
	styleManager,
	styleManagerInstance,
	updateAllStyleManagers,
};
