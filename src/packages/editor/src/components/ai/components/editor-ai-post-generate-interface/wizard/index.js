import { steps } from './steps';
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import { Button, Popover } from '@wordpress/components';
import { arrowLeft, Icon, close } from '@wordpress/icons';
import _ from 'lodash';
import { __, sprintf } from '@wordpress/i18n';
import { useGetGlobalSessionProp } from '@kubio/editor-data';

const WizardContext = createContext( {} );
import { KubioAI } from '@kubio/icons';
import { useImageStep, IMAGE_TYPES } from './steps/image-step';
import { useDispatch } from '@wordpress/data';
import { mergeNoArrays, staticAssetURL } from '@kubio/utils';
import { BlackWizardSidebarSlotFill } from '../../black-wizard-skeleton';
import { OverlayClicked } from '../../black-wizard-skeleton/overlay-clicked';

const Wizard = ( { onFinish, overlayClicked } ) => {
	const [ currentStepIndex, setCurrentStepIndex ] = useState( 0 );
	const [ wizardContextData, setWizardContextData ] = useState( {} );

	const [ currentSavedImages, setCurrentSavedImages ] = useState( new Map() );

	const aiFrontPageHeroImageVariantsData = useGetGlobalSessionProp(
		'aiFrontPageHeroImageVariantsData',
		null
	);

	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const { openSidebar, setIsNavigationPanelOpened } =
		useDispatch( 'kubio/edit-site' ) || {};
	//unselect block when this sidebar is shown
	useEffect( () => {
		clearSelectedBlock().then( () => {
			openSidebar?.( 'document' );
		} );
		setIsNavigationPanelOpened?.( false );
	}, [ clearSelectedBlock, openSidebar, setIsNavigationPanelOpened ] );

	const footerRef = useRef();
	const onWizardDataChange = useCallback(
		( changes ) => {
			const newWizardData = mergeNoArrays(
				{},
				wizardContextData,
				changes
			);
			setWizardContextData( newWizardData );
		},
		[ wizardContextData ]
	);
	const imageSteps = Object.values( IMAGE_TYPES );
	const filteredSteps = useMemo( () => {
		return steps.filter( ( step ) => {
			if ( ! imageSteps.includes( step.value ) ) {
				return true;
			}

			//if there is no data for the step value it means that no image/slideshow is set for that type
			return ! _.isEmpty(
				_.get( aiFrontPageHeroImageVariantsData, step.value )
			);
		} );
	}, [ aiFrontPageHeroImageVariantsData ] );

	const currentStep = filteredSteps[ currentStepIndex ];
	const { nextButtonLabel, Component } = currentStep;
	const { saveImageOnNext } = useImageStep( {
		type: currentStep.value,
	} );
	const onNext = () => {
		if (
			! _.isEmpty( aiFrontPageHeroImageVariantsData ) &&
			imageSteps.includes( currentStep.value )
		) {
			let contextImages = wizardContextData?.currentSelectedImage;
			if ( ! Array.isArray( contextImages ) ) {
				contextImages = [ contextImages ];
			}

			contextImages.forEach( ( contextImage, index ) => {
				let changeImageOptions;

				if ( currentStep.value === IMAGE_TYPES.BG_SLIDESHOW ) {
					changeImageOptions = {
						updateToLocalSlideshowImage: true,
						slideshowIndex: index,
					};
				}
				const image = saveImageOnNext(
					currentSavedImages,
					contextImage,
					changeImageOptions
				);
			} );
		}

		if ( currentStepIndex !== filteredSteps.length - 1 ) {
			setCurrentStepIndex( currentStepIndex + 1 );
			return;
		}

		setCurrentStepIndex( 0 );
		onFinish?.();
	};

	const onBack = () => {
		if ( currentStepIndex === 0 ) {
			return;
		}
		setCurrentStepIndex( currentStepIndex - 1 );
	};

	// eslint-disable-next-line @wordpress/valid-sprintf
	const currentStepHeader = sprintf(
		// translators: %1$s is the current step index, %2$s is the total number of steps
		__( 'Step %1$s of %2$s', 'kubio' ),
		currentStepIndex + 1,
		filteredSteps.length
	);

	const wizardContextProviderData = useMemo( () => {
		return {
			wizardContextData,
			onWizardDataChange,
		};
	}, [ wizardContextData, onWizardDataChange ] );

	return (
		<BlackWizardSidebarSlotFill.Fill>
			<div className="kubio-editor-ai-post-generate-interface__wizard">
				<div className="kubio-editor-ai-post-generate-interface__wizard__header">
					<div className="kubio-editor-ai-post-generate-interface__wizard__header__container">
						<Icon
							className="kubio-ai-logo-animated kubio-ai-logo-colored"
							icon={ KubioAI }
						/>
						<span>{ __( 'Finishing Touches', 'kubio' ) }</span>
					</div>

					<p className="kubio-editor-ai-post-generate-interface__wizard__header__current-step-header">
						{ currentStepHeader }
					</p>
				</div>
				<div className="kubio-editor-ai-post-generate-interface__wizard__content">
					<WizardContext.Provider value={ wizardContextProviderData }>
						<Component />
					</WizardContext.Provider>
				</div>
				<div
					ref={ footerRef }
					className="kubio-editor-ai-post-generate-interface__wizard__footer"
				>
					<Button
						icon={ arrowLeft }
						onClick={ onBack }
						disabled={ currentStepIndex === 0 }
					/>
					<Button onClick={ onNext } className="kubio-ai-button">
						{ nextButtonLabel }
					</Button>

					{ overlayClicked && (
						<OverlayClicked footerRef={ footerRef } />
					) }
				</div>
			</div>
		</BlackWizardSidebarSlotFill.Fill>
	);
};

const useWizardData = () => {
	return useContext( WizardContext );
};
export { Wizard, useWizardData };
