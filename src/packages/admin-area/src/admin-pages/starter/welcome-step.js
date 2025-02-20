import { useWizard } from '@kubio/controls';
import { KubioAI } from '@kubio/icons';
import { getBackendData, staticAssetURL } from '@kubio/utils';
import { Button, Flex, FlexBlock, Icon } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { check, close } from '@wordpress/icons';
import { importFreshSite } from './utils';

const startWithDefaultFrontPage = async () => {
	await importFreshSite( { start_with_frontpage: true } );
	window.location = getBackendData( 'kubioEditorURL' );
};

export const WelcomeStep = ( { onCancel } ) => {
	const { nextStep } = useWizard();

	return (
		<div className="kubio-ai-welcome-step kubio-ai-starter-step">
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
							<h2>
								{ __( 'Thanks for choosing Kubio!', 'kubio' ) }
							</h2>
							<h1>
								{ __(
									"Would you like to generate a homepage using AI? It's fast and FREE!",
									'kubio'
								) }
							</h1>
							<p>
								{ __(
									'Kubio uses an AI page generator to create a homepage that is adapted to your website. Here’s what you’ll get:',
									'kubio'
								) }
							</p>
							<ul>
								<li>
									<Icon icon={ check } />
									{ __(
										'A homepage customized for your website',
										'kubio'
									) }
								</li>
								<li>
									<Icon icon={ check } />
									{ __(
										'Texts and images based on your website subject',
										'kubio'
									) }
								</li>
								<li>
									<Icon icon={ check } />
									{ __(
										'Matching color scheme and typography',
										'kubio'
									) }
								</li>
								<li>
									<Icon icon={ check } />
									{ __(
										'Contact form and social media integration',
										'kubio'
									) }
								</li>
							</ul>

							<Flex justify="flex-start" gap={ 4 }>
								<Button
									variant="primary"
									onClick={ nextStep }
									className="kubio-ai-button"
								>
									{ __(
										'Generate homepage with AI',
										'kubio'
									) }
								</Button>
								<Button
									variant="link"
									onClick={ startWithDefaultFrontPage }
								>
									{ __(
										'No thanks, install the default homepage',
										'kubio'
									) }
								</Button>
							</Flex>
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
