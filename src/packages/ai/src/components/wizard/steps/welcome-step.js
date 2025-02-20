import { useWizard } from '@kubio/controls';
import { KubioAI } from '@kubio/icons';
import { staticAssetURL } from '@kubio/utils';
import { Button, Flex, FlexBlock, Icon } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { close } from '@wordpress/icons';

export const WelcomeStep = ( { onCancel } ) => {
	const { nextStep } = useWizard();

	return (
		<div className="kubio-ai-welcome-step">
			<div className="kubio-ai-welcome-step__content">
				<div className="kubio-ai-welcome-step__close-modal">
					<Button icon={ close } onClick={ onCancel } />
				</div>
				<Flex>
					<FlexBlock
						className={ 'kubio-ai-welcome-step__content-column' }
					>
						<div
							className={
								'kubio-ai-welcome-step__content-column__content'
							}
						>
							<Icon
								icon={ KubioAI }
								className="kubio-ai-logo-colored kubio-ai-logo-animated"
							/>
							<h1>
								{ __(
									"Let's create your home page in just a few easy steps:",
									'kubio'
								) }
							</h1>
							<ol>
								<li>
									{ __(
										'Provide a short description of the website',
										'kubio'
									) }
								</li>
								<li>
									{ __(
										'Provide contact and social info (optional)',
										'kubio'
									) }
								</li>
								<li>
									{ __( 'Generate your homepage', 'kubio' ) }
								</li>
								<li>
									{ __( 'Apply finishing touches', 'kubio' ) }
								</li>
							</ol>

							<Button
								variant="primary"
								onClick={ nextStep }
								className="kubio-ai-button"
							>
								{ __( "Let's get started!", 'kubio' ) }
							</Button>
						</div>
					</FlexBlock>
					<Flex className={ 'kubio-ai-welcome-step__bg-column' }>
						<img
							alt="welcome"
							src={ staticAssetURL( 'ai-assets/welcome.png' ) }
						/>
					</Flex>
				</Flex>
			</div>
		</div>
	);
};
