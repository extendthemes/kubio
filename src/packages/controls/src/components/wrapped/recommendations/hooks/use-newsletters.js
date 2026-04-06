import { useGenericPlugin } from './use-generic-plugin';
import { NEWSLETTER_PLUGIN_SLUG } from '../config';

const useNewsletters = () => {
	return useGenericPlugin( {
		pluginPath: 'newsletters',
		pluginSlug: NEWSLETTER_PLUGIN_SLUG,
		listApiPath: '/kubio/v1/get_newsletters',
		initApiPath: '/kubio/v1/prepare_newsletter_plugin',
	} );
};

export { useNewsletters };
