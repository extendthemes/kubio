import { useWizard } from '@kubio/controls';
import { useMemo } from '@wordpress/element';
import classNames from 'classnames';
import { noop } from 'lodash';

export const StepsSidebar = () => {
	const { activeStep, goToStep, steps } = useWizard();

	const availableSteps = useMemo( () => {
		return steps
			.map( ( step, index ) => {
				if ( step.skipNavigation ) {
					return null;
				}

				return {
					step,
					index,
				};
			} )
			.filter( Boolean );
	}, [ steps ] );

	return (
		<div className="kubio-ai-wizard-sidebar-steps">
			{ availableSteps.map( ( { step, index }, stepNo ) => {
				return (
					// eslint-disable-next-line jsx-a11y/click-events-have-key-events
					<div
						key={ step.name }
						className={ classNames(
							'kubio-ai-wizard-sidebar-step',
							{
								'kubio-ai-wizard-sidebar-step--passed':
									activeStep > index,
								'kubio-ai-wizard-sidebar-step--current':
									activeStep === index,
							}
						) }
						tabIndex={ 0 }
						role={ 'button' }
						onClick={ () =>
							index < activeStep ? goToStep( step.name ) : noop
						}
					>
						<div
							className={
								'kubio-ai-wizard-sidebar-step-number-container'
							}
						>
							<div
								className={
									'kubio-ai-wizard-sidebar-step-number'
								}
							>
								{ stepNo + 1 }
							</div>
						</div>
						<div className={ 'kubio-ai-wizard-sidebar-step-text' }>
							{ step.label && <h4>{ step.label }</h4> }
							{ step.description && <p>{ step.description }</p> }
						</div>
					</div>
				);
			} ) }
		</div>
	);
};
