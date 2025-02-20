import {
	useGetGlobalSessionProp,
	useSetGlobalSessionProp,
} from '@kubio/editor-data';

import { Wizard } from './wizard';

import { useBlackWizardContext } from '../black-wizard-skeleton';
import { useEffect } from '@wordpress/element';

const EditorAiPostGenerateInterface = () => {
	const {
		showBlackWizard,
		setShowBlackWizard,
		overlayClicked,
		setOverlayClicked,
	} = useBlackWizardContext();
	const showAiPostGenerateInterface = useGetGlobalSessionProp(
		'showAiPostGenerateInterface',
		false
	);
	const setShowAiPostGenerateInterface = useSetGlobalSessionProp(
		'showAiPostGenerateInterface'
	);

	useEffect( () => {
		if ( showAiPostGenerateInterface && ! showBlackWizard ) {
			setShowBlackWizard( true );
		}
	}, [ showAiPostGenerateInterface ] );

	const isVisible = showAiPostGenerateInterface;

	if ( ! isVisible ) {
		return <></>;
	}

	const onHideSidebar = () => {
		setShowAiPostGenerateInterface( false );
		setShowBlackWizard( false );
	};
	return (
		<Wizard
			onFinish={ onHideSidebar }
			overlayClicked={ overlayClicked }
			setOverlayClicked={ setOverlayClicked }
		/>
	);
};

export { EditorAiPostGenerateInterface };
