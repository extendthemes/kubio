import { ControlNotice } from '@kubio/controls';
import { useState, useRef, useMemo } from '@wordpress/element';
import { Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { installAndActivatePlugin, useKubioNotices } from '@kubio/core';
import { getBackendData } from '@kubio/utils';

import { addQueryArgs } from '@wordpress/url';
import apiFetch from '@wordpress/api-fetch';

const ICONVERT_MARKETER_PLUGIN_SLUG = 'iconvert-email-marketer';
const EnableIconvertMarketerPluginNotice = ( { shortcode } ) => {
	const [ isEmailMarketerPluginActive, setIsEmailMarketerPluginActive ] =
		useState( getBackendData( 'iConvertEmailMarketerIsActive' ) );
	const isContactForm7Shortcode = shortcode?.includes( 'contact-form-7' );
	const [ isLoading, setIsLoading ] = useState( false );
	const isPendingRef = useRef( false );
	const { createSuccessNotice, createErrorNotice } = useKubioNotices();

	const getIdFromShortcode = ( shortcodeText ) => {
		const match = shortcodeText.match( /\[contact-form-7\s+id="(\d+)"\]/ );

		const id = match ? match[ 1 ] : null;
		return id;
	};
	const manageEmailSettingsUrl = useMemo( () => {
		const adminUrl = `${ getBackendData( 'admin_url' ) }/admin.php`;

		const link = addQueryArgs( adminUrl, {
			page: 'iconvertem',
		} );

		return link;
	}, [] );

	const onInitData = async () => {
		const formId = getIdFromShortcode( shortcode );
		if ( ! formId ) {
			return;
		}
		const params = {
			form_id: formId,
		};
		try {
			await apiFetch( {
				path: addQueryArgs(
					'/kubio/v1/prepare_iconvert_email_marketer_plugin'
				),
				method: 'POST',
				data: params,
			} );

			createSuccessNotice(
				__(
					'Setup for plugin: "iConvert Email Marketer" is complete!',
					'kubio'
				)
			);
		} catch ( e ) {
			createErrorNotice(
				__(
					'Encountered an error while doing initial setup for the plugin: "iConvert Email Marketer"',
					'kubio'
				)
			);
		}
	};

	const onInstall = async () => {
		if ( isPendingRef.current ) {
			return;
		}
		setIsLoading( true );
		isPendingRef.current = true;
		const result = await installAndActivatePlugin(
			ICONVERT_MARKETER_PLUGIN_SLUG
		);
		if ( ! result ) {
			setIsLoading( false );
			isPendingRef.current = false;
			createErrorNotice(
				__(
					'Could not install the plugin: "iConvert Email Marketer", please try again later',
					'kubio'
				)
			);
			return;
		}

		window.kubioUtilsData.iConvertEmailMarketerIsActive = true;

		createSuccessNotice(
			__( 'Installed plugin: "iConvert Email Marketer"', 'kubio' )
		);

		await onInitData();

		setIsEmailMarketerPluginActive( true );
		setIsLoading( false );
		isPendingRef.current = false;
	};

	if ( ! isContactForm7Shortcode ) {
		return <></>;
	}
	return (
		<ControlNotice
			label={ __( 'Confirmation emails', 'kubio' ) }
			className={ 'h-control-notice--enable-iconvert-marketer-plugin' }
			content={
				<>
					<span className="h-control-notice__content-message">
						{ __(
							'You can send a confirmation email on form completion using the iConvert Email Marketer plugin.',
							'kubio'
						) }
					</span>
					<div>
						{ isEmailMarketerPluginActive && (
							<Button
								href={ manageEmailSettingsUrl }
								target="_blank"
								className={
									'components-button is-primary is-small'
								}
								style={ {
									marginTop: '5px',
									marginBottom: '5px',
								} }
							>
								{ __( 'Manage email settings', 'kubio' ) }
							</Button>
						) }
						{ ! isEmailMarketerPluginActive && (
							<Button
								onClick={ onInstall }
								isBusy={ isLoading }
								// it installs a plugin: the kubio special ( orange ) button
								className={
									'components-button is-primary is-small kubio-ai-button'
								}
								style={ {
									marginTop: '5px',
									marginBottom: '5px',
								} }
							>
								{ __( 'Enable email confirmation', 'kubio' ) }
							</Button>
						) }
					</div>
				</>
			}
		></ControlNotice>
	);
};
export { EnableIconvertMarketerPluginNotice };
