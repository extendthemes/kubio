import { createPortal } from '@wordpress/element';
import { KubioBlinkingLogo } from '../../../../../../kubio-blinking-logo';

const OnboardingKubioBlinkingLoader = () => {
	return (
		<>
			{ createPortal(
				<div
					id="kubio-editor-view"
					className="kubio-black-wizard-onboarding__editor-loader"
				>
					<KubioBlinkingLogo />
				</div>,
				document.querySelector( 'body' )
			) }
		</>
	);
};

export { OnboardingKubioBlinkingLoader };
