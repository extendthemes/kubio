import { getAIInfo, getAIUsage, setAIKey } from '@kubio/ai';
import { reactRender } from '@kubio/core';
import { useEffectAsync } from '@kubio/core-hooks';
import { Log } from '@kubio/log';
import { upgradeToProURL } from '@kubio/pro';
import { getBackendData } from '@kubio/utils';
import { memo, useEffect, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { first } from 'lodash';
import Iframe from 'react-iframe';

let loaderIframe = '';

let getCreditsUrls = () => getBackendData( 'kubioAIPricingURL' );

getCreditsUrls = upgradeToProURL;

const Loader = memo( ( { message } ) => {
	return (
		<p className="spinner-holder">
			<span
				className="loader"
				dangerouslySetInnerHTML={ { __html: loaderIframe } }
			></span>
			{ message }
		</p>
	);
} );

const ErrorNotice = ( { message } ) => {
	return (
		<div className="notice notice-error">
			<p>{ message }</p>
		</div>
	);
};

const View = ( { remainingCredits, email } ) => {
	const [ page, setPage ] = useState( 1 );
	const [ isLoading, setIsLoading ] = useState( true );
	const [ logData, setLogData ] = useState( {
		data: [],
	} );

	const disconnect = async () => {
		try {
			await setAIKey( {
				aiKey: '',
			} );
			window.location.reload();
		} catch ( e ) {}
	};

	let disconnectButton = <></>;


	useEffectAsync( async () => {
		try {
			setIsLoading( true );
			const response = await getAIUsage( page );
			setLogData( response );
		} catch ( e ) {
		} finally {
			setIsLoading( false );
		}
	}, [ page ] );

	return (
		<>
			<div className="kubio-admin-row kubio-ai-account-info nowrap">
				<div className="kubio-admin-col grow">
					<h3>{ __( 'You are connected to Kubio AI', 'kubio' ) }</h3>
					<p
						dangerouslySetInnerHTML={ {
							__html: sprintf(
								// translators: placeholders are for email and number of credits
								__(
									'You are currently connected as %1$s, and the current account has %2$s AI credits available',
									'kubio'
								),
								`<i class="kubio-ai-email">${ email }</i>`,
								`<i class="kubio-ai-credits">${ remainingCredits }</i>`
							),
						} }
					/>
				</div>
				<div className="kubio-admin-col kubio-ai-info-actions">
					<a
						href={ getCreditsUrls() }
						target={ '_blank' }
						className="button button-primary button-hero"
						rel="noreferrer"
					>
						{ __( 'Get more credits', 'kubio' ) }
					</a>

					{ disconnectButton }
				</div>
			</div>
			<hr />
			<div className="kubio-admin-row kubio-ai-account-usage">
				<div className="kubio-admin-row kubio-ai-account-info">
					<div className="kubio-admin-col grow">
						<h3>{ __( 'Kubio AI credits usage', 'kubio' ) }</h3>
						<p>
							{ __(
								'The table below displays how Kubio AI credits were spent on this site',
								'kubio'
							) }
						</p>
					</div>
				</div>

				<table className="wp-list-table widefat fixed striped table-view-list pages">
					<thead>
						<tr>
							<th scope="col" className="manage-column r">
								{ __( 'Date', 'kubio' ) }
							</th>
							<th scope="col" className="manage-column r">
								{ __( 'Message', 'kubio' ) }
							</th>
						</tr>
					</thead>
					<tbody>
						{ isLoading && (
							<tr>
								<td className="no-data" colSpan={ 2 }>
									<Loader
										message={ __(
											'Retrieving data…',
											'kubio'
										) }
									/>
								</td>
							</tr>
						) }
						{ ! isLoading && logData.data.length === 0 && (
							<tr>
								<td className="no-data" colSpan={ 2 }>
									<p>
										{ __(
											'Currently there is no usage history for this site',
											'kubio'
										) }
									</p>
								</td>
							</tr>
						) }
						{ ! isLoading &&
							logData.data.length !== 0 &&
							logData.data.map( ( row ) => (
								<tr key={ row.created_at }>
									<td>{ row.created_at }</td>
									<td>{ row.content }</td>
								</tr>
							) ) }
					</tbody>
				</table>

				<div className="tablenav bottom">
					<div className="tablenav-pages">
						<span className="displaying-num">
							{ sprintf(
								// translators: %s number of items
								_n(
									'%s item',
									'%s items',
									logData.total,
									'kubio'
								),
								logData.total
							) }
						</span>
						<span className="pagination-links">
							<button
								className="first-page button"
								aria-hidden="true"
								onClick={ () => setPage( 1 ) }
								disabled={ page === 1 }
							>
								<span aria-hidden="true">«</span>
							</button>
							<button
								className="prev-page button"
								aria-hidden="true"
								disabled={ page === 1 }
								onClick={ () =>
									setPage( ( old ) => Math.max( 1, old - 1 ) )
								}
							>
								<span aria-hidden="true">‹</span>
							</button>
							<span className="paging-input">
								<span className="tablenav-paging-text">
									{ sprintf(
										// translators: %1$s current page, %2$s last page
										__( '%1$s of %2$s', 'kubio' ),
										page,
										logData.last_page
									) }
								</span>
							</span>
							<button
								className="next-page button"
								disabled={ page === logData.last_page }
								onClick={ () =>
									setPage( ( old ) =>
										Math.min( logData.last_page, old + 1 )
									)
								}
							>
								<span aria-hidden="true">›</span>
							</button>
							<button
								className="last-page button"
								disabled={ page === logData.last_page }
								onClick={ () => setPage( logData.last_page ) }
							>
								<span aria-hidden="true">»</span>
							</button>
						</span>
					</div>
				</div>
			</div>
		</>
	);
};

async function loadInfo() {
	try {
		const {
			remaining_credits: remainingCredits = 0,
			account_email: email = 30,
		} = await getAIInfo();

		reactRender(
			<View remainingCredits={ remainingCredits } email={ email } />,
			document.querySelector( '#kubio-ai-info-content' )
		);
	} catch ( e ) {
		reactRender(
			<ErrorNotice
				message={ __(
					'There seems to be an error with the Kubio AI service. Please try again',
					'kubio'
				) }
			/>,
			document.querySelector( '#kubio-ai-info-content' )
		);
	}
}

const ConnectView = () => {
	const baseURL = first(
		getBackendData( 'kubioCloudUrl' ).split( '?' )
	).replace( /\/+$/, '' );

	useEffect( () => {
		const onMessage = ( event ) => {
			const {
				action = null,
				value = null,
				error = null,
			} = event.data || {};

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
				window.location.reload();
			};

			setKey();
		};

		window.addEventListener( 'message', onMessage );

		return () => {
			window.removeEventListener( 'message', onMessage );
		};
	}, [] );

	return (
		<div className="kubio-admin-row kubio-ai-account-info">
			<div className="kubio-admin-col">
				<h2>{ __( 'You are not connected to Kubio AI', 'kubio' ) }</h2>
				<p>
					{ __(
						"It appears that you haven't fully leveraged the potential of Kubio AI features on your website. By connecting and allowing the AI to assist you, you'll optimize its capabilities and enhance your overall experience. Let the AI do the heavy lifting for you—seamless and efficient.",
						'kubio'
					) }
				</p>
			</div>
			<div className="kubio-admin-col kubio-ai-info-actions kubio-ai-info-actions__login">
				<Iframe
					loading="eager"
					importance="high"
					className="kubio-connect-iframe"
					url={ `${ baseURL }/ui-route/connect-ai` }
					title="Kubio AI Connect"
					sandbox="allow-popups allow-modals allow-same-origin allow-scripts allow-forms allow-popups-to-escape-sandbox"
				/>
			</div>
		</div>
	);
};

function renderAIConnect() {
	reactRender(
		<ConnectView />,
		document.querySelector( '#kubio-ai-info-content' )
	);
}

function aiInfoInit( data ) {
	loaderIframe = data.loader_iframe;
	if ( data.connected ) {
		loadInfo();
	} else {
		renderAIConnect();
	}
}

window.aiInfoInit = aiInfoInit;
