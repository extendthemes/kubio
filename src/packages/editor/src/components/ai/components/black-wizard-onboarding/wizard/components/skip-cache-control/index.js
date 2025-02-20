import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { CheckboxControl } from '@wordpress/components';
import { WizardControl } from '../wizard-control';


const SkipCacheControl = ( { getLocalAIDataInRealTime } ) => {
	const [ skipCache, setSkipCache ] = useState( false );

	const onChangeSkipCache = ( newValue ) => {
		top.kubioGuestAiSkipCache = newValue;
		setSkipCache( newValue );

	};
	return (
		<WizardControl>
			<CheckboxControl
				__nextHasNoMarginBottom
				label={ __( 'Skip cache when generating with ai?', 'kubio' ) }
				checked={ skipCache }
				onChange={ onChangeSkipCache }
			/>
		</WizardControl>
	);
};

export { SkipCacheControl };
