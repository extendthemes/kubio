import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
} from '@wordpress/element';
import { Wizard as Base, useWizard as useWizardBase } from 'react-use-wizard';

import { Button, Flex, FlexBlock, Icon } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { arrowLeft, arrowRight, check } from '@wordpress/icons';
import classNames from 'classnames';
import { findIndex, isFunction } from 'lodash';

const wizardContext = createContext( {
	steps: [],
	finishLabel: null,
} );

const useWizard = () => {
	const { steps, finishLabel = null } = useContext( wizardContext );
	const {
		nextStep,
		previousStep,
		goToStep: goToStepBase,
		handleStep,
		isLoading,
		activeStep,
		stepCount,
		isFirstStep,
		isLastStep,
	} = useWizardBase();

	const goToStep = useCallback(
		( name ) => {
			const index = findIndex( steps, ( step ) => step.name === name );
			goToStepBase( index );
		},
		[ goToStepBase, steps ]
	);

	const activeStepName = useMemo( () => {
		return steps[ activeStep ].name;
	}, [ activeStep, steps ] );

	return {
		steps,
		nextStep,
		previousStep,
		goToStepIndex: goToStepBase,
		goToStep,
		handleStep,
		isLoading,
		activeStep,
		activeStepName,
		stepCount,
		isFirstStep,
		isLastStep,
		finishLabel,
	};
};

export const PageControlIcon = () => (
	<svg width="8" height="8" fill="none" xmlns="http://www.w3.org/2000/svg">
		<circle cx="4" cy="4" r="4" />
	</svg>
);

const Dots = () => {
	const { activeStep, stepCount, goToStepIndex } = useWizard();

	return (
		<ul className="kubio-wizard-dots">
			{ Array.from( { length: stepCount } ).map( ( _, step ) => (
				<li
					key={ step }
					// Set aria-current="step" on the active page, see https://www.w3.org/TR/wai-aria-1.1/#aria-current
					aria-current={ step === activeStep ? 'step' : undefined }
				>
					<Button
						key={ step }
						icon={ <PageControlIcon /> }
						aria-label={ sprintf(
							/* translators: 1: current page number 2: total number of pages */
							__( 'Step %1$d of %2$d', 'kubio' ),
							step + 1,
							stepCount
						) }
						onClick={ () => goToStepIndex( step ) }
					/>
				</li>
			) ) }
		</ul>
	);
};

const Footer = ( {
	onFinish,
	steps,
	showDots = true,
	backLabelGenerator,
	nextLabelGenerator,
	finishLabel = __( 'Finish', 'kubio' ),
	initialBackButton,
} ) => {
	const wizardState = useWizard();
	const { previousStep, nextStep, isLastStep, isFirstStep, activeStep } =
		wizardState;

	const onFinishRef = useRef( onFinish );
	useEffect( () => {
		onFinishRef.current = onFinish;
	}, [ onFinish ] );

	const onNext = useCallback( () => {
		if ( ! isLastStep ) {
			nextStep();
		} else {
			onFinishRef.current();
		}
	}, [ isLastStep, nextStep ] );

	const onBack = useCallback( () => {
		if ( ! isFirstStep ) {
			previousStep();
		} else {
			initialBackButton.onClick();
		}
	}, [ initialBackButton, isFirstStep, previousStep ] );

	const backLabel = useMemo( () => {
		if ( isFunction( backLabelGenerator ) ) {
			return backLabelGenerator( {
				previousStep,
				nextStep,
				isLastStep,
				isFirstStep,
				activeStep,
			} );
		}

		if ( isFirstStep ) {
			return initialBackButton.label || __( 'Cancel', 'kubio' );
		}

		return steps[ activeStep - 1 ]?.label || __( 'Back', 'kubio' );
	}, [
		activeStep,
		backLabelGenerator,
		initialBackButton.label,
		isFirstStep,
		isLastStep,
		nextStep,
		previousStep,
		steps,
	] );

	const nextLabel = useMemo( () => {
		if ( isFunction( nextLabelGenerator ) ) {
			return nextLabelGenerator( {
				previousStep,
				nextStep,
				isLastStep,
				isFirstStep,
				activeStep,
			} );
		}

		if ( isLastStep ) {
			return finishLabel;
		}

		return steps[ activeStep + 1 ]?.label || __( 'Back', 'kubio' );
	}, [
		activeStep,
		finishLabel,
		isFirstStep,
		isLastStep,
		nextLabelGenerator,
		nextStep,
		previousStep,
		steps,
	] );

	const showBackButton =
		! isFirstStep || ( isFirstStep && initialBackButton );

	return (
		<div className="kubio-wizard-footer">
			<Flex align="center" gap={ 10 }>
				<FlexBlock>
					<div style={ { textAlign: 'left' } }>
						{ showBackButton && (
							<Button onClick={ onBack } className="has-text">
								<Icon
									icon={ arrowLeft }
									className={ isFirstStep && 'hidden' }
								/>
								{ backLabel }
							</Button>
						) }
					</div>
				</FlexBlock>
				<FlexBlock>{ showDots && <Dots /> }</FlexBlock>
				<FlexBlock>
					<div style={ { textAlign: 'right' } }>
						<Button
							onClick={ onNext }
							variant="primary"
							className="has-text has-icon-right"
						>
							{ nextLabel }
							<Icon icon={ isLastStep ? check : arrowRight } />
						</Button>
					</div>
				</FlexBlock>
			</Flex>
		</div>
	);
};

