import { STORE_KEY } from '@kubio/constants';
import { useWizard } from '@kubio/controls';
import { InfoIcon } from '@kubio/icons';
import { usePopupInsideModal } from '@kubio/utils';
import { Button, Flex, Popover, Tooltip } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Icon } from '@wordpress/icons';
import classnames from 'classnames';
import { findIndex, first, isEmpty, stubFalse, stubTrue } from 'lodash';
import shortid from 'shortid';
import { useIsAIConnected } from '../../hooks/use-ai-data';
import { StepsSidebar } from './steps-sidebar/index';

export const withStepWrapper = createHigherOrderComponent(
	( Step ) => ( props ) => {
		const validator = useRef( stubTrue );

		const [ displayConfirmation, setDisplayConfirmation ] =
			useState( false );
		const nextButtonRef = useRef();

		const isEmptyPage = useSelect( ( select ) => {
			const { getClientIdsWithDescendants, getBlock, getBlocks } =
				select( 'core/block-editor' );

			const { currentPageHasFSETemplate = stubFalse } =
				select( STORE_KEY ) || {};

			const isCurrentTemplateFSE = currentPageHasFSETemplate();

			let postContentClientId = null;

			if ( isCurrentTemplateFSE ) {
				postContentClientId = getClientIdsWithDescendants().find(
					( clientId ) =>
						getBlock( clientId )?.name === 'core/post-content'
				);

				if ( postContentClientId ) {
					return getBlocks( postContentClientId )?.length === 0;
				}
			}

			return getBlocks( postContentClientId )?.length === 0;
		}, [] );

		const setValidator = useCallback( ( nextValidator ) => {
			validator.current = nextValidator;
		}, [] );

		const {
			previousStep,
			nextStep,
			isLastStep,
			steps,
			activeStepName,
			finishLabel,
		} = useWizard();

		const [ nextStepIsDisabled, setNextStepIsDisabled ] = useState( false );
		const [ errors, setErrors ] = useState( {} );

		const {
			isSetup,
			onFinish,
			isNewPageWizard,
			data,
			updateData,
			isRegenerate,
		} = props;

		const [ isModified, setIsModified ] = useState( false );
		const timeoutRef = useRef();
		useEffect( () => {
			return () => clearTimeout( timeoutRef.current );
		}, [] );

		const wrappedUpdateData = useCallback(
			( ...args ) => {
				setIsModified( shortid.generate() );
				clearTimeout( timeoutRef.current );
				timeoutRef.current = setTimeout( () => {
					setIsModified( shortid.generate() );
				}, 500 );
				return updateData( ...args );
			},
			[ updateData ]
		);

		useEffect( () => {
			if ( isModified ) {
				const nextErrors = validator.current();
				const isValid =
					Object.values( nextErrors ).filter( Boolean ).length === 0;
				setNextStepIsDisabled( ! isValid );
				setErrors( nextErrors );
			}
		}, [ setNextStepIsDisabled, data, isModified ] );

		const onNext = useCallback( () => {
			const nextErrors = validator.current();
			const validState =
				Object.values( nextErrors ).filter( Boolean ).length === 0;

			if ( validState !== true ) {
				setErrors( nextErrors );
				setNextStepIsDisabled( true );
				return;
			}

			if ( isLastStep ) {
				if ( isSetup ) {
					return onFinish();
				}

				if ( isEmptyPage || isNewPageWizard || ! isRegenerate ) {
					return onFinish();
				}

				return setDisplayConfirmation( true );
			}

			nextStep();
		}, [
			isLastStep,
			nextStep,
			isSetup,
			isEmptyPage,
			isNewPageWizard,
			isRegenerate,
			onFinish,
		] );

		const isFirstStep = useMemo( () => {
			const availableSteps = steps.filter(
				( step ) => ! step.skipNavigation
			);

			const index = findIndex(
				availableSteps,
				( step ) => step.name === activeStepName
			);

			return index === 0;
		}, [ activeStepName, steps ] );

		const [ isAIConnected ] = useIsAIConnected();

		//needed for popups to be over the modals
		usePopupInsideModal( displayConfirmation );

		const buttonLabel = useMemo( () => {
			if ( ! isLastStep ) {
				return __( 'Next', 'kubio' );
			}

			if ( finishLabel ) {
				return finishLabel;
			}

			if ( isSetup ) {
				return __( 'Save changes', 'kubio' );
			}

			return __( 'Generate', 'kubio' );
		}, [ finishLabel, isLastStep, isSetup ] );

		const mergedNextStepDisabled = useMemo(
			() => ( isLastStep && ! isAIConnected ) || nextStepIsDisabled,
			[ isLastStep, isAIConnected, nextStepIsDisabled ]
		);

		const errorMessage = useMemo( () => {
			if ( isLastStep && ! isAIConnected ) {
				return __( 'Please connect to Kubio AI first.', 'kubio' );
			}

			return first(
				Object.values( errors ).filter( ( err ) => ! isEmpty( err ) )
			);
		}, [ errors, isAIConnected, isLastStep ] );

		return (
			<div className="kubio-ai-wizard-step-wrapper">
				<div className="kubio-ai-wizard-sidebar">
					<StepsSidebar />
				</div>
				<div className="kubio-ai-wizard-content">
					<div className="kubio-ai-wizard-step">
						<Step
							{ ...props }
							nextStepIsDisabled={ nextStepIsDisabled }
							setNextStepIsDisabled={ setNextStepIsDisabled }
							errors={ errors }
							setErrors={ setErrors }
							setValidator={ setValidator }
							updateData={ wrappedUpdateData }
							rawUpdateData={ updateData }
						/>
					</div>
					<div className="kubio-ai-wizard-footer">
						<div className="kubio-ai-wizard-footer__left-side"></div>
						<div className="kubio-ai-wizard-footer__right-side">
							{ displayConfirmation && (
								<Popover
									// inline={true}
									anchor={ nextButtonRef.current }
									placement="top"
									offset={ 10 }
									focusOnMount={ false }
									className="kubio-ai-wizard-confirmation"
									shift={ true }
									flip={ true }
								>
									<Flex
										className="kubio-ai-wizard-confirmation__message"
										align="flex-start"
									>
										<Icon icon={ InfoIcon } size={ 16 } />
										<p>
											{ __(
												'Looks like the current page already has content. This action will replace the current page content.',
												'kubio'
											) }
										</p>
									</Flex>
									<Flex justify="flex-end">
										<Button
											className="kubio-ai-button-tertiary has-text"
											onClick={ () =>
												setDisplayConfirmation( false )
											}
										>
											{ __( 'Back', 'kubio' ) }
										</Button>

										<Button
											onClick={ onFinish }
											className={
												'kubio-ai-button has-text'
											}
										>
											{ __( 'Continue', 'kubio' ) }
										</Button>
									</Flex>
								</Popover>
							) }
							<Button
								className="kubio-ai-button-tertiary has-text"
								onClick={ previousStep }
								disabled={ isFirstStep }
							>
								{ __( 'Back', 'kubio' ) }
							</Button>

							<Tooltip
								className="kubio-ai-wizard-error-tooltip-wrapper"
								placement="top"
								delay={ 0 }
								text={
									errorMessage ? (
										<span className="kubio-ai-wizard-error-tooltip">
											{ errorMessage }
										</span>
									) : null
								}
								hideOnClick={ false }
							>
								<div>
									<Button
										ref={ nextButtonRef }
										onClick={ onNext }
										disabled={ mergedNextStepDisabled }
										className={ classnames( 'has-text', {
											'kubio-ai-button': isLastStep,
											'kubio-ai-button-secondary':
												! isLastStep,
										} ) }
									>
										{ buttonLabel }
									</Button>
								</div>
							</Tooltip>
						</div>
					</div>
				</div>
			</div>
		);
	},
	'withStepWrapper'
);
