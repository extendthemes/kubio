import { generateId, kubioCloneDeep, queueCall } from '@kubio/utils';
import { useBlockEditContext } from '@wordpress/block-editor';
import { getBlockType } from '@wordpress/blocks';
import {
	dispatch,
	select,
	dispatch as storeDispatch,
	select as storeSelect,
	useRegistry,
} from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { addAction } from '@wordpress/hooks';
import { flatten, get, set } from 'lodash';
import isEqual from 'react-fast-compare';
import { useDataHelperDefaultOptionsContext } from '../context/data-helper-default-options-context';
import { withColibri } from '../data-wrapper/access';
import { findAllBlocksWithStyleRef } from '../utils/shared-style';

const getClientId = ( clientId, hooks ) => {
	if ( ! clientId && typeof hooks !== 'undefined' ) {
		const { blockEditorContext } = hooks;
		if ( blockEditorContext?.clientId ) {
			clientId = blockEditorContext?.clientId;
		}
	}
	return clientId;
};

const prepareColibriData = ( options, hooks ) => {
	const mergedOptions = {
		loadColibriData: false,
		useClientData: false,
		autoSave: false,
		clientId: null,
		clientsList: [],
		ownProps: {},
		contextProps: {
			default: {},
			data: {},
		},
		rootClientId: null,
		parentDataHelper: null,
		...options,
	};

	if ( ! mergedOptions.blockType ) {
		mergedOptions.blockType = getBlockType( mergedOptions?.ownProps?.name );
	}

	const blockHooks =
		mergedOptions?.autoSave || mergedOptions?.loadColibriData ? hooks : {};
	return getColibriData( mergedOptions, blockHooks );
};

const useColibriDataHooks = () => {
	const registry = useRegistry();

	// only the block's client id ( what the data helper reads from it, getClientId ): the whole block edit context
	// changes with the selection ( isSelected, mayDisplayControls, mayDisplayParentControls ), so selecting a block gave
	// it and its parents a new data helper, and every block inside them got a new one too ( the parent's is one of its
	// inputs ): whole sections rendered again on each click
	const { clientId: editContextClientId } = useBlockEditContext();
	const blockEditorContext = useMemo(
		() => ( { clientId: editContextClientId } ),
		[ editContextClientId ]
	);
	const dataHelperDefaultOptionsContext =
		useDataHelperDefaultOptionsContext();

	return useMemo( () => {
		const {
			getBlockAttributes,
			getBlockRootClientId,
			getBlockOrder,
			getBlockName,
			getBlockParents,
			getBlock,
		} = registry.select( 'core/block-editor' );

		const {
			updateBlockAttributes,
			__unstableMarkLastChangeAsPersistent,
			duplicateBlocks,
			selectBlock,
		} = registry.dispatch( 'core/block-editor' );

		return {
			getBlockAttributes,
			getBlockRootClientId,
			getBlockOrder,
			getBlockName,
			getBlockParents,
			getBlockType,
			getBlock,
			updateBlockAttributes,
			duplicateBlocks,
			__unstableMarkLastChangeAsPersistent,
			blockEditorContext,
			dataHelperDefaultOptionsContext,
			selectBlock,
			registry,
		};
	}, [ blockEditorContext, dataHelperDefaultOptionsContext, registry ] );
};

const instancesMap = new Map();

const instancesMapCleanup = queueCall( ( queue = [] ) => {
	flatten( queue ).forEach( ( clientId ) => instancesMap.delete( clientId ) );
}, 100 );

addAction(
	'kubio.block-removed',
	'kubio/clear/clibri-data-cache',
	instancesMapCleanup
);

