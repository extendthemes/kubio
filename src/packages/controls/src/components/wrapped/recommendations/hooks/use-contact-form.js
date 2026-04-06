import { useGenericPlugin } from './use-generic-plugin';
import { CONTACT_FORM_PLUGIN_SLUG } from '../config';

const useContactForms = () => {
	return useGenericPlugin( {
		pluginPath: 'contactForm',
		pluginSlug: CONTACT_FORM_PLUGIN_SLUG,
		listApiPath: '/kubio/v1/get_contact_forms',
		initApiPath: '/kubio/v1/prepare_contact_form_plugin',
	} );
};

export { useContactForms };
