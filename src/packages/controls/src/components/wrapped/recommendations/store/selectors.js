export const getRecommendationSettings = ( state ) => {
	return state.settings?.kubioRecommendationSettings || {};
};
