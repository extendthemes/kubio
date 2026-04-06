import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';
import _ from 'lodash';
import { mergeNoArrays } from '@kubio/utils';
import { combineReducers } from '@wordpress/data';

/**
 * Reducer returning the settings.
 *
 * @param {Object} state  Current state.
 * @param {Object} action Dispatched action.
 *
 * @return {Object} Updated state.
 */
export function settings( state = {}, action ) {
	switch ( action.type ) {
		case 'UPDATE_RECOMMENDATION_SETTINGS':
			const changes = action.value;
			if ( ! _.isObject( changes ) ) {
				return state;
			}
			const newRecommendationSettings = mergeNoArrays(
				{},
				state.kubioRecommendationSettings || {},
				changes
			);
			return {
				...state,
				kubioRecommendationSettings: newRecommendationSettings,
			};
	}

	return state;
}

export default combineReducers( {
	settings,
} );
