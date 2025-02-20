import { useEffect, useRef } from '@wordpress/element';
import clsx from 'clsx';

const WizardControl = ( { className, error, children } ) => {
	return (
		<div
			className={ clsx(
				className,
				'kubio-black-wizard-onboarding__control',
				{ 'kubio-black-wizard-onboarding__control--with-error': error }
			) }
		>
			{ children }
		</div>
	);
};

const WizardControlLabel = ( { children } ) => {
	return <label>{ children }</label>;
};

const WizardControlError = ( { children } ) => {
	return (
		<div className="kubio-black-wizard-onboarding__control__error">
			{ children }
		</div>
	);
};
WizardControl.Label = WizardControlLabel;
WizardControl.Error = WizardControlError;
export { WizardControl };
