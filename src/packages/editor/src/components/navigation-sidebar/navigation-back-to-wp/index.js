import { getBackendData } from '@kubio/utils';
import { Button, Icon } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { wordpress } from '@wordpress/icons';

export const NavigationBackToWP = () => {
	return (
		<Button
			className="kubio-navigation-button kubio-navigation-back-to-wp icon-and-text"
			href={ getBackendData( 'admin_url' ) }
		>
			<Icon size="30" icon={ wordpress } />
			<span>{ __( 'Exit', 'kubio' ) }</span>
		</Button>
	);
};