const ContentWrapper = ( props ) => (
	<div
		{ ...props }
		className={ classNames( 'kubio-wizard-content', props.className ) }
	></div>
);

const Wizard = ( {
	steps,
	onFinish,
	Header = null,
	Footer: FooterComponent = Footer,
	Wrapper = ContentWrapper,
	startStep = '',
	className = '',
	showDots = true,
	initialBackButton,
	finishLabel = __( 'Finish', 'kubio' ),
	backLabelGenerator = null,
	nextLabelGenerator = null,
	stepRender = null,
} ) => {
	const startIndex = useMemo( () => {
		const foundIndex = findIndex(
			steps,
			( step ) => step.name === startStep
		);
		return Math.max( 0, foundIndex );
	}, [ startStep, steps ] );

	return (
		<div className={ `kubio-wizard ${ className }` }>
			<Base
				startIndex={ startIndex }
				header={ Header }
				wrapper={ <Wrapper /> }
				footer={
					FooterComponent ? (
						<FooterComponent
							initialBackButton={ initialBackButton }
							onFinish={ onFinish }
							showDots={ showDots }
							steps={ steps }
							finishLabel={ finishLabel }
							backLabelGenerator={ backLabelGenerator }
							nextLabelGenerator={ nextLabelGenerator }
						/>
					) : (
						<></>
					)
				}
			>
				{ steps.map( ( step ) =>
					stepRender ? stepRender( step ) : step.component
				) }
			</Base>
		</div>
	);
};

const WizardWithContext = ( {
	steps,
	onFinish,
	Header = null,
	Wrapper = ContentWrapper,
	startStep = '',
	className = '',
	showDots = true,
	initialBackButton,
	finishLabel = null,
	backLabelGenerator = null,
	nextLabelGenerator = null,
	Footer: FooterComponent,
	stepRender = null,
} ) => {
	return (
		<wizardContext.Provider value={ { steps, finishLabel } }>
			<Wizard
				steps={ steps }
				onFinish={ onFinish }
				Header={ Header }
				Wrapper={ Wrapper }
				startStep={ startStep }
				className={ className }
				showDots={ showDots }
				initialBackButton={ initialBackButton }
				finishLabel={ finishLabel }
				backLabelGenerator={ backLabelGenerator }
				nextLabelGenerator={ nextLabelGenerator }
				Footer={ FooterComponent }
				stepRender={ stepRender }
			/>
		</wizardContext.Provider>
	);
};

export { WizardWithContext as Wizard, useWizard };
