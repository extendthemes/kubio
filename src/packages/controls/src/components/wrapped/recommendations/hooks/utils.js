import { useDispatch, useSelect } from '@wordpress/data';
import _, { noop } from 'lodash';

const EMPTY_OBJECT = Object.freeze( {} );

const usePluginData = ( pluginPath ) => {
	const recommendationSettings = useSelect( ( select ) => {
		const { getRecommendationSettings = () => {} } =
			select( 'kubio/recommendations' ) || {};

		return getRecommendationSettings();
	}, [] );

	const { updateRecommendationSettings = noop } =
		useDispatch( 'kubio/recommendations' ) || {};

	const {
		pluginIsActive,
		pluginIsInstalled,
		itemsList = [],
		inited,
	} = recommendationSettings?.[ pluginPath ] || {};

	const onSetPluginInstalled = () => {
		const changes = {
			[ pluginPath ]: {
				pluginIsActive: true,
			},
		};
		updateRecommendationSettings( changes );
	};

	const onSetPluginInited = ( items = [] ) => {
		const changes = {
			[ pluginPath ]: {
				inited: true,
			},
		};
		if ( ! _.isEmpty( items ) ) {
			_.set( changes, `${ pluginPath }.itemsList`, items );
		}
		updateRecommendationSettings( changes );
	};

	const onSetPluginItemsList = ( items = [] ) => {
		if ( _.isEmpty( items ) ) {
			items = [];
		}
		const changes = {
			[ pluginPath ]: {
				itemsList: items,
			},
		};
		updateRecommendationSettings( changes );
	};

	const onSetPluginDefaultData = ( data = {} ) => {
		const changes = {
			[ pluginPath ]: {
				initialData: data,
			},
		};
		updateRecommendationSettings( changes );
	};

	return {
		pluginIsActive,
		pluginIsInstalled,
		itemsList,
		inited,
		onSetPluginInstalled,
		onSetPluginItemsList,
		onSetPluginInited,
		onSetPluginDefaultData,
	};
};

export { usePluginData };
