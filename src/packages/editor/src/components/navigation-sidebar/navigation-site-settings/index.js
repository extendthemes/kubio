import { Button, Icon } from '@wordpress/components';
import { __, _x } from '@wordpress/i18n';
import { siteGlobeIcon } from '@kubio/icons';
import { useKubioNavButtonsToggle } from '../hooks/use-kubio-nav-buttons-toggle';
import classNames from 'classnames';

export const NavigationSiteSettingsButton = ( { name } ) => {
	const { isActive, openPanel } = useKubioNavButtonsToggle( name );

	return (
		<Button
			className={ classNames(
				'kubio-navigation-button kubio-navigation-site-settings icon-and-text',
				{
					'is-active': isActive,
				}
			) }
			onClick={ openPanel }
			showTooltip={ true }
			tooltipPosition="middle right"
			label={ __( 'General settings', 'kubio' ) }
		>
			<Icon size="30" icon={ siteGlobeIcon } />
			<span>{ _x( 'General', 'editor sidebar button', 'kubio' ) }</span>
		</Button>
	);
};
