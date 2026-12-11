import { ControlNotice } from '@kubio/controls';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { FormFields } from './fields';
import { FormButton } from './form-submit';

export const FormElementsSettings = () => {
	const isKubioTheme = useSelect( ( select ) => {
		return select( 'kubio/edit-site' )?.getSettings()?.isKubioTheme || null;
	} );

	return (
		<>
			<FormFields />
			<FormButton
				styledElement={ 'form-button' }
				title={ __( 'Form button', 'kubio' ) }
			/>
			<FormButton
				styledElement={ 'form-submit-button' }
				title={ __( 'Form submit button', 'kubio' ) }
			/>
			<FormButton
				styledElement={ 'form-reset-button' }
				title={ __( 'Form reset button', 'kubio' ) }
			/>

			{ ! isKubioTheme && (
				<ControlNotice
					className={ 'notice-general-settings' }
					content={ __(
						'These settings are applied to Kubio blocks and the blocks within.',
						'kubio'
					) }
				/>
			) }
		</>
	);
};