const getColibriData = ( options, hooks ) => {
	let {
		loadColibriData,
		forceLoadStoreData,
		autoSave,
		clientId,
		ownProps,
		blockType,
		contextProps,
		rootClientId,
		parentDataHelper,
		block = null,
		invalidateCache = false,
	} = options;

	let data = null;

	if ( invalidateCache ) {
		instancesMap.delete( clientId );
	}

	if ( clientId && instancesMap.has( clientId ) ) {
		return instancesMap.get( clientId );
	}

	if ( loadColibriData ) {
		if ( block ) {
			data = getDataFromAttributes( block.attributes );
		} else {
			clientId = getClientId( clientId, hooks );
			const clientData = getClientColibriData( clientId, hooks );
			data = clientData.data;
			// null data is when the block is in another registry ( like a block preview )
			if ( data === null ) {
				data = getDataFromAttributes(
					ownProps?.attributes ||
						ownProps?.item?.attributes ||
						ownProps?.block?.attributes
				);
			}
		}
	} else {
		data = getDataFromAttributes( ownProps?.attributes );
	}

	let colibriDataOptions = {
		blockType,
		contextProps,
		rootClientId,
		parentDataHelper,
	};

	if ( autoSave || forceLoadStoreData ) {
		colibriDataOptions = {
			...colibriDataOptions,
			_updateStoreFunction: updateWPStore,
			autoSave,
			forceLoadStoreData,
			clientId,
			hooks,
		};
	}

	const colibriData = withColibri.init( data, {}, '', colibriDataOptions );
	colibriData.getSessionProp = ( prop, fallback ) => {
		return storeSelect( 'kubio/session-store' ).getProp(
			clientId,
			prop,
			fallback
		);
	};

	colibriData.setSessionProp = ( prop, value ) => {
		return storeDispatch( 'kubio/session-store' ).setProp(
			clientId,
			prop,
			value
		);
	};

	if ( clientId ) {
		instancesMap.set( clientId, colibriData );
	}

	return colibriData;
};

/**
 * Returns the data helper already created for the client id ( the same cache getColibriData checks first ).
 *
 * @param {string} clientId
 * @return {Object|undefined} The cached data helper.
 */
const getCachedColibriData = ( clientId ) => {
	return clientId ? instancesMap.get( clientId ) : undefined;
};

const getClientColibriData = ( clientId, hooks ) => {
	const { getBlockAttributes } = hooks;
	const attributes = getBlockAttributes( clientId );
	return {
		attributes,
		data: attributes === null ? null : getDataFromAttributes( attributes ),
	};
};

const getDataFromAttributes = ( attributes = {} ) => {
	if ( ! attributes ) {
		attributes = {};
	}
	const { kubio, ...otherAttributes } = attributes;

	try {
		return window.structuredClone( {
			localData: {
				...otherAttributes,
			},
			kubio,
		} );
	} catch ( e ) {
		return kubioCloneDeep( {
			localData: {
				...otherAttributes,
			},
			kubio,
		} );
	}
};

const {
	updateBlockAttributes,
	__unstableMarkLastChangeAsPersistent,
	__unstableMarkNextChangeAsNotPersistent,
} = dispatch( 'core/block-editor' );

const { getBlock } = select( 'core/block-editor' );

const updateSharedBlocks = ( blocksAttributes, skipUpdateSharedStyle ) => {
	const ids = Object.keys( blocksAttributes );
	const clientIds = [ ...ids ];

	ids.forEach( ( id ) => {
		if ( skipUpdateSharedStyle.includes( id ) ) {
			return;
		}

		const styleRef = blocksAttributes[ id ]?.kubio.styleRef;

		if ( ! styleRef ) {
			return;
		}

		const blocks = findAllBlocksWithStyleRef( styleRef, {
			exclude: [ id ],
		} );

		const newStyle = get( blocksAttributes[ id ], 'kubio.style', {} );
		const newProps = get( blocksAttributes[ id ], 'kubio.props', {} );

		blocks.forEach( ( block ) => {
			const { clientId: blockClientId } = block;
			const attributes =
				blocksAttributes[ blockClientId ] ?? block.attributes;

			if (
				isEqual( newStyle, get( attributes, 'kubio.style', {} ) ) &&
				isEqual( newProps, get( attributes, 'kubio.props', {} ) )
			) {
				return;
			}

			// add block to clientIds list if not already there
			if ( ! clientIds.includes( blockClientId ) ) {
				clientIds.push( blockClientId );
			}

			const newBlockAttributes = window.structuredClone( attributes );
			set( newBlockAttributes, 'kubio.style', newStyle );
			set( newBlockAttributes, 'kubio.props', newProps );

			const newHash = generateId();
			set( newBlockAttributes, 'kubio.hash', newHash );

			blocksAttributes[ blockClientId ] = newBlockAttributes;
		} );
	} );

	return [ clientIds, blocksAttributes ];
};

