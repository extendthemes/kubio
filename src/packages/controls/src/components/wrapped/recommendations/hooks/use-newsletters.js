import { useGenericPlugin } from './use-generic-plugin';
import { NEWSLETTER_PLUGIN_SLUG, NEWSLETTER_PRO_PLUGIN_SLUG } from '../config';
import { getBackendData } from '@kubio/utils';

// when the PRO build is installed, activate it instead of installing the free one
let proSlugForActivation = null;
if (
	getBackendData( 'kubioRecommendationSettings.newsletters.proIsInstalled' )
) {
	proSlugForActivation = NEWSLETTER_PRO_PLUGIN_SLUG;
}
const useNewsletters = () => {
	return useGenericPlugin( {
		pluginPath: 'newsletters',
		pluginSlug: NEWSLETTER_PLUGIN_SLUG,
		proSlugForActivation,
		listApiPath: '/kubio/v1/get_newsletters',
		initApiPath: '/kubio/v1/prepare_newsletter_plugin',
	} );
};

export { useNewsletters };
