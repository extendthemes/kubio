import { EMPTY_ARRAY, EMPTY_OBJECT, UNSET_VALUE } from '@kubio/constants';
import { Media } from '@kubio/style-manager';
import {
	_,
	deepmergeAll,
	mergeNoArrays,
	refreshBlockStyleRefs,
	unsetArraySafe,
	generateId,
} from '@kubio/utils';
import {
	cloneBlock,
	getBlockAttributes,
	getBlockType,
} from '@wordpress/blocks';
import {
	dispatch as globalDispatch,
	select as globalSelect,
	subscribe,
} from '@wordpress/data';
import isShallowEqual from '@wordpress/is-shallow-equal';
import {
	castArray,
	debounce,
	get,
	isEmpty,
	isFunction,
	isObject,
	noop,
} from 'lodash';
import { WithDataPathTypes } from '../common/hocs';
import {
	getCachedColibriData,
	getColibriData,
	processSetAttributesQueue,
} from '../hooks/data';
import { getBlockDefaultElement, getBlockWrapperElement } from '../utils';
import { mergeMainAttribute } from '../utils/merge';

const DUMMY_DEFAULT = {};
const { mediasById } = Media;

const cachedMergedAttributes = new Map();

const getCachedMergedAttributes = ( styleRef, hash ) => {
	if ( ! styleRef || ! cachedMergedAttributes.has( styleRef ) ) {
		return null;
	}

	const cachedValues = cachedMergedAttributes.get( styleRef );

	return cachedValues[ hash ] || null;
};

const setCachedMergedAttributes = ( styleRef, hash, data ) => {
	if ( ! styleRef || ! hash ) {
		return null;
	}

	const prevValues = cachedMergedAttributes.get( styleRef ) || {};

	cachedMergedAttributes.set( styleRef, {
		...prevValues,
		[ hash ]: data,
	} );
};

const removeCachedMergedAttributes = ( styleRef ) => {
	if ( styleRef && cachedMergedAttributes.has( styleRef ) ) {
		cachedMergedAttributes.delete( styleRef );
	}
};

const removeCachedAllMergedAttributes = () => {
	cachedMergedAttributes.clear();
};

const cacheAutoCleanup = debounce( () => {
	const { getClientIdsWithDescendants, getBlock } =
		globalSelect( 'core/block-editor' );

	const refs = getClientIdsWithDescendants()
		.map( getBlock )
		.filter( ( b ) => !! b.attributes.kubio?.styleRef )
		.reduce( ( acc, b ) => {
			acc[ b.attributes.kubio.styleRef ] = [
				...( acc[ b.attributes.kubio.styleRef ] || [] ),
				b.attributes.kubio.hash,
			];

			return acc;
		}, [] );

	Object.keys( refs ).forEach( ( styleRef ) => {
		if ( cachedMergedAttributes.has( styleRef ) ) {
			const cachedValues = cachedMergedAttributes.get( styleRef );
			let modified = false;
			Object.keys( cachedValues ).forEach( ( hash ) => {
				if ( ! refs[ styleRef ].includes( hash ) ) {
					delete cachedValues[ hash ];
					modified = true;
				}
			} );

			if ( modified ) {
				if ( isEmpty( cachedValues ) ) {
					cachedMergedAttributes.delete( styleRef );
				} else {
					cachedMergedAttributes.set( styleRef, { ...cachedValues } );
				}
			}
		}
	} );
}, 500 );

subscribe( cacheAutoCleanup );

function mergeHistoryChanges( changes1, changes2 ) {
	const newChanges = { ...changes1 };
	Object.entries( changes2 ).forEach( ( [ key, value ] ) => {
		if ( newChanges[ key ] ) {
			newChanges[ key ] = { ...newChanges[ key ], to: value.to };
		} else {
			newChanges[ key ] = value;
		}
	} );

	return newChanges;
}

const getLatestChanges = ( changes ) => {
	const latestChanges = [];

	changes.forEach( ( change ) => {
		const existingIndex = latestChanges.findIndex( ( i ) =>
			isShallowEqual( i.id, change.id )
		);
		if ( existingIndex === -1 ) {
			latestChanges.push( change );
		} else {
			latestChanges[ existingIndex ] = {
				...latestChanges[ existingIndex ],
				changes: mergeHistoryChanges(
					latestChanges[ existingIndex ].changes,
					change.changes
				),
			};
		}
	} );

	return latestChanges;
};

class ExecutionGroup {
	constructor() {
		this.reset();
	}

	reset() {
		this.count = 0;
		this.doneCallbacks = [];
		this.options = {};
		this.collectedUpdates = [];
		this.undoManager = null;
		this.collectedUndoChanges = [];
		this.createUndoLevel = null;
	}

	startRunning() {
		this.count += 1;
		this.coreStore?.emitter?.pause?.();
	}

	finishRunning() {
		if ( this.count > 0 ) {
			this.count -= 1;
		}

		if ( this.count <= 0 ) {
			const queue = this.collectedUpdates.map(
				( [
					clientId,
					hooks,
					exportedAttributes,
					{ skipSharedStyle = false } = {},
				] ) => {
					const { kubio, localData } = exportedAttributes;

					let newData = localData;
					if ( kubio ) {
						newData = {
							...newData,
							kubio,
						};
					}

					return [
						{
							clientId,
							attributes: newData,
							maybeSilent: false,
							skipSharedStyle,
							storeRegistry: hooks?.registry,
							skipSilentMarks: true,
						},
					];
				}
			);

			processSetAttributesQueue( queue );

			if ( this.undoManager ) {
				const undoManager = this.undoManager;
				undoManager.addRecord = undoManager.__addRecordOriginal;

				if ( this.collectedUndoChanges.length ) {
					const latestChanges = getLatestChanges(
						this.collectedUndoChanges
					);
					undoManager.addRecord( latestChanges );
				}
			}

			this.doneCallbacks.forEach( ( after ) => after() );

			const styleRefs = queue
				.map( ( { attributes } ) =>
					get( attributes, [ 'kubio', 'styleRef' ] )
				)
				.filter( Boolean );

			styleRefs.forEach( ( styleRef ) => {
				removeCachedMergedAttributes( styleRef );
			} );

			this.reset();
		}
	}

