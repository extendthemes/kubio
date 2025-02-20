import { getBackendData } from '@kubio/utils';
import { addQueryArgs } from '@wordpress/url';
import { first } from 'lodash';

export const openConnectPopup = async () => {
	// eslint-disable-next-line prefer-const
	let cloudAPIKey = '';
	// try {
	// 	const response = await apiFetch({
	// 		path: '/kubio/v1/kubio-api-key',
	// 		method: 'GET',
	// 	});

	// 	cloudAPIKey = response.key;
	// } catch (e) {}

	return new Promise( ( resolve, reject ) => {
		const winWidth = 500;
		const winHeight = 600;

		const { screen } = window;
		const baseURL = first(
			getBackendData( 'kubioCloudUrl' ).split( '?' )
		).replace( /\/+$/, '' );

		const options = [
			'popup',
			`innerWidth=${ winWidth }`,
			`innerHeight=${ winHeight }`,
			`left=${ ( screen.width - winWidth ) / 2 }`,
			`top=${ ( ( screen.height - winHeight ) / 2 ) * 0.8 }`,
		];

		const url = addQueryArgs( `${ baseURL }/ui-route/connect-ai`, {
			key: cloudAPIKey,
		} );

		const win = window.open( url, 'kubioAIConnect', options.join( ',' ) );

		const onMessage = ( event ) => {
			const {
				action = null,
				value = null,
				error = null,
			} = event.data || {};

			if ( action !== 'ai_subscription_key' ) {
				return;
			}

			win.close();
			window.removeEventListener( 'message', onMessage );
			if ( error ) {
				return reject( reject );
			}

			resolve( value );
		};

		window.addEventListener( 'message', onMessage );
	} );
};
