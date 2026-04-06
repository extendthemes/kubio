import { useAIData } from '@kubio/ai';
import { STORE_KEY } from '@kubio/constants';
import { useGetGlobalSessionProp } from '@kubio/editor-data';
import { getBackendData } from '@kubio/utils';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import { noop } from 'lodash';
import { useBlackWizardContext } from '../black-wizard-skeleton';
import { Wizard } from './wizard';
import { OnboardingKubioBlinkingLoader } from './wizard/components/onboarding-kubio-blinking-loader';

const autoStartBlackWizardOnboarding = getBackendData(
	'autoStartBlackWizardOnboarding'
);
let blackWizardOnboardingFinished = false;
const useShowBlackWizardOnboarding = ( {
	setShowBlackWizard,
	setShowSidebar,
} ) => {
	const isReady = useGetGlobalSessionProp( 'ready' );
	const [ aiData, setAIData ] = useAIData();
	const { getAIDataInRealTime } = aiData;
	const { isAIEnabled, canStartWithBlackWizardOnboarding } = useSelect(
		( select ) => {
			const { isAICapabilityEnabled, getSettings } = select( STORE_KEY );

			const settings = getSettings();

			return {
				isAIEnabled: isAICapabilityEnabled(),
				canStartWithBlackWizardOnboarding:
					!! settings.startWithBlackWizardOnboarding &&
					! blackWizardOnboardingFinished,
			};
		},
		[]
	);
	const { record: aiRecord } = getAIDataInRealTime();
	//the black wizard onboarding should be available only for themes that have ai structure
	const importDesignAiStructure = getBackendData(
		'importDesignAiStructure',
		false
	);
	const canShowBlackWizardOnboarding =
		canStartWithBlackWizardOnboarding &&
		isReady &&
		isAIEnabled &&
		importDesignAiStructure &&
		! blackWizardOnboardingFinished &&
		!! aiRecord;
	useEffect( () => {
		if ( canShowBlackWizardOnboarding ) {
			const timeoutValue = ! autoStartBlackWizardOnboarding ? 0 : 2000;
			if ( autoStartBlackWizardOnboarding ) {
				const generatingClass =
					'kubio-black-wizard-onboarding-generating';
				const ownerDocument =
					document.querySelector( '.kubio-iframe' )?.contentDocument;
				ownerDocument.body.classList.add( generatingClass );
				setShowSidebar( false );
			}
			setTimeout( () => {
				setShowBlackWizard( true );
			}, timeoutValue );
		}
	}, [ canShowBlackWizardOnboarding ] );

	const blackWizardOnboardingWillBeVisible =
		canStartWithBlackWizardOnboarding && ! blackWizardOnboardingFinished;
	return { canShowBlackWizardOnboarding, blackWizardOnboardingWillBeVisible };
};

const BlackWizardOnboarding = () => {
	const {
		showBlackWizard,
		setShowBlackWizard,
		overlayClicked,
		setOverlayClicked,
		setShowSidebar,
	} = useBlackWizardContext();

	const { canShowBlackWizardOnboarding, blackWizardOnboardingWillBeVisible } =
		useShowBlackWizardOnboarding( {
			showBlackWizard,
			setShowBlackWizard,
			setShowSidebar,
		} );

	const { fetchRecommendations = noop } =
		useDispatch( 'kubio/recommendations' ) || {};

	//Somtimes we wait for other dependencies like ai data but we want to show the loader a little more so if we know we'll have the black wizard but not
	//all the data is ready show the same loader until we're ready to show the generation
	if ( ! showBlackWizard ) {
		return (
			<>
				{ blackWizardOnboardingWillBeVisible && (
					<OnboardingKubioBlinkingLoader />
				) }
			</>
		);
	}

	const onFinish = () => {
		document.body.classList.remove(
			'kubio-will-have-black-wizard-onboarding'
		);
		blackWizardOnboardingFinished = true;
		setShowBlackWizard( false );
		fetchRecommendations();
	};

	return (
		<>
			{ canShowBlackWizardOnboarding && (
				<Wizard
					onFinish={ onFinish }
					overlayClicked={ overlayClicked }
					setOverlayClicked={ setOverlayClicked }
				/>
			) }
		</>
	);
};

export { BlackWizardOnboarding };
