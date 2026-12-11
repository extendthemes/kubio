import { useKubioNotices } from '@kubio/core';
import { Log } from '@kubio/log';
import { getBackendData, staticAssetURL } from '@kubio/utils';
import { Flex, FlexItem } from '@wordpress/components';
import { useEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { first } from 'lodash';
import Iframe from 'react-iframe';
import { withStepWrapper } from '../with-step-wrapper';
import { useAIServiceInfo, useIsAIConnected } from '../../../hooks/use-ai-data';
import { getAIInfo, setAIKey } from '../../../api';
import { EMPTY_OBJECT } from '@kubio/constants';

const tipsMessage = __(
	'Kubio AI is ready to generate your website.',
	'kubio'
);

const aiConnectTitle = __(
	'AI features require connecting to a Kubio account',
	'kubio'
);

const aiConnectMessage = __(
	'Create a free Kubio account and you will receive 500 free AI credits to generate your homepage.',
	'kubio'
);

const FinalGreeting = ( { isSetup } ) => {
	return (
		<>
			<img
				src={ staticAssetURL( 'ai-assets/final-message.png' ) }
				alt={ 'final-message' }
			/>
			{ ! isSetup && (
				<h2>{ __( 'Awesome! Let\'s hit "Generate"', 'kubio' ) }</h2>
			) }
			{ isSetup && (
				<h2>{ __( 'Awesome! Let\'s hit "Save changes"', 'kubio' ) }</h2>
			) }
			<p>{ tipsMessage }</p>
		</>
	);
};

const AIConnectIframe = () => {
	const [ , setIsAIConnected ] = useIsAIConnected();

	const { createSuccessNotice } = useKubioNotices();

	const baseURL = first(
		getBackendData( 'kubioCloudUrl' ).split( '?' )
	).replace( /\/+$/, '' );

	const [ aiInfo, updateAIInfo ] = useAIServiceInfo();

	const aiInfoRef = useRef( aiInfo );
	aiInfoRef.current = aiInfo;

	useEffect( () => {
		const onMessage = ( event ) => {
			const {
				action = null,
				value = null,
				error = null,
			} = event.data || EMPTY_OBJECT;

			if ( action !== 'ai_subscription_key' ) {
				return;
			}

			window.removeEventListener( 'message', onMessage );
			if ( error ) {
				Log.error( `AI Connect Iframe`, error );
			}

			if ( ! value ) {
				Log.error( `AI Connect Iframe, no value` );
			}

			const setKey = async () => {
				await setAIKey( { aiKey: value } );

				const {
					remaining_credits: remainingCredits = 0,
					per_page_credits: perPageCredits = 30,
				} = await getAIInfo();

				updateAIInfo( {
					...aiInfoRef.current,
					state: 'ready',
					remainingCredits,
					perPageCredits,
				} );

				setIsAIConnected( true );
				createSuccessNotice(
					__( 'Successfully connected to Kubio AI!', 'kubio' ),
					{
						duration: 3000,
					}
				);
			};

			setKey();
		};

		window.addEventListener( 'message', onMessage );

		return () => {
			window.removeEventListener( 'message', onMessage );
		};
	}, [ createSuccessNotice, setIsAIConnected, updateAIInfo ] );

	return (
		<Flex
			align="center"
			className="kubio-ai-connect-row"
			justify="space-around"
			wrap={ true }
		>
			<FlexItem isBlock={ true } className="kubio-ai-connect-header">
				<h1 className="kubio-ai-connect-title">{ aiConnectTitle }</h1>
				<p className="kubio-ai-connect-message">{ aiConnectMessage }</p>
			</FlexItem>
			<FlexItem isBlock={ true }>
				<div className="kubio-connect-iframe-container">
					<Iframe
						loading="eager"
						importance="high"
						className="kubio-connect-iframe"
						url={ `${ baseURL }/ui-route/connect-ai?hl=1` }
						title="Kubio AI Connect"
						sandbox="allow-popups allow-modals allow-same-origin allow-scripts allow-forms allow-popups-to-escape-sandbox"
					/>
				</div>
			</FlexItem>
		</Flex>
	);
};

const FinalStep = withStepWrapper( ( { isSetup } ) => {
	const [ isAIConnected ] = useIsAIConnected();

	return (
		<div
			className={ `kubio-ai-wizard__generate-step kubio-ai-wizard__generate-step--${
				isAIConnected ? 'connected' : 'disconnected'
			}` }
		>
			{ isAIConnected && <FinalGreeting isSetup={ isSetup } /> }

			{ ! isAIConnected && <AIConnectIframe /> }
		</div>
	);
} );

export { FinalStep };
