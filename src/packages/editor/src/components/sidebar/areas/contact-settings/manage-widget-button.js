import { getBackendData } from '@kubio/utils';
import { BaseControl, Button, Notice, PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ToggleEnableContactWidget } from './toggle-enable-contact-widget';

import { addQueryArgs } from '@wordpress/url';
import { useSelect, useDispatch } from '@wordpress/data';
import { useSiteleads } from '@kubio/controls';
import { useState, useRef } from '@wordpress/element';
import { SiteLeadsNotice } from './site-leads-notice';
import { useSetGlobalSessionProp } from '@kubio/editor-data';
import _ from 'lodash';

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
