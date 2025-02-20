import { upgradeToProURL } from '@kubio/pro';
import { getBackendData, staticAssetURL } from '@kubio/utils';
import { Button, Flex } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

const getCreditsUrls = KUBIO_ENV.IS_PRO
	? () => getBackendData( 'kubioAIPricingURL' )
	: upgradeToProURL;

export const ProModalContent = ( { message, refresh } ) => {
	return (
		<Flex
			className={ 'kubio-zero-credits-wrapper' }
			direction={ 'column' }
			align="center"
			justify="center"
		>
			<img
				src={ staticAssetURL( 'ai-assets/questioning.jpg' ) }
				alt="no credits"
			/>
			<h2>{ __( 'Insufficient credits', 'kubio' ) }</h2>
			<p>{ message }</p>

			<Button
				type="link"
				href={ getCreditsUrls() }
				target="blank"
				className="kubio-ai-button"
			>
				{ __( 'Get more credits!', 'kubio' ) }
			</Button>

			<Button
				onClick={ refresh }
				variant="link"
				className="kubio-ai-button-link is-small"
			>
				{ __( 'Already bought', 'kubio' ) }
			</Button>
		</Flex>
	);
};