	isRunning() {
		return this.count > 0;
	}

	getOptions() {
		return this.options;
	}

	collectUpdates( item ) {
		this.collectedUpdates.push( item );
	}

	collectUndoChanges( changes ) {
		this.collectedUndoChanges = [
			...this.collectedUndoChanges,
			...changes,
		].filter( Boolean );
	}

	run( callback, { silentDispatch = false, after = noop, registry } ) {
		this.options = {
			...this.options,
			silentDispatch: this.options?.silentDispatch || silentDispatch,
		};

		const wrapper = registry?.batch ? registry.batch : ( fn ) => fn();
		const coreStoreState =
			get( registry, [ 'stores', 'core', 'store', 'getState' ] )?.() ||
			EMPTY_OBJECT;

		this.startRunning();
		this.doneCallbacks.push( after );

		const undoManager = coreStoreState?.undoManager || null;
		if ( ! silentDispatch && undoManager && ! this.undoManager ) {
			this.undoManager = undoManager;
			this.undoManager.__addRecordOriginal = this.undoManager.addRecord;
			this.undoManager.addRecord = ( changes ) => {
				this.collectUndoChanges( changes );
			};
		}

		try {
			wrapper( callback );
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.error( e );
		} finally {
			this.finishRunning();
		}
	}
}

const executionGroup = new ExecutionGroup();

/**
 * @typedef {Object} DataModifiersOptions
 * @property {string}          [media]           Media id ( desktop, tablet, mobile ) or "current".
 * @property {string}          [state]           Style state ( normal, hover… ).
 * @property {string|string[]} [styledComponent] The block element to read / write.
 * @property {Object}          [ancestor]        The ancestor state.
 * @property {boolean}         [local]           Only for this block, not the shared style.
 * @property {boolean}         [attr]            Read / write the block attributes.
 * @property {boolean}         [fromRoot]        Read from the root data.
 * @property {boolean}         [unset]           Unset the value.
 */

class ColibriHelper {
	/**
	 *
	 * @param {Object} options
	 * @return {this} The data helper.
	 */
	constructor( options ) {
		this.mediasById = mediasById;
		const { data, context, basePath = '' } = options;
		return this.init( data, context, basePath, {} );
	}

	mergedData() {
		const isBlockOrHasCustomMerger =
			this.blockName || isFunction( this.options.customMerger );

		if ( this.sharedData && isBlockOrHasCustomMerger ) {
			const cached = getCachedMergedAttributes(
				this.getStyleRef(),
				this.getHash()
			);

			if ( cached ) {
				return cached;
			}

			const mergerFN = isFunction( this.options.customMerger )
				? this.options.customMerger
				: mergeMainAttribute;

			const obj = mergerFN( this.sharedData, this.blockName );

			setCachedMergedAttributes(
				this.getStyleRef(),
				this.getHash(),
				obj
			);

			return obj;
		}

		return this.sharedData;
	}

	get clientId() {
		return this.options?.clientId || this.clientData?.clientId;
	}

	get defaultStyledComponent() {
		return this.blockName
			? getBlockDefaultElement( this.blockName )?.name
			: '';
	}

	get wrapperStyledComponent() {
		return this.blockName
			? getBlockWrapperElement( this.blockName )?.name
			: '';
	}

	get blockName() {
		if ( this.options?.blockType?.name ) {
			return this.options.blockType.name;
		}
		if ( this.options?.hooks ) {
			const { getBlockName } = this.options?.hooks;
			return getBlockName( this.clientId );
		}
	}

	get block() {
		if ( this.options?.blockType ) {
			return this.options?.blockType;
		}

		if ( this.options?.hooks ) {
			const { getBlockName, getBlockType: getHooksBlockType } =
				this.options?.hooks;
			return getHooksBlockType( getBlockName( this.clientId ) );
		}
	}

	get defaultOptionsFromContext() {
		if ( this.options?.hooks ) {
			const { defaultOptions = {} } =
				this.options?.hooks?.dataHelperDefaultOptionsContext || {};
			return defaultOptions;
		}
		if ( this.options?.dataHelperDefaultOptionsContext ) {
			const { defaultOptions = {} } =
				this.options?.dataHelperDefaultOptionsContext || {};
			return defaultOptions;
		}
		return {};
	}

	get hooks() {
		return this.options?.hooks;
	}

	/**
	 *
	 * @param  data
	 * @param  context
	 * @param  basePath
	 * @param  options
	 * @return {ColibriHelper}
	 */

	get defaultAttributes() {
		return getBlockAttributes( this.blockName );
	}

	get blockContextDefaultData() {
		return this.options?.contextProps.default
			? this.options?.contextProps.default( this )
			: {};
	}

	get blockContextData() {
		const {
			getContextProp = _.noop,
			setContextProp = _.noop,
			clientId,
		} = this.options?.contextProps?.data || {};
		if ( ! clientId || clientId !== this?.clientId ) {
			return {
				getter: _.noop,
				setter: _.noop,
			};
		}
		return {
			getter: ( relPath, defaultValue, options = {} ) => {
				let value = getContextProp( relPath, null, options );
				if ( value === null ) {
					value = _.get(
						this.blockContextDefaultData,
						relPath,
						defaultValue
					);
				}
				return value;
			},
			setter: setContextProp,
		};
	}

