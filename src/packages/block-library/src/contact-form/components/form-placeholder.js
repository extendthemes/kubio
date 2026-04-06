import { __ } from '@wordpress/i18n';
import { BlockIcons } from '@kubio/icons';
import { ShortcodeControls } from '../../common/form-block';
import { BlockPlaceholder } from '@kubio/controls';
import { properties } from '../config';
import { storeKey, useContactFormApi } from '../use-contact-form-api';
import { DEFAULT_PLUGIN_FOR_PURPOSE } from '@kubio/constants';
const description = __(
	'Use one of the existing contact forms available, or paste a custom shortcode',
	'kubio'
);
const title = __( 'Contact form', 'kubio' );

const FormPlaceholder = ( { dataHelper, ...props } ) => {
	return (
		<BlockPlaceholder
			title={ title }
			description={ description }
			icon={ BlockIcons.Contact }
		>
			<ShortcodeControls
				dataHelper={ dataHelper }
				formListStore={ storeKey }
				useFormApi={ useContactFormApi }
				supportedPlugins={ properties.supportedPlugins }
				isForPlaceholder={ true }
				pluginSlug={ DEFAULT_PLUGIN_FOR_PURPOSE.CONTACT_FORM }
				{ ...props }
			/>
		</BlockPlaceholder>
	);
};

export { FormPlaceholder };
