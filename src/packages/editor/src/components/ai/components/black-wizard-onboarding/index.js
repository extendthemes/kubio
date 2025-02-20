import {
	useGetGlobalSessionProp,
	useSetGlobalSessionProp,
} from '@kubio/editor-data';
import { useSelect } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import {
	createPortal,
	useLayoutEffect,
	useMemo,
	useState,
	memo,
	useEffect,
} from '@wordpress/element';
import classnames from 'classnames';
import { Wizard } from './wizard';
import { Button } from '@wordpress/components';
import { useBlackWizardContext } from '../black-wizard-skeleton';
import { getBackendData } from '@kubio/utils';

const autoStartBlackWizardOnboarding = getBackendData(
	'autoStartBlackWizardOnboarding'
);
let blackWizardOnboardingFinished = false;
const useShowBlackWizardOnboarding = ( {
	setShowBlackWizard,
	setShowSidebar,
} ) => {
	const isReady = useGetGlobalSessionProp( 'ready' );

	const { isAIEnabled, startWithBlackWizardOnboarding } = useSelect(
		( select ) => {
			const { isAICapabilityEnabled, getSettings } = select( STORE_KEY );

			const settings = getSettings();

			return {
				isAIEnabled: isAICapabilityEnabled(),
				startWithBlackWizardOnboarding:
					settings.startWithBlackWizardOnboarding ||
					autoStartBlackWizardOnboarding ||
					false,
			};
		},
		[]
	);

	//the black wizard onboarding should be available only for themes that have ai structure
	const importDesignAiStructure = getBackendData(
		'importDesignAiStructure',
		false
	);
	useEffect( () => {
		if (
			startWithBlackWizardOnboarding &&
			isReady &&
			isAIEnabled &&
			importDesignAiStructure &&
			! blackWizardOnboardingFinished
		) {
			//used to hide the top bar while loading

			setTimeout( () => {
				if ( autoStartBlackWizardOnboarding ) {
					setShowSidebar( false );
				}
				setShowBlackWizard( true );
			}, 0 );
		}
	}, [ startWithBlackWizardOnboarding, isReady, isAIEnabled ] );

	const showBlackWizardOnboarding =
		isReady &&
		isAIEnabled &&
		startWithBlackWizardOnboarding &&
		! blackWizardOnboardingFinished;

	return showBlackWizardOnboarding;
};

const BlackWizardOnboarding = () => {
	const {
		showBlackWizard,
		setShowBlackWizard,
		overlayClicked,
		setOverlayClicked,
		setShowSidebar,
	} = useBlackWizardContext();

	const showBlackWizardOnboarding = useShowBlackWizardOnboarding( {
		showBlackWizard,
		setShowBlackWizard,
		setShowSidebar,
	} );

	if ( ! showBlackWizardOnboarding ) {
		return <></>;
	}

	const onFinish = () => {
		document.body.classList.remove(
			'kubio-will-have-black-wizard-onboarding'
		);
		blackWizardOnboardingFinished = true;
		setShowBlackWizard( false );
	};
	return (
		<Wizard
			onFinish={ onFinish }
			overlayClicked={ overlayClicked }
			setOverlayClicked={ setOverlayClicked }
		/>
	);
};

export { BlackWizardOnboarding };