	init( data = {}, context, basePath = '', options = {} ) {
		const { clientData, localData, kubio } = data;

		this.context = context;
		this.sharedData = kubio || {};
		this.cleanEmptyArrayRootSharedData();
		this.cleanDuplicateBgImagePerMedia();
		this.localData = localData;
		this.clientData = clientData;
		this.basePath = basePath;
		this.options = this.getOptionsWithDefault( options );

		this.mergedData();

		return this;
	}
	cleanDuplicateBgImagePerMedia() {
		const medias = [ 'tablet', 'mobile' ];
		const descendants = _.get( this.sharedData, 'style.descendants', {} );
		let hasChanges = false;
		_.each( descendants, ( descendantValue ) => {
			const desktopBgImageSource = _.get(
				descendantValue,
				'background.image.0.source.url'
			);
			if ( ! desktopBgImageSource ) {
				return;
			}
			const isKubioUrl = desktopBgImageSource?.includes(
				'static-assets.kubiobuilder.com'
			);
			if ( ! isKubioUrl ) {
				return;
			}
			medias.forEach( ( media ) => {
				const mediaDesktopImageSource = _.get(
					descendantValue,
					`media.${ media }.background.image.0.source.url`
				);
				if ( ! mediaDesktopImageSource ) {
					return;
				}
				if ( mediaDesktopImageSource === desktopBgImageSource ) {
					//if the url is the same clean up media only changes. This is safe as this is only for our own urls
					_.unset(
						descendantValue,
						`media.${ media }.background.image`
					);
					hasChanges = true;
				}
			} );
		} );
		if ( hasChanges ) {
			setTimeout( () => {
				this.save();
			}, 100 );
		}
	}

	cleanEmptyArrayRootSharedData() {
		const roots = [ 'style', '_style', 'props' ];
		// the empty arrays found first, then unset on a copy: the shared data is the caller's ( a block's attributes,
		// the global data kept in the session ). Unset in place, the global data no longer matched the saved one, was
		// set again and cleaned again, forever: a theme's `typography.holders: []` ( an empty object PHP saved as an
		// array ) hung the editor on load
		const emptyPaths = [];
		roots.forEach( ( root ) => {
			const rootValue = this.sharedData?.[ root ];
			if ( Array.isArray( rootValue ) && _.isEmpty( rootValue ) ) {
				emptyPaths.push( [ root ] );
				return;
			}

			_.eachDeep(
				rootValue || {},
				( value, key, parentValue, context ) => {
					if ( Array.isArray( value ) && value?.length === 0 ) {
						emptyPaths.push( [ root, ...context.path ] );
					}
				},
				{ leavesOnly: true, pathFormat: 'array' }
			);
		} );

		if ( ! emptyPaths.length ) {
			return;
		}

		this.sharedData = _.cloneDeep( this.sharedData );
		emptyPaths.forEach( ( path ) => {
			if ( path.length === 1 ) {
				this.sharedData[ path[ 0 ] ] = {};
				return;
			}
			_.unset( this.sharedData, path );
		} );
	}
	update( data = {}, options = {} ) {
		const { clientData, localData, kubio } = data;

		this.sharedData = kubio || {};
		this.localData = localData;
		this.clientData = clientData;

		this.options = this.getOptionsWithDefault( options );

		this.mergedData();

		return this;
	}

	getOptionsWithDefault( options ) {
		const base = {
			autoSave: true,
			forceLoadStoreData: false,
			_updateStoreFunction: null,
		};

		if ( ! isObject( options ) ) {
			return base;
		}

		Object.keys( base ).forEach( ( key ) => {
			if ( ! options.hasOwnProperty( key ) ) {
				options[ key ] = base[ key ];
			}
		} );

		return options;
	}

	walk( callback ) {
		this.group( () => {
			_.each( this.withChildren(), ( blockDataHelper ) => {
				blockDataHelper.walk( callback );
				callback( blockDataHelper );
			} );
		} );
	}

	getParentClientId() {
		let parentHelper;

		if ( this.options?.parentDataHelper ) {
			parentHelper = this.options?.parentDataHelper();
		}

		if ( parentHelper ) {
			return parentHelper.clientId;
		}

		let parentId =
			this.options?.rootClientId ||
			this.hooks?.getBlockRootClientId( this.clientId );

		parentId = parentId || null;

		// _.set( this.clientData, [ 'parentId' ], parentId );

		return parentId;
	}

	/**
	 *
	 * @return {ColibriHelper} The parent data helper.
	 */
	withParent() {
		let parentHelper;
		if ( this.options?.parentDataHelper ) {
			parentHelper = this.options?.parentDataHelper();
		}

		if ( parentHelper ) {
			return parentHelper;
		}

		const parentId =
			this.options?.rootClientId ||
			this.hooks?.getBlockRootClientId( this.clientId );

		if ( ! parentId ) {
			return null;
		}

		_.set( this.clientData, [ 'parentId' ], parentId );
		return this.withClientId( parentId );
	}

	getParentBlockName() {
		let parentHelper;
		if ( this.options?.parentDataHelper ) {
			parentHelper = this.options?.parentDataHelper();
		}

		if ( parentHelper ) {
			return parentHelper.blockName;
		}

		const parentId = this.getParentClientId();

		if ( ! parentId ) {
			return null;
		}

		return this.hooks?.getBlockName( parentId ) || null;
	}

	getParentsClientIds() {
		return this.hooks.getBlockParents( this.clientId );
	}

	getParentBlocks() {
		const { getBlock } = this.hooks;
		return this.getParentsClientIds()
			.map( ( clientId ) => getBlock( clientId ) )
			.filter( Boolean );
	}

	/**
	 * @return {ColibriHelper[]}
	 */

	withChildren( options ) {
		const childrenClientIds =
			this.hooks?.getBlockOrder( this.clientId ) || [];

		return childrenClientIds.map( ( clientId ) => {
			return this.withClientId( clientId, {
				...( options || {} ),
				parentDataHelper: () => this,
			} );
		} );
	}

	getClientIdsOfDescendants() {
		const { getClientIdsOfDescendants } = this.hooks?.registry.select(
			'core/block-editor'
		) || {
			getClientIdsOfDescendants: () => EMPTY_ARRAY,
		};

		return getClientIdsOfDescendants( this.clientId ) || EMPTY_ARRAY;
	}

	hasDescendantOfType( blockName ) {
		const children = this.getClientIdsOfDescendants();
		for ( const child of children ) {
			if ( this.hooks.getBlockName( child ) === blockName ) {
				return true;
			}
		}
		return false;
	}

