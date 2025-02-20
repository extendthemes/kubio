import { memo, useMemo } from '@wordpress/element';
import { useDemoSitesData } from '../../../contexts';
import { __ } from '@wordpress/i18n';
import { getDemoPluginsStates } from '../../../utils';
import _ from 'lodash';

const pluginsStatesValues = {
	ACTIVE: 'ACTIVE',
	INSTALLED: 'INSTALLED',
	NOT_INSTALLED: 'NOT_INSTALLED',
};

const pluginStatesLabels = {
	[ pluginsStatesValues.ACTIVE ]: __( 'Active', 'kubio' ),
	[ pluginsStatesValues.INSTALLED ]: __( 'Installed', 'kubio' ),
	[ pluginsStatesValues.NOT_INSTALLED ]: __( 'Not installed', 'kubio' ),
};

const currentPluginsStates = getDemoPluginsStates();

const PluginsList = memo( () => {
	const { currentDemoSite } = useDemoSitesData();
	const pluginsList = useMemo( () => {
		const plugins = _.get( currentDemoSite, 'plugins', [] );
		if ( ! Array.isArray( plugins ) ) {
			return [];
		}
		return plugins.map( ( item ) => {
			const statusValue = _.get( currentPluginsStates, item?.slug );
			const statusLabel = _.get( pluginStatesLabels, statusValue );
			return {
				...item,
				statusLabel,
			};
		} );
	}, [ currentDemoSite ] );
	return (
		<>
			{ pluginsList.map( ( { slug, label, statusLabel } ) => (
				<>
					<li
						key={ slug }
						className="kubio-predefined-layouts__demo-site-import-page__plugin"
					>
						<div className="d-flex justify-content-between">
							<span className="d-flex align-items-center">
								{ label }
							</span>

							<span className="kubio-predefined-layouts__demo-site-import-page__plugin__status">
								{ statusLabel }
							</span>
						</div>
					</li>
					<hr />
				</>
			) ) }
		</>
	);
} );

export { PluginsList };
