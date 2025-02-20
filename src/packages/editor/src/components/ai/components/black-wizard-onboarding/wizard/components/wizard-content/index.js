import { ColorScheme } from '../color-scheme';
import { Typography } from '../typography';
import { Industry } from '../industry';
import { BusinessName } from '../business-name';
import { WebsiteLogo } from '../website-logo';
import { __ } from '@wordpress/i18n';
import { WizardControl } from '../wizard-control';
import { SkipCacheControl } from '../skip-cache-control';

const WizardContent = ( {
	updateLocalAIDataPath,
	localAIDataRef,
	getLocalAIDataInRealTime,
	getSiteContextValue,
	validationErrors,
} ) => {
	return (
		<>
			<WizardControl>
				<WizardControl.Label>
					{ __( '1. Your Favorite Colors and Fonts', 'kubio' ) }
				</WizardControl.Label>
				<div className="kubio-black-wizard-onboarding__colors-fonts-group">
					<ColorScheme />
					<Typography />
				</div>
			</WizardControl>
			<BusinessName
				updateLocalAIDataPath={ updateLocalAIDataPath }
				localAIDataRef={ localAIDataRef }
				getLocalAIDataInRealTime={ getLocalAIDataInRealTime }
				getSiteContextValue={ getSiteContextValue }
				validationErrors={ validationErrors }
			/>

			<Industry
				updateLocalAIDataPath={ updateLocalAIDataPath }
				localAIDataRef={ localAIDataRef }
				getLocalAIDataInRealTime={ getLocalAIDataInRealTime }
				getSiteContextValue={ getSiteContextValue }
				validationErrors={ validationErrors }
			/>


		</>
	);
};

export { WizardContent };
