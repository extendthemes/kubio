import { __ } from '@wordpress/i18n';
import { generateFormStore } from '../common/form-block/store';

const labelsByType = {
	forminator: __( 'Forminator', 'kubio' ),
	contactForm7: __( 'Contact Form 7', 'kubio' ),
	wpForms: __( 'WPForms', 'kubio' ),
};

const shortcodeTagByType = {
	forminator: 'forminator_form',
	wpForms: 'wpforms',
	contactForm7: 'contact-form-7',
};
const storeKey = 'kubio/block-library/contact-form';

const apiPath = '/kubio/v1/contact-form/forms_by_type';

const { useFormApi: useContactFormApi } = generateFormStore( {
	storeKey,
	shortcodeTagByType,
	labelsByType,
	apiPath,
} );

export { useContactFormApi, storeKey };
