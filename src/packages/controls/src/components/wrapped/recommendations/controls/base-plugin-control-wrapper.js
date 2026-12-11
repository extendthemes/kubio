import { createHigherOrderComponent } from '@wordpress/compose';
import { useFetchDataOnLoad } from '../hooks/use-fetch-data-on-load';
import { GenericLoader, InstallingLoader } from '../components';
import { Button } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { getPluginLabelBySlug } from '../config';

//for most plugins this logic is the same. For showing loaders/ auto fetching items on page refresh/show install button when missing
const BasePluginControlWrapper = createHigherOrderComponent(
	( WrappedComponent ) => ( ownProps ) => {
		const { pluginData } = ownProps;
		const {
			itemsList = [],
			isInstallingPlugin,
			isFetchingPluginData,
			inited,
			fetchItemsList,
			pluginSlug,
			pluginIsActive,
			onInstallAndInitIfNeededAndFetchItems,
		} = pluginData || {};

		useFetchDataOnLoad( {
			inited,
			pluginIsActive,
			fetchItemsList,
			itemsList,
		} );

		if ( isInstallingPlugin ) {
			return <InstallingLoader pluginSlug={ pluginSlug } />;
		}
		if ( isFetchingPluginData ) {
			return <GenericLoader />;
		}

		if ( ! pluginIsActive ) {
			return (
				<Button
					onClick={ onInstallAndInitIfNeededAndFetchItems }
					target="_blank"
					// a plugin install: the kubio special ( orange ) button
					className={ 'w-100 justify-content-center kubio-ai-button' }
					isPrimary
				>
					{ sprintf(
						// translators: %s: the plugin name
						__( 'Install "%s" plugin', 'kubio' ),
						getPluginLabelBySlug( pluginSlug )
					) }
				</Button>
			);
		}

		return <WrappedComponent { ...ownProps } />;
	}
);

export { BasePluginControlWrapper };