	findFirstChildByBlockName( blockName ) {
		const children = this.getClientIdsOfDescendants();
		for ( const child of children ) {
			if ( this.hooks.getBlockName( child ) === blockName ) {
				return this.withClientId( child );
			}
		}

		return null;
	}

	/**
	 * @param {string} clientId
	 * @return {ColibriHelper} The data helper of the found child, or null.
	 */
	findChildByClientId( clientId ) {
		if ( this.clientId === clientId ) {
			return this;
		}

		const children = this.withChildren();
		if ( children ) {
			for ( const key in children ) {
				const found = children[ key ].findChildByClientId( clientId );
				if ( found ) {
					return found;
				}
			}
		}

		return null;
	}

	/**
	 *
	 * @return {ColibriHelper[]} The data helpers of the siblings.
	 */
	withSiblings() {
		const parent = this.withParent();
		if ( ! parent ) {
			return [ this ];
		}

		return parent.withChildren();
	}

	/**
	 *
	 * @param {string}  clientId
	 * @param {boolean} flushCache
	 * @return {ColibriHelper[]}
	 */

	withClientId( clientId, options = {} ) {
		const clientData = this.clientData;

		// the helper is cached by client id - skip merging the options ( a deep clone ) when it is already created.
		// same check as the one getColibriData does first
		const cached = options.invalidateCache
			? undefined
			: getCachedColibriData( clientId );

		if ( cached ) {
			_.set(
				clientData,
				[ 'loaded', 'colibriDataById', clientId ],
				cached
			);
			return cached;
		}

		const extraOptions = _.pick( options, [
			'autoSave',
			'forceLoadStoreData',
			'blockName',
			'parentDataHelper',
			'invalidateCache',
		] );

		const thisOptions = _.omit( this.options, [
			'blockType',
			'contextProps',
			'parentDataHelper',
		] );

		const mergedOptions = deepmergeAll( [
			{},
			{
				...thisOptions,
				rootClientId: null,
			},
			{
				clientId,
				loadColibriData: true,
			},
			extraOptions,
		] );
		const requestedClientData = getColibriData(
			mergedOptions,
			options?.hooks || this.hooks
		);

		_.set(
			clientData,
			[ 'loaded', 'colibriDataById', clientId ],
			requestedClientData
		);
		return requestedClientData;
	}

	/**
	 * @param {string|string[]}            path
	 * @param {"prop"|"style"}             type
	 * @param {DataModifiersOptions}       options
	 * @param {string|number|Array|Object} defaultValue
	 */
	usePath( type, path, options = {}, defaultValue = undefined ) {
		path = castArray( path );

		const { styledComponent } = options;
		const styledComponentArray = _.castArray( styledComponent );
		options.styledComponent = styledComponentArray[ 0 ];

		if (
			options?.state === 'normal' ||
			( options.hasOwnProperty( 'state' ) && ! options.state )
		) {
			delete options.state;
		}

		// check if we have an enforced type via the Control component.
		let { castType } = options;

		if ( ! castType ) {
			// otherwise fallback on the type from the config.
			castType = options?.attributeConfig?.type;
		}

		const newValue = this.maybeTypeCastValue(
			this.get( type, path[ 0 ], defaultValue, options ),
			castType
		);

		const props = {
			value: newValue,
			onReset: ( localPath, localOptions = {} ) => {
				path.forEach( ( pathItem ) => {
					let mergedPath = pathItem;
					let mergedOptions = options;
					if ( ! isEmpty( localOptions ) ) {
						mergedOptions = deepmergeAll( [
							{},
							options,
							localOptions,
						] );
					}
					if ( localPath && typeof localPath === 'string' ) {
						mergedPath = [ pathItem, localPath ].join( '.' );
					}

					const isAutosave = this.options?.autoSave || false;
					this.options.autoSave = false;
					//this.set(type, mergedPath, UNSET_VALUE, mergedOptions);
					styledComponentArray.forEach( ( component ) => {
						this.set( type, mergedPath, UNSET_VALUE, {
							...mergedOptions,
							styledComponent: component,
						} );
					} );
					this.options.autoSave = isAutosave;
					if ( isAutosave ) {
						this.save( {
							skipSharedStyle: options.local,
						} );
					}
				} );
			},
			onChange: ( nextValue, localPath, localOptions = {} ) => {
				const value = this.maybeTypeCastValue( nextValue, castType );
				let mergedOptions = options;
				if ( ! isEmpty( localOptions ) ) {
					mergedOptions = deepmergeAll( [
						{},
						options,
						localOptions,
					] );
				}
				const isAutosave = this.options?.autoSave || false;
				this.options.autoSave = false;
				path.forEach( ( pathItem ) => {
					let mergedPath = pathItem;
					if ( localPath && typeof localPath === 'string' ) {
						mergedPath = [ pathItem, localPath ].join( '.' );
					}
					//this.set(type, mergedPath, value, mergedOptions);
					styledComponentArray.forEach( ( component ) => {
						this.set( type, mergedPath, value, {
							...mergedOptions,
							styledComponent: component,
						} );
					} );
				} );
				this.options.autoSave = isAutosave;
				if ( isAutosave ) {
					const applyLiveStyling =
						type.startsWith( 'style' ) ||
						type.startsWith( '_style' );
					this.save(
						{
							skipSharedStyle: options.local,
						},
						applyLiveStyling
					);
				}
				options?.onChange?.( nextValue );
			},
		};

		return props;
	}

	getHash() {
		return this.sharedData?.hash || '';
	}

	getStyleRef() {
		return this.sharedData?.styleRef || '';
	}

	/**
	 * Type casts the value if necessary.
	 *
	 * @param {string|number|Array|Object} value
	 * @param {string}                     castType
	 * @return {number | string} The casted value.
	 */
	maybeTypeCastValue( value, castType ) {
		switch ( castType ) {
			case 'number':
				value = parseFloat( value );
				break;
			case 'string':
				value = String( value );
				break;
			case 'array':
			case 'object':
			default:
				break;
		}

		return value;
	}

