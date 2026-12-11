import { setAIKey, useAIServiceInfo, useIsAIConnected } from '@kubio/ai';
import { STORE_KEY } from '@kubio/constants';
import { ControlNotice, ToggleControl } from '@kubio/controls';
import { Button, PanelBody } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { createInterpolateElement, useCallback } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { useIsAISetupComplete } from '../../../ai/hooks/use-is-ai-setup-complete';

/**
 * Site settings > AI Settings: the options of the old header menu ( the AI capabilities, the Kubio AI connection )
 * and the AI configuration ( the setup wizard ).
 */
export const AISettingsPanel = () => {
	const isAICapabilityEnabled = useSelect(
		( select ) => select( STORE_KEY ).isAICapabilityEnabled(),
		[]
	);
	const { toggleAICapabilities } = useDispatch( STORE_KEY );

	const [ aiSetupModal, checkAISetup, isAIConnected, openAISetup ] =
		useIsAISetupComplete();
	const [ , setIsAIConnected ] = useIsAIConnected();
	const [ aiInfo ] = useAIServiceInfo();

	// turned on without a Kubio AI connection: the setup opens ( like the old menu )
	const onToggleAI = useCallback(
		( next ) => {
			toggleAICapabilities( next );
			if ( next ) {
				checkAISetup();
			}
		},
		[ checkAISetup, toggleAICapabilities ]
	);

	let connection = null;


	return (
		<PanelBody initialOpen={ true } title={ __( 'Kubio AI', 'kubio' ) }>
			{ aiSetupModal }
			<div className="kubio-ai-settings">
				<ToggleControl
					label={ __( 'Kubio AI capabilities', 'kubio' ) }
					value={ isAICapabilityEnabled }
					onChange={ onToggleAI }
				/>
				{ /* a notice, like the other site settings notes ( user ) */ }
				<ControlNotice
					className="notice-general-settings no-padding"
					content={ __(
						'Show the Kubio AI buttons in the editor interface.',
						'kubio'
					) }
				/>
				{ isAICapabilityEnabled && (
					<Button
						variant="secondary"
						className="kubio-button-100 kubio-ai-settings__button"
						onClick={ () => openAISetup() }
					>
						{ isAIConnected
							? __( 'AI configuration', 'kubio' )
							: __( 'Connect Kubio AI', 'kubio' ) }
					</Button>
				) }
				{ isAICapabilityEnabled && connection }
			</div>
		</PanelBody>
	);
};
