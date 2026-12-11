import { BaseControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { useDispatch } from '@wordpress/data';
import { useState, useRef } from '@wordpress/element';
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

			// eslint-disable-next-line no-restricted-syntax -- a random value that triggers a preview refresh, not an id
			setRefreshSiteLeadsPreview( Math.random() );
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
				{ /* eslint-disable-next-line jsx-a11y/anchor-is-valid -- styled by the `a.components-button` link styles */ }
				<a
					target="_blank"
					onClick={ onInstallActivate }
					onKeyDown={ ( e ) => {
						if ( e.key === 'Enter' || e.key === ' ' ) {
							onInstallActivate( e );
						}
					} }
					role="button"
					tabIndex={ 0 }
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
