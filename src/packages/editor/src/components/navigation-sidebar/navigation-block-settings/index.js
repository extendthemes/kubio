import { Button, Icon } from '@wordpress/components';
import { __, _x } from '@wordpress/i18n';
import { blockSettingsIcon } from '@kubio/icons';
import classNames from 'classnames';
import { KEEP_BLOCK_SETTINGS_SESSION_PROP } from '@kubio/constants';
import { useGlobalSessionProp } from '@kubio/editor-data';
import { useSelect } from '@wordpress/data';
import { STORE_NAME } from '../../../store/constants';
import { useKubioNavButtonsToggle } from '../hooks/use-kubio-nav-buttons-toggle';

export const NavigationBlockSettings = ( { name } ) => {
	const { isActive, openPanel, toggleButton } =
		useKubioNavButtonsToggle( name );
	const hasNestedScreen = useSelect(
		( select ) => !! select( STORE_NAME ).getOpenedNestedSidebar( name ),
		[ name ]
	);
	const [ , setKeepBlockSettings ] = useGlobalSessionProp(
		KEEP_BLOCK_SETTINGS_SESSION_PROP,
		false
	);

	// open on its main screen, a click closes the block settings and stops them opening on the next selections ( the
	// page load's session mode, navigation-sidebar; user, 2026-11-20 ); from a nested screen it goes back
	const onClick = () => {
		if ( isActive && ! hasNestedScreen ) {
			setKeepBlockSettings( false );
			toggleButton( false );
			return;
		}
		openPanel();
	};
	return (
		<>
			<Button
				className={ classNames(
					'kubio-navigation-button kubio-navigation-block-settings-button icon-and-text',
					{
						'is-active': isActive,
					}
				) }
				showTooltip={ true }
				tooltipPosition="middle right"
				label={ __( 'Block Settings', 'kubio' ) }
				onClick={ onClick }
			>
				{ /* the block settings icon of the block toolbar ( it showed the selected block icon ) */ }
				<Icon size="30" icon={ blockSettingsIcon } />
				<span>{ _x( 'Block', 'editor sidebar button', 'kubio' ) }</span>
			</Button>
		</>
	);
};
