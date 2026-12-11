import { createReduxStore, registerStore } from '@wordpress/data';
import reducer from './reducer';
import * as selectors from './selectors';
import * as privateActions from './private-actions';
import * as privateSelectors from './private-selectors';
import * as resolvers from './resolvers';
import * as actions from './actions';
import { STORE_NAME } from './constants';
import { unlock } from '../lock-unlock';

/**
 * Block editor data store configuration.
 *
 * @see https://github.com/WordPress/gutenberg/blob/HEAD/packages/data/README.md#registerStore
 */
export const storeConfig = {
	reducer,
	resolvers,
	selectors,
	actions,
};

/**
 * Store definition for the block editor namespace.
 *
 * @see https://github.com/WordPress/gutenberg/blob/HEAD/packages/data/README.md#createReduxStore
 */
export const store = createReduxStore( STORE_NAME, {
	...storeConfig,
	// @ts-expect-error `persist` is a persistence plugin option `ReduxStoreConfig` omits.
	persist: [ 'preferences' ],
} );

// We will be able to use the `register` function once we switch
// the "preferences" persistence to use the new preferences package.
const registeredStore = registerStore( STORE_NAME, {
	...storeConfig,
	persist: [ 'preferences' ],
} );
// kubio start: optional calls, a store from an older @wordpress/data has no registerPrivateActions / registerPrivateSelectors
unlock( registeredStore )?.registerPrivateActions?.( privateActions );
unlock( registeredStore )?.registerPrivateSelectors?.( privateSelectors );
// kubio end

// TODO: Remove once we switch to the `register` function (see above).
//
// Until then, private functions also need to be attached to the original
// `store` descriptor in order to avoid unit tests failing, which could happen
// when tests create new registries in which they register stores.
//
// @see https://github.com/WordPress/gutenberg/pull/51145#discussion_r1239999590
// kubio start: optional calls, as above
unlock( store )?.registerPrivateActions?.( privateActions );
unlock( store )?.registerPrivateSelectors?.( privateSelectors );
// kubio end