	/**
	 * @param {string}               path
	 * @param {DataModifiersOptions} options
	 * @param {*}                    defaultValue
	 */
	usePropPath( path, options = {}, defaultValue = undefined ) {
		return this.usePath(
			WithDataPathTypes.PROP,
			path,
			options,
			defaultValue
		);
	}

	/**
	 * @param {string}               path
	 * @param {DataModifiersOptions} options
	 * @param {*}                    defaultValue
	 */
	useStylePath( path, options = {}, defaultValue = undefined ) {
		return this.usePath(
			WithDataPathTypes.STYLE,
			path,
			options,
			defaultValue
		);
	}

	getAttributesNames() {
		return Object.keys( this.localData );
	}

	getAttributes( attributes = [] ) {
		const attrs = attributes.reduce( ( accumulator, attribute ) => {
			return {
				...accumulator,
				[ attribute ]: this.getAttribute( attribute ),
			};
		}, {} );

		return attrs;
	}

	useAttributes( attributes = [] ) {
		const useAttributes = attributes.reduce( ( accumulator, attribute ) => {
			return {
				...accumulator,
				[ attribute ]: this.useAttributePath( attribute ),
			};
		}, {} );

		return useAttributes;
	}

	useAttributePath( path, options = {}, defaultValue = undefined ) {
		return this.usePath(
			WithDataPathTypes.ATTRIBUTE,
			path,
			options,
			defaultValue
		);
	}

	/**
	 * @param {string}               relPath
	 * @param {*}                    defaultValue
	 * @param {DataModifiersOptions} options
	 * @return {*} The style value.
	 */
	getStyle( relPath, defaultValue, options ) {
		const mergedOptions = this.mergeDefaultOptions( options, true );

		let style = this.getPathValue(
			this.getStyleRoot( options, true ) +
				( relPath ? '.' + relPath : '' ),
			options,
			DUMMY_DEFAULT
		);

		if ( style === DUMMY_DEFAULT && ! mergedOptions?.ancestor ) {
			style = defaultValue;
		}

		// an ancestor state ( the sticky navigation ) on tablet / mobile inherits its desktop value, like the normal
		// states do ( mergedData merges the media of the normal style only ): the canvas shows the desktop sticky style
		// there, the controls showed the normal one
		const media = options?.media;
		if (
			mergedOptions?.ancestor &&
			media &&
			media !== 'desktop' &&
			( style === DUMMY_DEFAULT || ! style || _.isObject( style ) )
		) {
			const desktopOptions = { ...options, media: 'desktop' };
			const desktopAncestorValue = this.getPathValue(
				this.getStyleRoot( desktopOptions, true ) +
					( relPath ? '.' + relPath : '' ),
				desktopOptions,
				DUMMY_DEFAULT
			);
			// DUMMY_DEFAULT is an object too: only a value found on desktop counts ( none: the normal state value below )
			if ( desktopAncestorValue !== DUMMY_DEFAULT ) {
				if ( _.isObject( desktopAncestorValue ) ) {
					style = deepmergeAll( [
						{},
						desktopAncestorValue,
						style !== DUMMY_DEFAULT && _.isObject( style )
							? style
							: {},
					] );
				} else if ( style === DUMMY_DEFAULT ) {
					style = desktopAncestorValue;
				}
			}
		}

		if ( ( ! style || _.isObject( style ) ) && mergedOptions?.ancestor ) {
			const noAncestorOptions = {
				...options,
				ancestor: '',
			};

			const normalStateValue = this.getPathValue(
				this.getStyleRoot( noAncestorOptions, true ) +
					( relPath ? '.' + relPath : '' ),
				noAncestorOptions,
				defaultValue
			);

			if ( _.isObject( normalStateValue ) ) {
				// a list the state holds (a background's layers) is the state's whole, as the page draws it — PHP's
				// AncestorsStyleRender merges the state over the normal style skipping sequential arrays, the JS
				// renderer draws the state alone —: merged index by index, a layer deleted in a sticky navigation came
				// back from its normal state in the panel and was written again
				style = deepmergeAll( [ {}, normalStateValue, style ], {
					arrayMerge: ( target, source ) => source,
				} );
			} else if ( style === DUMMY_DEFAULT ) {
				style = normalStateValue;
			}
		}

		return style;
	}
	getLocalStyle( relPath, defaultValue, options = {} ) {
		return this.getStyle( relPath, defaultValue, {
			...options,
			local: true,
		} );
	}
	getStyleByMedia( relPath, defaultValue, options ) {
		const byMedia = {};
		_.each( this.mediasById, ( media, id ) => {
			byMedia[ id ] = this.getStyle(
				relPath,
				defaultValue,
				deepmergeAll( [
					{},
					options,
					{
						media: id,
					},
				] )
			);
		} );

		return byMedia;
	}

	/**
	 *
	 * @param {"prop"|"style"}       type
	 * @param {string}               path
	 * @param {*}                    defaultValue
	 * @param {DataModifiersOptions} options
	 * @return {*} The value.
	 */
	get( type, path, defaultValue, options ) {
		switch ( type ) {
			case WithDataPathTypes.PROP:
				return this.getProp( path, defaultValue, options );
			case WithDataPathTypes.STYLE:
				return this.getStyle( path, defaultValue, options );
			case WithDataPathTypes.ATTRIBUTE:
				return this.getAttribute( path, defaultValue, options );
			case WithDataPathTypes.CONTEXT:
				return this.getContextProp( path, defaultValue, options );
		}
	}

	getByMedia( type, path, defaultValue, options ) {
		switch ( type ) {
			case WithDataPathTypes.PROP:
				return this.getPropByMedia( path, defaultValue, options );
			case WithDataPathTypes.STYLE:
				return this.getStyleByMedia( path, defaultValue, options );
		}
	}

	/**
	 *
	 * @param {"prop"|"style"}       type
	 * @param {string}               path
	 * @param {*}                    value
	 * @param {DataModifiersOptions} options
	 */
	set( type, path, value, options = {} ) {
		switch ( type ) {
			case WithDataPathTypes.PROP:
				this.setProp( path, value, options );
				break;
			case WithDataPathTypes.STYLE:
				this.setStyle( path, value, options );
				break;
			case WithDataPathTypes.ATTRIBUTE:
				this.setAttribute( path, value, options );
				break;
			case WithDataPathTypes.CONTEXT:
				this.setContextProp( path, value, options );
				break;
		}
	}

