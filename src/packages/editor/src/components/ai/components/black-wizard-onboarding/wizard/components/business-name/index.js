import { WizardControl } from '../wizard-control';
import { __ } from '@wordpress/i18n';
import {
	GutentagSelectControl,
	InputControl,
	SuggestionsInput,
	TextareaControl,
} from '@kubio/controls';
import { useEntityProp } from '@wordpress/core-data';
import { useState } from '@wordpress/element';
import { WebsiteLogo } from '../website-logo';

const BusinessName = ( {
	localAIDataRef,
	getLocalAIDataInRealTime,
	updateLocalAIDataPath,
	getSiteContextValue,
	validationErrors,
} ) => {
	const [ localBusinessName, setLocalBusinessName ] = useState(
		getSiteContextValue( 'business_name', null )
	);
	const [ , setTitle ] = useEntityProp( 'root', 'site', 'title' );
	const onChangeBusinessName = ( newValue ) => {
		setLocalBusinessName( newValue );
		const changes = [ [ 'siteContext.business_name', newValue ] ];
		updateLocalAIDataPath( changes );
		setTitle( newValue );

	};
	const nameValidationError = validationErrors?.businessName;
	return (
		<WizardControl error={ nameValidationError }>
			<WizardControl.Label>
				{ __( '2. What is your website name?', 'kubio' ) }
			</WizardControl.Label>
			<InputControl
				value={ localBusinessName }
				onChange={ onChangeBusinessName }
			/>
			{ nameValidationError && (
				<WizardControl.Error>
					{ nameValidationError }
				</WizardControl.Error>
			) }
			<WebsiteLogo
				updateLocalAIDataPath={ updateLocalAIDataPath }
				localAIDataRef={ localAIDataRef }
				getLocalAIDataInRealTime={ getLocalAIDataInRealTime }
				getSiteContextValue={ getSiteContextValue }
			/>
		</WizardControl>
	);
};
export { BusinessName };
