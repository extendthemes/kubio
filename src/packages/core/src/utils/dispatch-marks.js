import { EMPTY_OBJECT } from '@kubio/constants';
import { Log } from '@kubio/log';
import { dispatch, subscribe, useRegistry, useSelect } from '@wordpress/data';
import { useCallback } from '@wordpress/element';
import _, { debounce, get, noop, set, unset } from 'lodash';

const markNextChangeAsNotPersistent = () => {
	return dispatch(
		'core/block-editor'
	).__unstableMarkNextChangeAsNotPersistent();
};

const markLastChangeAsPersistent = () => {
	return dispatch(
		'core/block-editor'
	).__unstableMarkLastChangeAsPersistent();
};

const markLastChangeAsAutomatic = () => {
	return dispatch( 'core/block-editor' ).__unstableMarkAutomaticChange();
};

const silentDispatch = ( action, sync = false ) => {
	if ( sync ) {
		markNextChangeAsNotPersistent();
		return action();
	}

	return markNextChangeAsNotPersistent().then( action );
};

const asyncSilentDispatch = ( action ) => {
	return silentDispatch( action, true );
};

const useUndoTrapDispatch = () => {
	const registry = useRegistry();
	const coreStore = registry?.stores?.core?.store;
	return useCallback(
		( action ) => {
			const state = coreStore?.getState() || EMPTY_OBJECT;

			if ( state.undoManager ) {
				try {
					state.undoManager.__addRecordOriginal =
						state.undoManager.addRecord;
					state.undoManager.addRecord = noop;
					action();
				} catch ( e ) {
					Log.error( 'useUndoTrapDispatch', e );
				} finally {
					setTimeout( () => {
						state.undoManager.addRecord =
							state.undoManager.__addRecordOriginal;
					}, 100 );
				}
			} else {
				action();
			}
		},
		[ coreStore ]
	);
};

const waitStoreChanges = ( delay = 5 ) => {
	return new Promise( ( resolve ) => {
		const unsub = subscribe(
			debounce( () => {
				unsub();
				resolve();
			}, delay )
		);
	} );
};
const excludedPostTypes = [ 'attachment' ];
const skipCacheBusting = [ 'wp_template', 'wp_template_part' ];

const useUnloadStoreEntities = () => {
	const registry = useRegistry();
	const { getEntityRecord } = useSelect( ( select ) => {
		return { getEntityRecord: select( 'core' ).getEntityRecord };
	} );

	return useCallback(
		( onlyDirty = true ) => {
			const coreStore = registry?.stores?.core?.store;

			//to be backward compatible we will support both versions
			const getDataRoot = ( { kind, name } ) => {
				//pre wp 6.0 entities were stored inside the data object. After wp 6.0 entities are stored inside the record object
				const dataRootPossibilities = [ 'data', 'records' ];
				return dataRootPossibilities.find( ( rootPath ) => {
					return get(
						coreStore.getState(),
						`entities.${ rootPath }.${ kind }.${ name }.edits`
					);
				} );
			};

			let dataRoot;
			if ( onlyDirty ) {
				const dirtyEntities =
					registry.stores.core.selectors.__experimentalGetDirtyEntityRecords();

				const idsMap = {};
				dirtyEntities.forEach( ( { key, name, kind } ) => {
					if ( excludedPostTypes.includes( name ) ) {
						return;
					}
					const currentIds = get( idsMap, [ kind, name ], [] );
					set( idsMap, [ kind, name ], [ ...currentIds, key ] );

					if ( ! dataRoot ) {
						dataRoot = getDataRoot( { kind, name } );
					}
					if ( ! dataRoot ) {
						return;
					}
					set(
						coreStore.getState(),
						`entities.${ dataRoot }.${ kind }.${ name }.edits`,
						{}
					);

					set(
						coreStore.getState(),
						`entities.${ dataRoot }.${ kind }.${ name }.saving`,
						{}
					);

					const itemCompleContexts = get(
						coreStore.getState(),
						`entities.${ dataRoot }.${ kind }.${ name }.queriedData.itemIsComplete`,
						{}
					);

					Object.keys( itemCompleContexts ).forEach( ( context ) => {
						unset(
							coreStore.getState(),
							`entities.${ dataRoot }.${ kind }.${ name }.queriedData.itemIsComplete.${ context }.${ key }`
						);
					} );
				} );

				Object.keys( idsMap ).forEach( ( kind ) => {
					Object.keys( idsMap[ kind ] ).forEach( ( name ) => {
						const itemIds = idsMap[ kind ][ name ];
						coreStore.dispatch( {
							type: 'REMOVE_ITEMS',
							itemIds,
							kind,
							name,
							invalidateCache: true,
						} );
					} );
				} );

				//we do a cache busting to force the core to refresh the data. Without this the kubio global will have
				//no value when we to getEntityRecord. This means if we did a discard changes the general settings will
				//stop working until you refresh the page.
				_.each( idsMap, ( posts, kind ) => {
					_.each( posts, ( ids, postType ) => {
						//templates and template parts are caches busted by the editor. We only need to handle the other post types
						if ( skipCacheBusting.includes( postType ) ) {
							return;
						}
						ids.forEach( ( id ) => {
							getEntityRecord( kind, postType, id, {
								// eslint-disable-next-line no-restricted-syntax -- a cache busting value, not an id
								cacheBusting: Math.random(),
							} );
						} );
					} );
				} );
			}
		},
		[ registry, getEntityRecord ]
	);
};

const useResetUndoStack = () => {
	const registry = useRegistry();

	return useCallback( () => {
		// eslint-disable-next-line no-console -- deprecation notice
		console.log( 'Deprecated functionality: useResetUndoStack' );
	}, [ registry ] );
};

export {
	asyncSilentDispatch,
	markLastChangeAsAutomatic,
	markLastChangeAsPersistent,
	markNextChangeAsNotPersistent,
	silentDispatch,
	useResetUndoStack,
	useUndoTrapDispatch,
	useUnloadStoreEntities,
	waitStoreChanges,
};
