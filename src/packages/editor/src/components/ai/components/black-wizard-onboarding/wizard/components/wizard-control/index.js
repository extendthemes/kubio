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
	// eslint-disable-next-line jsx-a11y/label-has-associated-control -- a visual label for the step, the control is a sibling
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
