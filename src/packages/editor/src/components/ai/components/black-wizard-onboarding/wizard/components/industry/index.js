import {
	IndustrySuggestionsControl,

} from '@kubio/ai';
import { getBackendData } from '@kubio/utils';
import { useState, useEffect, useMemo } from '@wordpress/element';
import { useGetLanguage } from './use-get-language';
import _ from 'lodash';
import { useGetWebsiteType } from './use-get-website-type';
import { __, sprintf } from '@wordpress/i18n';
import { WizardControl } from '../wizard-control';
import { select as rootSelect } from '@wordpress/data';

const Industry = ( {
	updateLocalAIDataPath,
	getSiteContextValue,
	validationErrors,
	getLocalAIDataInRealTime,
} ) => {
	const [ websiteIndustry, setWebsiteIndustry ] = useState(
		getSiteContextValue( 'industry', null )
	);

	const { websiteLanguage } = useGetLanguage( {
		getSiteContextValue,
		updateLocalAIDataPath,
	} );

	const { websiteType } = useGetWebsiteType( {
		getSiteContextValue,
		updateLocalAIDataPath,
	} );

	const updateSiteIndustry = ( value ) => {
		setWebsiteIndustry( value );

		const changes = [ [ 'siteContext.industry', value ] ];
		updateLocalAIDataPath( changes );

	};
	const industryValidationError = validationErrors?.industry;
	return (
		<WizardControl
			className="kubio-black-wizard-onboarding__industry"
			error={ industryValidationError }
		>
			<WizardControl.Label>
				{ __( '3. What is your website about?', 'kubio' ) }
			</WizardControl.Label>
			<IndustrySuggestionsControl
				value={ websiteIndustry }
				onChange={ updateSiteIndustry }
				menuClassName="kubio-black-wizard-onboarding__industry__menu"
				dropdownOnTheRight={ true }
			/>
			{ industryValidationError && (
				<WizardControl.Error>
					{ industryValidationError }
				</WizardControl.Error>
			) }
		</WizardControl>
	);
};
export { Industry };