const processSetAttributesQueue = ( queue = [] ) => {
	const clientIds = [];
	const skipUpdateSharedStyle = [];
	const newAttributes = {};
	let silent = true;
	let skipSilentMarkExecution = false;

	let registry = null;
	queue.forEach(
		( [
			{
				clientId,
				attributes,
				maybeSilent = false,
				skipSharedStyle = false,
				storeRegistry = null,
				skipSilentMarks = false,
			},
		] ) => {
			silent = silent && maybeSilent;
			skipSilentMarkExecution = skipSilentMarks || skipSilentMarks;
			registry = storeRegistry || registry;
			const getBlockFromStore =
				registry?.select( 'core/block-editor' )?.getBlock || getBlock;

			if ( ! getBlockFromStore( clientId ) ) {
				return;
			}

			if ( ! clientIds.includes( clientId ) ) {
				clientIds.push( clientId );
			}
			newAttributes[ clientId ] = attributes;

			if ( skipSharedStyle ) {
				skipUpdateSharedStyle.push( clientId );
			}
		}
	);

	if ( ! clientIds.length ) {
		return;
	}

	const [ ids, attributes ] = updateSharedBlocks(
		newAttributes,
		skipUpdateSharedStyle
	);

	let storeUpdate = updateBlockAttributes;
	const {
		__unstableMarkNextChangeAsNotPersistent: registryMarkAsNotPersistent,
		__unstableMarkLastChangeAsPersistent: registryMarkAsPersistent,
		updateBlockAttributes: registryUpdateBlockAttributes,
	} = registry.dispatch( 'core/block-editor' );
	storeUpdate = registryUpdateBlockAttributes;

	if ( ! skipSilentMarkExecution ) {
		let markAsNotPersistent = __unstableMarkNextChangeAsNotPersistent;
		let markAsPersistent = __unstableMarkLastChangeAsPersistent;
		if ( registry ) {
			markAsNotPersistent = registryMarkAsNotPersistent;
			markAsPersistent = registryMarkAsPersistent;
		}

		if ( silent ) {
			markAsNotPersistent();
		} else {
			markAsPersistent();
		}
	}

	storeUpdate( ids, window.structuredClone( attributes ), true );
};

/**
 * @param {string} clientId
 * @param {Object} attributes
 */
const queueBlocksAttributesUpdate = queueCall( ( queue = [] ) => {
	processSetAttributesQueue( queue );
}, 30 );

/**
 * @param {string} clientId
 * @param {Object} attributes
 */
const queueSilentlyBlocksAttributesUpdate = ( clientId, attributes ) => {
	queueBlocksAttributesUpdate( {
		clientId,
		attributes,
		maybeSilent: true,
	} );
};

const updateWPStore = (
	clientId,
	hooks,
	exportedAttributes,
	dataHelper,
	{ silentDispatch = false, skipSharedStyle = false } = {}
) => {
	clientId = getClientId( clientId, hooks );

	const { kubio, localData } = exportedAttributes;

	let newData = localData;
	if ( kubio ) {
		newData = {
			...newData,
			kubio,
		};
	}

	const queueItem = {
		clientId,
		attributes: newData,
		maybeSilent: silentDispatch,
		skipSharedStyle,
		storeRegistry: hooks?.registry,
	};

	queueBlocksAttributesUpdate( queueItem );
};

export {
	processSetAttributesQueue,
	getCachedColibriData,
	getClientColibriData,
	getClientId,
	getColibriData,
	getDataFromAttributes,
	updateWPStore as getUpdateStoreFunction,
	prepareColibriData,
	queueBlocksAttributesUpdate,
	queueSilentlyBlocksAttributesUpdate,
	useColibriDataHooks,
};
