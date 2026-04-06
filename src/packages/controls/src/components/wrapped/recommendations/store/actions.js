import apiFetch from '@wordpress/api-fetch';

export function updateRecommendationSettings( value ) {
	return {
		type: 'UPDATE_RECOMMENDATION_SETTINGS',
		value,
	};
}

export async function fetchRecommendations() {
	const response = await apiFetch( {
		path: '/kubio/v1/get-recommendations-settings',
	} );

	return {
		type: 'UPDATE_RECOMMENDATION_SETTINGS',
		value: response,
	};
}
