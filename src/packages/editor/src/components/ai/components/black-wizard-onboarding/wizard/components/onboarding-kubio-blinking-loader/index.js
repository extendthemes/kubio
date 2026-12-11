import { createPortal } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { KubioBlinkingLogoIframe } from '../../../../../../kubio-blinking-logo';

const OnboardingKubioBlinkingLoader = () => {
	return (
		<>
			{ createPortal(
				<div
					// eslint-disable-next-line no-restricted-syntax -- a fixed id, styled in editor/src/style.scss and queried by iframe-wrapper.js
					id="kubio-editor-view"
					className="kubio-black-wizard-onboarding__editor-loader"
				>
					{ /* the same loader as the editor load ( the ring ), it takes over from it */ }
					<KubioBlinkingLogoIframe
						message={ __( 'Loading the editor', 'kubio' ) }
					/>
				</div>,
				document.querySelector( 'body' )
			) }
		</>
	);
};

export { OnboardingKubioBlinkingLoader };
