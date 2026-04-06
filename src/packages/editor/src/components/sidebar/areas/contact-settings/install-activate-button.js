import { BaseControl, Button, Notice, PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ToggleEnableContactWidget } from './toggle-enable-contact-widget';
import { getBackendData } from '@kubio/utils';
import { addQueryArgs } from '@wordpress/url';
import { useSelect, useDispatch } from '@wordpress/data';
import { useSiteleads } from '@kubio/controls';
import { useState, useRef } from '@wordpress/element';
import { SiteLeadsNotice } from './site-leads-notice';
import { useSetGlobalSessionProp } from '@kubio/editor-data';
import _ from 'lodash';
import classnames from 'classnames';

const InstallActivateButton = ( { siteLeadsInstallerData } ) => {
	const isPendingRef = useRef( false );
	const [ isLoading, setIsLoading ] = useState( false );
	const pluginIsInstalled = siteLeadsInstallerData?.pluginIsInstalled;
	const { updateRecommendationSettings = _.noop } =
		useDispatch( 'kubio/recommendations' ) || {};
	const setRefreshSiteLeadsPreview = useSetGlobalSessionProp(
		'refreshSiteLeadsPreview',
		{}
	);

	const onInstallActivate = async ( e ) => {
		e.preventDefault();
		e.stopPropagation();
		if ( isPendingRef.current ) {
			return;
		}
		isPendingRef.current = true;
		setIsLoading( true );
		const initParams = {
			type: 'phoneWhatsappEmail',
			start_source: 'contact-panel',
		};
		const items =
			await siteLeadsInstallerData?.onInstallAndInitIfNeededAndFetchItems?.(
				{
					initParams,
				}
			);
		if ( ! _.isEmpty( items ) ) {
			const recommendationChanges = {
				siteleads: {
					pluginIsActive: true,
					pluginIsInstalled: true,
					itemList: items,
				},
			};
			updateRecommendationSettings?.( recommendationChanges );

			setRefreshSiteLeadsPreview( Math.random() );

			setTimeout( () => {
				top?.kubioOnReloadClassicThemeIframeContent?.();
			}, 100 );
		}

		isPendingRef.current = false;
		setIsLoading( false );
	};

	const buttonLabel = pluginIsInstalled
		? __( 'Activate SiteLeads', 'kubio' )
		: __( 'Install SiteLeads', 'kubio' );

	return (
		<>
			<BaseControl>
				<a
					target="_blank"
					onClick={ onInstallActivate }
					className={ classnames(
						'components-button is-primary kubio-siteleads-integration-button',
						{
							'kubio-loading': isLoading,
						}
					) }
				>
					{ buttonLabel }
				</a>
			</BaseControl>
		</>
	);
};
export { InstallActivateButton };
