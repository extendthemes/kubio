import { getBackendData } from '@kubio/utils';
import { BaseControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import { addQueryArgs } from '@wordpress/url';

const ManageWidgetButton = ( { widgetId } ) => {
	const adminUrl = `${ getBackendData( 'admin_url' ) }/admin.php`;

	let editLink;
	if ( widgetId ) {
		editLink = addQueryArgs( adminUrl, {
			page: 'siteleads',
			inner_page: 'channel-selection',
			widgetId,
			action: 'edit',
		} );
	} else {
		editLink = addQueryArgs( adminUrl, {
			page: 'siteleads',
		} );
	}

	return (
		<BaseControl>
			<a
				href={ editLink }
				target="_blank"
				className={
					'components-button is-primary kubio-siteleads-integration-button'
				}
				rel="noreferrer"
			>
				{ __( 'Manage Widget Settings', 'kubio' ) }
			</a>
		</BaseControl>
	);
};
export { ManageWidgetButton };
