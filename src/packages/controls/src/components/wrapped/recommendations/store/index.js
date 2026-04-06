/**
 * WordPress dependencies
 */
import { registerStore } from '@wordpress/data';

/**
 * Internal dependencies
 */
import reducer from './reducer';
import * as actions from './actions';
import * as selectors from './selectors';
import domReady from '@wordpress/dom-ready';
import _ from 'lodash';

const storeConfig = {
	reducer,
	actions,
	selectors,
	persist: [ 'preferences' ],
};
const defaultState = {
	settings: {
		kubioRecommendationSettings: _.get(
			window.kubioUtilsData,
			'kubioRecommendationSettings',
			{}
		),
	},
};

export function registerRecommendationStore() {
	domReady( () => {
		const store = registerStore( 'kubio/recommendations', {
			...storeConfig,
			initialState: defaultState,
		} );
	} );
}
