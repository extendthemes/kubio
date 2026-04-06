import { getPluginLabelBySlug, linkTypeValues } from '../config';
import { Icon } from '@wordpress/components';
import { KubioLoader } from '@kubio/icons';
import { __, sprintf } from '@wordpress/i18n';

const InstallingLoader = ( { pluginSlug } ) => {
	return (
		<div
			className={
				'kubio-placeholder-container kubio-recommendation-loader__container'
			}
		>
			<Icon icon={ KubioLoader } />
			<span>
				{ __( 'Installing plugin:', 'kubio' ) }
				<strong> { getPluginLabelBySlug( pluginSlug ) } </strong>
			</span>
		</div>
	);
};

export { InstallingLoader };