	/**
	 * @param {string}               relPath
	 * @param {*}                    defaultValue
	 * @param {DataModifiersOptions} options
	 * @return {*} The prop value.
	 */
	getProp( relPath, defaultValue = undefined, options = {} ) {
		const defaultOptions = {
			media: 'desktop',
		};
		const mergedOptions = deepmergeAll( [ {}, defaultOptions, options ] );
		if ( mergedOptions?.media === 'current' ) {
			delete mergedOptions.media;
		}
		return this.getPropInMedia( relPath, defaultValue, mergedOptions );
	}

	/**
	 *
	 * @param {string}               relPath
	 * @param {*}                    defaultValue
	 * @param {DataModifiersOptions} options
	 * @return {Object} The values by media id.
	 */
	getPropByMedia( relPath, defaultValue = undefined, options ) {
		const byMedia = {};

		_.each( this.mediasById, ( media, id ) => {
			byMedia[ id ] = this.getProp(
				relPath,
				defaultValue,
				deepmergeAll( [
					{},
					options,
					{
						media: id,
					},
				] )
			);
		} );

		return byMedia;
	}

	/**
	 *
	 * @param {string}               relPath
	 * @param {*}                    defaultValue
	 * @param {DataModifiersOptions} options
	 * @return {Object} The values by media id.
	 */
	getLocalPropByMedia( relPath, defaultValue, options = {} ) {
		return this.getPropByMedia( relPath, defaultValue, {
			...options,
			local: true,
		} );
	}

	/**
	 * @param {DataModifiersOptions} options
	 * @param {boolean}              useDefaultStyleComponent
	 * @return {DataModifiersOptions} The options merged with the defaults.
	 */
	mergeDefaultOptions( options, useDefaultStyleComponent = false ) {
		const merged = _.defaultsDeep( {}, options, {
			...this.defaultOptionsFromContext,
			local: false,
			fromRoot: false,
			styledComponent: useDefaultStyleComponent
				? this.defaultStyledComponent
				: undefined,
		} );
		return merged;
	}

	/**
	 * @param {string}               relPath
	 * @param {any}                  value
	 * @param {DataModifiersOptions} options
	 * @return {any} value
	 */
	setStyle( relPath, value, options = {} ) {
		const absPath =
			this.getStyleRoot( options ) + ( relPath ? '.' + relPath : '' );
		return this.setPathValue( absPath, value, options );
	}

	unsetStyle( relPath, value, options ) {
		const mergedOptions = {
			unset: true,
			...options,
		};
		this.setStyle( relPath, value, mergedOptions );
	}

	/**
	 * Sets style that only applies only to the current node, linked nodes don't inherit this style
	 *
	 * @global
	 * @param {string}               relPath
	 * @param {any}                  value
	 * @param {DataModifiersOptions} options
	 */
	setLocalStyle( relPath, value, options = {} ) {
		this.setStyle( relPath, value, { ...options, local: true } );
	}

	/**
	 * @param {string}               relPath
	 * @param {any}                  value
	 * @param {DataModifiersOptions} options
	 */
	setProp( relPath, value, options = {} ) {
		const defaultOptions = {
			media: 'desktop',
		};
		const mergedOptions = deepmergeAll( [ {}, defaultOptions, options ] );

		if ( mergedOptions?.media === 'current' ) {
			delete mergedOptions.media;
		}

		this.setPropInMedia( relPath, value, mergedOptions );
	}

	unsetProp( relPath, value, options ) {
		const mergedOptions = {
			unset: true,
			...options,
		};

		this.setProp( relPath, value, mergedOptions );
	}

	/**
	 * @param {string}               relPath
	 * @param {any}                  value
	 * @param {DataModifiersOptions} options
	 */
	setPropInMedia( relPath, value, options ) {
		const absPath =
			this.getPropsRoot( options ) + ( relPath ? '.' + relPath : '' );
		this.setPathValue( absPath, value, options );
	}

	/**
	 *
	 * @param {string}               relPath
	 * @param {*}                    defaultValue
	 * @param {DataModifiersOptions} options
	 * @return {*} The prop value.
	 */
	getPropInMedia( relPath, defaultValue, options ) {
		const absPath =
			this.getPropsRoot( options, true ) +
			( relPath ? '.' + relPath : '' );
		const value = this.getPathValue( absPath, options, defaultValue );
		return value;
	}

	/**
	 * @param {string}               path
	 * @param {DataModifiersOptions} options
	 * @param {*}                    defaultValue
	 * @return {*} The value.
	 */
	getPathValue( path, options, defaultValue ) {
		const fromRoot = _.get( options, 'fromRoot', false );
		const attr = _.get( options, 'attr', false );
		let source = null;
		if ( attr ) {
			source = this.localData;
		} else if ( fromRoot ) {
			source = this.sharedData;
		} else {
			source = this.mergedData( options?.ancestor );
		}
		const value = _.get( source, path, defaultValue );
		return value;
	}

	/**
	 * @param {string}               path
	 * @param {any}                  value
	 * @param {DataModifiersOptions} options
	 * @return {ColibriHelper} The data helper.
	 */
	setPathValue( path, value, options ) {
		let unset = _.get( options, 'unset', false );
		const local = _.get( options, 'local', false );
		const attr = _.get( options, 'attr', false );
		const mergeArrays = _.get( options, 'mergeArrays', false );
		const skipSharedStyle = _.get( options, 'skipSharedStyle', local );
		const ignoredPathOnUnset = _.get(
			options,
			'ignoredPathOnUnset',
			false
		);

		if ( ! unset && value === UNSET_VALUE ) {
			unset = true;
		}

		const mergeData = _.get( options, 'mergeData', true );

		const arg = {
			local,
			attr,
			mergeData,
			mergeArrays,
			skipSharedStyle,
			ignoredPathOnUnset,
		};

		if ( unset ) {
			arg.unset = [ path ];
		}

		if ( mergeData ) {
			const obj = {};
			_.set( obj, path, window.structuredClone( value ) );
			arg.changes = obj;
		} else {
			arg.path = path;
			arg.value = window.structuredClone( value );
		}

		return this.applyChanges( arg );
	}

