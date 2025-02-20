import { __ } from '@wordpress/i18n';
import { Button, Icon, Modal } from '@wordpress/components';
import { close } from '@wordpress/icons';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { KubioAI, DashiconCheckedIcon } from '@kubio/icons';
import { useSelect } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { AI_IN_PRO } from '@kubio/utils';
import { addQueryArgs } from '@wordpress/url';

const CommercialFlowModal = () => {
	//
	const [ commercialFlowDisabled, setCommercialFlowDisabled ] =
		useGlobalSessionProp( 'commercialFlowDisabled', true );

	const theme = useSelect(
		( select ) => select( 'core' ).getCurrentTheme().template
	);

	useEffect( () => {
		if ( ! AI_IN_PRO ) return;

		( async () => {
			const settings = await apiFetch( {
				path: `kubio/v1/commercial-flow`,
				method: 'GET',
			} ).then( ( res ) => res );

			setCommercialFlowDisabled( !! settings?.disabled );
		} )();
	}, [ AI_IN_PRO ] );

	const tryOnlineUrl = () => {
		const href = window.kubioUtilsData.try_starter_site
			.split( '?' )
			.join( `/${ theme }?` );
		//window.open(href, '_blank');
		return href;
	};

	const upgradeToPro = () => {
		window.open(
			addQueryArgs( window.kubioUtilsData.upgrade_url, {
				utm_source: 'ai-demo-modal',
				utm_medium: 'editor',
			} ),
			'_blank'
		);
	};

	const onClose = async () => {
		setCommercialFlowDisabled( true );

		await apiFetch( {
			path: `kubio/v1/commercial-flow`,
			method: 'POST',
			data: {
				disabled: true,
			},
		} );
	};

	const onKeydown = ( e ) => {
		if ( e.key === 'Escape' ) {
			onClose();
		}
	};

	if ( ! AI_IN_PRO || commercialFlowDisabled ) {
		return;
	}

	return (
		<Modal
			onRequestClose={ () => {} }
			className={ 'kubio-ai-commercial-flow-modal' }
			overlayClassName={ 'kubio-ai-commercial-flow-modal__overlay' }
			isDismissible={ false }
			title={ '' }
			onKeyDown={ onKeydown }
			__experimentalHideHeader={ true }
		>
			<div className="kubio-ai-commercial-flow-modal__close-modal">
				<Button icon={ close } onClick={ onClose } />
			</div>
			<div className="kubio-ai-commercial-flow-modal__content">
				<div className="kubio-ai-commercial-flow-modal__content__video">
					<iframe
						src="https://player.vimeo.com/video/901485891?h=28cd98f111&title=0&byline=0&portrait=0&badge=0&autopause=0&player_id=0&app_id=58479&autoplay=1&muted=1"
						width="100%"
						height="auto"
						frameBorder="0"
						allow="autoplay; fullscreen;"
						allowFullScreen
						title={ __( 'Get started with Kubio AI', 'kubio' ) }
					></iframe>
				</div>
				<div className="kubio-ai-commercial-flow-modal__content__text">
					<Icon icon={ KubioAI } className="kubio-ai-logo-colored" />
					<h3>
						{ __(
							"Let's get your homepage done in 30 seconds, using AI",
							'kubio'
						) }
					</h3>
					<p>
						{ __(
							"We'll bet you didn't think you could get your website done this fast. Upgrade to Kubio PRO to be able to generate your pages for you in seconds! It's incredibly simple:",
							'kubio'
						) }
					</p>

					<ul>
						<li>
							<span> { __( 'Step 1', 'kubio' ) } </span>
							{ __(
								'Insert a quick description of your site',
								'kubio'
							) }
						</li>
						<li>
							<span> { __( 'Step 2', 'kubio' ) } </span>
							{ __(
								'Get a customized homepage, including text, images, colour schemes, typography, forms and social media integration.',
								'kubio'
							) }
						</li>
					</ul>

					<p>
						{ __(
							'It really is that simple! To get started, simply upgrade to PRO below:',
							'kubio'
						) }
					</p>

					<div className="kubio-ai-commercial-flow-modal__content__text__buttons-container">
						<Button
							className="kubio-ai-button"
							onClick={ upgradeToPro }
						>
							{ __( 'Upgrade to PRO', 'kubio' ) }
						</Button>
					</div>

					<div className="kubio-ai-commercial-flow-modal__content__text__footer">
						<p>{ __( 'Curious to see it in action?', 'kubio' ) }</p>

						<a
							target="_blank"
							href={ tryOnlineUrl() }
							rel="noreferrer"
						>
							{ __(
								'Try it free on a separate test site.',
								'kubio'
							) }
						</a>
					</div>
				</div>
			</div>
		</Modal>
	);
};

export { CommercialFlowModal };
