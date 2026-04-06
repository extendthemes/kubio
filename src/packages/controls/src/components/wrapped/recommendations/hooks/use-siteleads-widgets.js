import { useGenericPlugin } from './use-generic-plugin';
import { SITELEADS_PLUGIN_SLUG, SITELEADS_PRO_PLUGIN_SLUG } from '../config';
import { getBackendData } from '@kubio/utils';

let proSlugForActivation = null;
if (
	getBackendData( 'kubioRecommendationSettings.siteleads.proIsInstalled' )
) {
	proSlugForActivation = SITELEADS_PRO_PLUGIN_SLUG;
}
const useSiteleads = () => {
	return useGenericPlugin( {
		pluginPath: 'siteleads',
		pluginSlug: SITELEADS_PLUGIN_SLUG,
		proSlugForActivation,
		listApiPath: '/kubio/v1/get_siteleads_widgets',
		initApiPath: '/kubio/v1/prepare_siteleads_plugin',
	} );
};

export { useSiteleads };