	mergeInMainAttribute( style ) {
		this.sharedData = deepmergeAll( [ this.sharedData, style ] );
		if ( this.options?.autoSave ) {
			this.save( {
				skipSharedStyle: false,
			} );
		}
	}

	/**
	 *
	 * @param {Object} data
	 * @return {ColibriHelper} The data helper.
	 */
	applyChanges( data ) {
		const mergeData = _.get( data, 'mergeData', true );
		const mergeArrays = _.get( data, 'mergeArrays', false );
		const isAttribute = _.get( data, 'attr', false );
		const skipSharedStyle = _.get( data, 'skipSharedStyle', false );
		const ignoredPathOnUnset = _.get( data, 'ignoredPathOnUnset', false );

		const target = isAttribute ? this.localData : this.sharedData;
		let newValue;

		if ( mergeData ) {
			if ( ! mergeArrays ) {
				newValue = mergeNoArrays( {}, target, data.changes );
			} else {
				newValue = deepmergeAll( [ {}, target, data.changes ] );
			}
			/** if mergeData is set to false replace it instead*/
		} else {
			const dataCopy = window.structuredClone( target );
			_.set( dataCopy, data.path, data.value );
			newValue = dataCopy;
		}

		if ( data.unset ) {
			let safeData = {};
			if ( ! _.isEmpty( ignoredPathOnUnset ) ) {
				safeData = window.structuredClone( target );
			}

			const paths = _.castArray( data.unset );
			_.each( paths, ( path ) => {
				if ( isAttribute ) {
					const defaultValue = _.get( this.defaultAttributes, path );
					_.set( newValue, path, defaultValue );
				} else {
					unsetArraySafe( newValue, path );
				}

				if ( ! _.isEmpty( ignoredPathOnUnset ) ) {
					const newPath = _.join( [ path, ignoredPathOnUnset ], '.' );

					if ( _.has( safeData, newPath ) ) {
						_.set( newValue, newPath, _.get( safeData, newPath ) );
					}
				}
			} );
		}

		if ( isAttribute ) {
			this.hasDirtyLocalData = true;
			this.localData = newValue;
		} else {
			this.hasDirtySharedData = true;
			this.sharedData = newValue;
		}

		if ( this.options?.autoSave ) {
			this.save( { skipSharedStyle } );
		}

		return this;
	}

	save( options ) {
		if ( ! this.hasDirtySharedData && ! this.hasDirtyLocalData ) {
			return;
		}

		this.hasDirtySharedData = false;
		this.hasDirtyLocalData = false;

		const mergedOptions = deepmergeAll( [
			{},
			{
				skipSharedStyle: false,
			},
			options,
		] );

		const updateStoreArgs = [
			this.options.clientId,
			this.options.hooks,
			this.export(),
			this,
			mergedOptions,
		];

		removeCachedMergedAttributes( this.getStyleRef() );

		if ( executionGroup.isRunning() ) {
			return executionGroup.collectUpdates( updateStoreArgs );
		}

		this.options._updateStoreFunction?.( ...updateStoreArgs );
	}

	/**
	 *
	 * @param {string}               root
	 * @param {DataModifiersOptions} options
	 * @return {any} The property path.
	 */

	getRootPropertyPath( root, options ) {
		const { ancestor, media, state, styledComponent } = options;
		const paths = [].concat( root );

		if ( ancestor ) {
			paths.push( 'ancestor.' + ancestor );
		}

		if ( styledComponent ) {
			paths.push( 'descendants.' + styledComponent );
		}

		if ( state && state !== 'normal' ) {
			paths.push( 'states.' + state );
		}

		if ( media && media !== 'desktop' ) {
			paths.push( 'media.' + media );
		}

		return paths.join( '.' );
	}

	/**
	 * @param {string}               relPath
	 * @param {any}                  value
	 * @param {DataModifiersOptions} options
	 */
	setLocalProp( relPath, value, options = {} ) {
		const defaultOptions = {
			local: true,
			attr: true,
		};
		const mergedOptions = deepmergeAll( [ {}, defaultOptions, options ] );
		return this.setPathValue( relPath, value, mergedOptions );
	}

	/**
	 * @param {string}                relPath
	 * @param {any=}                  defaultValue
	 * @param {DataModifiersOptions=} options
	 */
	getLocalProp( relPath, defaultValue, options = {} ) {
		const defaultOptions = {
			local: true,
		};
		const mergedOptions = deepmergeAll( [ {}, defaultOptions, options ] );
		return this.getProp( relPath, defaultValue, mergedOptions );
	}

	/**
	 * @param {string}               relPath
	 * @param {any}                  value
	 * @param {DataModifiersOptions} options
	 */
	setAttribute( relPath, value, options = {} ) {
		const defaultOptions = {
			attr: true,
		};
		const mergedOptions = deepmergeAll( [ {}, defaultOptions, options ] );
		return this.setPathValue( relPath, value, mergedOptions );
	}

	setAttributes( attributes = {}, options = {} ) {
		const data = {
			changes: attributes,
			attr: true,
			...options,
		};
		this.applyChanges( data );
	}

	/**
	 * @param {string}                relPath
	 * @param {*}                     defaultValue
	 * @param {DataModifiersOptions=} options
	 * @return {*} The attribute value.
	 */
	getAttribute( relPath, defaultValue, options = {} ) {
		const defaultOptions = {
			attr: true,
		};
		const mergedOptions = deepmergeAll( [ {}, defaultOptions, options ] );
		return this.getPathValue( relPath, mergedOptions, defaultValue );
	}

	getContextProp( relPath, defaultValue, options = {} ) {
		const { getter } = this.blockContextData;
		return getter( relPath, defaultValue, options );
	}

	setContextProp( relPath, value, options = {} ) {
		const { setter } = this.blockContextData;
		return setter( relPath, value, options );
	}

	useContextPath( relPath, options, defaultValue ) {
		return this.usePath(
			WithDataPathTypes.CONTEXT,
			relPath,
			options,
			defaultValue
		);
	}

	rootPaths( local ) {
		return local
			? {
					props: '_props',
					style: '_style',
			  }
			: {
					props: 'props',
					style: 'style',
			  };
	}

	propsRoot() {
		return '';
	}

	getPath(
		type,
		isRead,
		{ ancestor, media, state, styledComponent, local } = {}
	) {
		const root = [];

		root.push( this.rootPaths( local )[ type ] );

		return this.getRootPropertyPath( root, {
			ancestor,
			media,
			state,
			styledComponent,
			local,
		} );
	}

	getStyleRoot( options, isRead = false ) {
		return this.getPath(
			'style',
			isRead,
			this.mergeDefaultOptions( options, true )
		);
	}

	getPropsRoot( options, isRead = false ) {
		return this.getPath(
			'props',
			isRead,
			_.defaultsDeep(
				{},
				//filter valid props options
				_.pick( options, [ 'media', 'local', 'fromRoot' ] ),
				// { ancestor: '' },
				{
					media: this.defaultOptionsFromContext?.media,
				}
			)
		);
	}

	async duplicate( options = {} ) {
		const defaultOptions = {
			clientId: this?.clientId,
			unlink: false,
			selectDuplicate: true,
		};
		const mergedOptions = deepmergeAll( [ {}, defaultOptions, options ] );
		const { unlink, selectDuplicate, clientId } = mergedOptions;

		const { insertBlocks } = globalDispatch( 'core/block-editor' );
		const { getBlockIndex, getBlock, getBlockRootClientId } =
			globalSelect( 'core/block-editor' );

		let nextBlock = cloneBlock(
			window.structuredClone( getBlock( clientId ) )
		);
		const parentClientId = getBlockRootClientId( clientId );

		if ( unlink ) {
			nextBlock = refreshBlockStyleRefs( nextBlock );
		} else {
			nextBlock = refreshBlockStyleRefs( nextBlock, {
				onlyHashes: true,
			} );
		}

		const duplicateMapper = getBlockType(
			nextBlock.name
		)?.kubioDuplicateMapper;

		if ( duplicateMapper ) {
			nextBlock = duplicateMapper( nextBlock );
		}

		// trigger insert late to create only one undo step
		await insertBlocks(
			[ nextBlock ],
			getBlockIndex( clientId, parentClientId ) + 1,
			parentClientId,
			selectDuplicate
		);

		const newItemDataHelper = this.withClientId( nextBlock.clientId, {
			block: nextBlock,
		} );

		return newItemDataHelper;
	}

	//when using block duplicate the id is also copied we must generate a new id
	unlinkBlockAfterDuplicate( shouldSave = true, unlinkChildren = true ) {
		if ( unlinkChildren ) {
			this.withChildren().forEach( ( childDataHelper ) => {
				childDataHelper.unlinkBlockAfterDuplicate();
			} );
		}
		this.sharedData = deepmergeAll( [
			{},
			this.sharedData,
			{
				styleRef: generateId(),
			},
		] );
		this.hasDirtySharedData = true;
		if ( shouldSave ) {
			this.save();
		}
	}

	export( useNewIds ) {
		let styleRef = this.sharedData?.styleRef;
		if ( ! styleRef || useNewIds ) {
			styleRef = generateId();
		}

		return {
			kubio: {
				...this.sharedData,
				styleRef,
				hash: this.generateHash(),
			},
			localData: this.localData,
		};
	}

	generateHash() {
		return generateId();
	}

	mergeInBlock( block ) {
		const exported = this.export();
		block.attributes = {
			kubio: exported.kubio,
			...exported.localData,
		};
		return block;
	}

	exportAsTemplate( withChildren = true, useNewIds = false ) {
		const exported = this.export( useNewIds );
		return [
			this.blockName,
			{
				kubio: exported.kubio,
				...exported.localData,
			},
			withChildren
				? this.withChildren().map( ( child ) => {
						return child.exportAsTemplate(
							withChildren,
							useNewIds
						);
				  } )
				: [],
		];
	}

	kubioSupports( support, fallback = false ) {
		return _.get(
			this.block,
			`supports.kubio.supports.${ support }`,
			fallback
		);
	}

	supports( support, fallback = false ) {
		return _.get( this.block, `supports.${ support }`, fallback );
	}

	/**
	 *	Group data helper actions into a single commit & also allow silentDispatch
	 *  The silent dispatch will be applied on all actions inside group.
	 * 	A group can use multiple data helpers ( like parentHelper, childHelper, etc) and will use the same silentDispatch state
	 *
	 * @param {*} actions
	 * @param {*} param1
	 */
	group( actions, { silentDispatch = false, after = noop } = {} ) {
		executionGroup.run( actions, {
			silentDispatch,
			after,
			registry: this.options.hooks.registry,
		} );
	}

	/**
	 *
	 * 	Shorthand for group method with silentDispatch forced true
	 *
	 * @param {*} actions
	 * @param {*} options
	 */
	silent( actions, options = {} ) {
		this.group( actions, {
			...options,
			silentDispatch: true,
		} );
	}
}

const helper = new ColibriHelper( {} );

/**
 *
 * @type {function(): ColibriHelper}
 */

const getInstance = () => {
	return new ColibriHelper( {} );
};
/*,( colibri, options ) => {
		return false; //colibri?.hash + JSON.stringify( options );
	}*/

/**
 *
 * @type {{init: (function(*=, *=, *=, *=): ColibriHelper)}}
 */
const withColibri = {
	init: ( data, context, basePath, options ) => {
		return getInstance( data, options ).init(
			data,
			context,
			basePath,
			options
		);
	},
};

export {
	ColibriHelper,
	getCachedMergedAttributes,
	helper,
	removeCachedAllMergedAttributes,
	removeCachedMergedAttributes,
	withColibri,
};
